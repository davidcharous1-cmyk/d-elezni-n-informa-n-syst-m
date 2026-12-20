import { defineHandler, getRequestURL } from "./_libs/h3.mjs";
import { createError, getRequestHeader, readBody, setResponseHeader } from "./_libs/h32.mjs";
import { getSessionFromCookie } from "./_chunks/session.mjs";
import { arrayType, enumType, objectType, stringType } from "./_libs/zod.mjs";
import { sql } from "./_chunks/db.mjs";
import { sendNotification } from "./_libs/web-push.mjs";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
//#region server/utils/consist-push.ts
var key = Buffer.from(process.env.CONSIST_DEVICE_KEY ?? "", "base64");
var publicKey = process.env.CONSIST_VAPID_PUBLIC_KEY ?? "";
var privateKey = process.env.CONSIST_VAPID_PRIVATE_KEY ?? "";
var subject = process.env.CONSIST_VAPID_SUBJECT ?? "";
var pushKey = key.length === 32 && /^[\w-]{87}$/.test(publicKey) && /^[\w-]{43}$/.test(privateKey) && /^mailto:[^\s@]+@[^\s@]+$/.test(subject) ? publicKey : "";
var subscriptionSchema = objectType({
	endpoint: stringType().max(2048).url().refine((value) => {
		const url = new URL(value);
		if (url.protocol !== "https:" || url.port || url.username || url.password || url.hash || url.search) return false;
		return url.hostname === "fcm.googleapis.com" && url.pathname.startsWith("/fcm/send/") || url.hostname === "web.push.apple.com" && url.pathname.startsWith("/") || url.hostname === "updates.push.services.mozilla.com" && url.pathname.startsWith("/wpush/");
	}),
	keys: objectType({
		p256dh: stringType().regex(/^[\w-]{87}$/),
		auth: stringType().regex(/^[\w-]{22}$/)
	})
});
var endpointHash = (endpoint) => createHash("sha256").update(endpoint).digest("hex");
function encryptSubscription(value) {
	const iv = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key, iv);
	const data = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
	return [
		iv,
		cipher.getAuthTag(),
		data
	].map((item) => item.toString("base64")).join(".");
}
function decryptSubscription(value) {
	const [iv, tag, data] = value.split(".").map((part) => Buffer.from(part, "base64"));
	const cipher = createDecipheriv("aes-256-gcm", key, iv);
	cipher.setAuthTag(tag);
	return subscriptionSchema.parse(JSON.parse(Buffer.concat([cipher.update(data), cipher.final()]).toString()));
}
async function sendConsistPush(id) {
	if (!pushKey) return;
	const jobs = await sql`UPDATE consist_dispatch j SET state='sending', attempted_at=now() FROM consist_devices d, consist_changes c
    WHERE j.change_id=${id} AND j.state='queued' AND d.id=j.device_id AND c.id=j.change_id
    RETURNING d.id AS device_id,(d.enabled AND EXISTS(SELECT 1 FROM employee_access e WHERE e.auth_id::text=d.user_id AND e.status='approved')) AS enabled,d.encrypted_subscription,c.train_no,c.priority,c.is_update`;
	await Promise.all(jobs.map(async (job) => {
		let state = "skipped";
		if (job.enabled) {
			state = "failed";
			try {
				await sendNotification(decryptSubscription(job.encrypted_subscription), JSON.stringify({
					title: `${job.is_update ? "Aktualizace soupravy" : "Mimořádná změna soupravy"} · ${job.train_no}`,
					body: `${job.priority} priorita. Podrobnosti jsou v zabezpečené evidenci.`,
					id
				}), {
					TTL: 3600,
					timeout: 4500,
					vapidDetails: {
						subject,
						publicKey,
						privateKey
					}
				});
				state = "accepted";
			} catch (error) {
				const code = error?.statusCode;
				if (code === 404 || code === 410) await sql`UPDATE consist_devices SET enabled=false WHERE id=${job.device_id} AND encrypted_subscription=${job.encrypted_subscription}`;
			}
		}
		await sql`UPDATE consist_dispatch SET state=${state}, accepted_at=CASE WHEN ${state}='accepted' THEN now() END WHERE change_id=${id} AND device_id=${job.device_id}`;
	}));
}
//#endregion
//#region server/routes/api/consist/[...action].ts
var text = (max) => stringType().trim().min(1).max(max);
var day = stringType().date();
var vehicles = arrayType(objectType({
	code: text(40),
	type: enumType([
		"Lokomotiva",
		"Motorová jednotka",
		"Vůz první třídy",
		"Vůz druhé třídy",
		"Jídelní vůz",
		"Řídicí vůz",
		"Jiné vozidlo"
	])
})).min(1).max(24).refine((rows) => new Set(rows.map((row) => row.code.toUpperCase())).size === rows.length);
var draft = objectType({
	trainNo: text(24).transform((value) => value.toUpperCase().replace(/\s+/g, " ")),
	trainName: text(120),
	serviceDate: day,
	origin: text(120),
	destination: text(120),
	before: vehicles,
	after: vehicles,
	reason: text(1e3),
	effectiveDate: day,
	effectiveTime: stringType().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
	priority: enumType([
		"Běžná",
		"Vysoká",
		"Kritická"
	]),
	recipients: arrayType(text(128)).min(1).max(30).refine((ids) => new Set(ids).size === ids.length)
});
function parse(schema, input) {
	const parsed = schema.safeParse(input);
	if (!parsed.success) throw createError({
		statusCode: 400,
		message: "Zkontrolujte vyplnění záznamu, včetně označení vozidel a adresátů."
	});
	return parsed.data;
}
var ____action__default = defineHandler(async (event) => {
	setResponseHeader(event, "Cache-Control", "no-store");
	const url = getRequestURL(event);
	const session = await getSessionFromCookie(getRequestHeader(event, "cookie") ?? null, url.protocol === "http:");
	if (!session) throw createError({
		statusCode: 401,
		message: "Přihlaste se k železniční evidenci."
	});
	const [member] = await sql`SELECT m.user_id,e.discord AS display_name,m.role FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE m.user_id=${session.user.id} AND e.status='approved'`;
	if (!member) throw createError({
		statusCode: 403,
		message: "Tento účet nemá přidělený přístup k evidenci."
	});
	const user = session.user.id;
	const dispatcher = member.role === "dispatcher";
	const action = url.pathname.split("/").filter(Boolean).at(-1);
	if (event.method === "GET" && action === "history") return {
		changes: await sql`SELECT c.*, CASE WHEN published_at IS NOT NULL AND effective_at<=now() THEN
      CASE WHEN EXISTS(SELECT 1 FROM consist_changes newer WHERE newer.train_no=c.train_no AND newer.service_date=c.service_date AND newer.published_at IS NOT NULL AND newer.effective_at<=now() AND (newer.effective_at,newer.published_at,newer.id)>(c.effective_at,c.published_at,c.id)) THEN 'Nahrazená' ELSE 'Platná' END
      WHEN approved_at IS NOT NULL THEN 'Schválená' ELSE 'Návrh' END AS status,
      approval.display_name AS approver, publishing.display_name AS publisher,
      (SELECT coalesce(jsonb_agg(jsonb_build_object('userId',r.user_id,'name',r.employee_name,'opened',r.opened_at,'acknowledged',r.acknowledged_at,
       'push',CASE WHEN EXISTS(SELECT 1 FROM consist_dispatch j WHERE j.change_id=c.id AND j.user_id=r.user_id AND j.state='accepted') THEN 'Přijato push službou'
         WHEN EXISTS(SELECT 1 FROM consist_dispatch j WHERE j.change_id=c.id AND j.user_id=r.user_id AND j.state='sending') THEN 'Výsledek odeslání zatím neověřen'
         WHEN EXISTS(SELECT 1 FROM consist_dispatch j WHERE j.change_id=c.id AND j.user_id=r.user_id AND j.state='queued') THEN 'Ve frontě'
         WHEN EXISTS(SELECT 1 FROM consist_dispatch j WHERE j.change_id=c.id AND j.user_id=r.user_id AND j.state='failed') THEN 'Odeslání se nezdařilo' ELSE 'Neodesláno' END) ORDER BY r.employee_name),'[]'::jsonb)
       FROM consist_receipts r WHERE r.change_id=c.id AND (${dispatcher} OR r.user_id=${user})) AS recipients
      FROM consist_changes c LEFT JOIN consist_members approval ON approval.user_id=c.approved_by LEFT JOIN consist_members publishing ON publishing.user_id=c.published_by
      WHERE ${dispatcher} OR (c.published_at IS NOT NULL AND EXISTS(SELECT 1 FROM consist_receipts r WHERE r.change_id=c.id AND r.user_id=${user})) ORDER BY c.created_at DESC`,
		employees: dispatcher ? await sql`SELECT m.user_id AS id,e.discord AS name FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE e.status='approved' ORDER BY e.discord` : [],
		user,
		dispatcher,
		name: member.display_name,
		pushKey
	};
	if (event.method !== "POST" || getRequestHeader(event, "origin") !== url.origin || !getRequestHeader(event, "content-type")?.startsWith("application/json")) throw createError({
		statusCode: 403,
		message: "Požadavek není povolen."
	});
	const input = await readBody(event);
	if (action === "subscribe") {
		if (!pushKey) throw createError({
			statusCode: 503,
			message: "Služba Web Push není nakonfigurována."
		});
		const value = parse(subscriptionSchema, input);
		const hash = endpointHash(value.endpoint);
		const [, saved] = await sql.transaction([sql`SELECT pg_advisory_xact_lock(hashtext(${user}),1)`, sql`INSERT INTO consist_devices(user_id, endpoint_hash, encrypted_subscription) SELECT ${user},${hash},${encryptSubscription(value)}
        WHERE (SELECT count(*) FROM consist_devices WHERE user_id=${user} AND enabled AND endpoint_hash<>${hash}) < 3
        ON CONFLICT(endpoint_hash) DO UPDATE SET encrypted_subscription=excluded.encrypted_subscription, enabled=true
        WHERE consist_devices.user_id=excluded.user_id RETURNING id`]);
		if (!saved.length) throw createError({
			statusCode: 409,
			message: "Zařízení patří jinému účtu nebo je dosažen limit tří aktivních zařízení."
		});
		return { ok: true };
	}
	if (action === "unsubscribe") {
		await sql`UPDATE consist_devices SET enabled=false WHERE user_id=${user} AND endpoint_hash=${endpointHash(parse(objectType({ endpoint: stringType().max(2048).url() }), input).endpoint)}`;
		return { ok: true };
	}
	if (action === "create") {
		if (!dispatcher) throw createError({
			statusCode: 403,
			message: "Změny může zadávat pouze dispečer."
		});
		const value = parse(draft, input);
		if ((await sql`SELECT m.user_id FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE e.status='approved' AND m.user_id=ANY(${value.recipients}::text[])`).length !== value.recipients.length) throw createError({
			statusCode: 400,
			message: "Některý z vybraných adresátů už není dostupný."
		});
		const [created] = await sql`WITH entry AS (
      INSERT INTO consist_changes(train_no,train_name,service_date,origin,destination,previous,replacement,reason,effective_at,priority,author_id,author_name)
      VALUES(${value.trainNo},${value.trainName},${value.serviceDate}::date,${value.origin},${value.destination},${JSON.stringify(value.before)}::jsonb,${JSON.stringify(value.after)}::jsonb,${value.reason},${`${value.effectiveDate} ${value.effectiveTime}`}::timestamp AT TIME ZONE 'Europe/Prague',${value.priority},${user},${member.display_name}) RETURNING id
    ), receipts AS (INSERT INTO consist_receipts(change_id,user_id,employee_name) SELECT entry.id,m.user_id,m.display_name FROM entry CROSS JOIN consist_members m WHERE m.user_id=ANY(${value.recipients}::text[])) SELECT id FROM entry`;
		return created;
	}
	const { id } = parse(objectType({ id: stringType().uuid() }), input);
	if (action === "open" || action === "acknowledge") {
		if (!(await sql`UPDATE consist_receipts r SET opened_at=coalesce(r.opened_at,now()), acknowledged_at=CASE WHEN ${action === "acknowledge"} THEN coalesce(r.acknowledged_at,now()) ELSE r.acknowledged_at END
      FROM consist_changes c WHERE c.id=${id} AND c.published_at IS NOT NULL AND r.change_id=c.id AND r.user_id=${user} RETURNING r.user_id`).length) throw createError({
			statusCode: 404,
			message: "Oznámení není pro tento účet dostupné."
		});
		return { ok: true };
	}
	if (!dispatcher) throw createError({
		statusCode: 403,
		message: "Tato akce je vyhrazena dispečerům."
	});
	if (action === "approve") {
		if (!(await sql`UPDATE consist_changes SET approved_at=now(),approved_by=${user} WHERE id=${id} AND approved_at IS NULL RETURNING id`).length) throw createError({
			statusCode: 409,
			message: "Návrh již byl zpracován nebo neexistuje."
		});
		return { ok: true };
	}
	if (action === "publish") {
		const [, rows] = await sql.transaction([sql`SELECT pg_advisory_xact_lock(hashtext(train_no)) FROM consist_changes WHERE id=${id}`, sql`WITH published AS (UPDATE consist_changes c SET published_at=now(),published_by=${user},is_update=EXISTS(SELECT 1 FROM consist_changes p WHERE p.train_no=c.train_no AND p.published_at IS NOT NULL AND p.id<>c.id)
        WHERE c.id=${id} AND c.approved_at IS NOT NULL AND c.published_at IS NULL RETURNING c.id), queued AS (
        INSERT INTO consist_dispatch(change_id,user_id,device_id) SELECT r.change_id,r.user_id,d.id FROM published p JOIN consist_receipts r ON r.change_id=p.id JOIN consist_devices d ON d.user_id=r.user_id AND d.enabled WHERE ${Boolean(pushKey)}
      ) SELECT id FROM published`]);
		if (!rows.length) throw createError({
			statusCode: 409,
			message: "Zveřejnit lze jen schválenou a dosud nezveřejněnou změnu."
		});
		try {
			await sendConsistPush(id);
		} catch {
			return {
				ok: true,
				pushWarning: true
			};
		}
		return { ok: true };
	}
	if (action === "dispatch") {
		await sendConsistPush(id);
		return { ok: true };
	}
	throw createError({
		statusCode: 404,
		message: "Akce nebyla nalezena."
	});
});
//#endregion
export { ____action__default as default };
