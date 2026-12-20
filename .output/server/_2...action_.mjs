import { defineHandler, getRequestIP, getRequestURL } from "./_libs/h3.mjs";
import { assertBodySize, createError, getRequestHeader, readBody, setResponseHeader } from "./_libs/h32.mjs";
import { getSessionFromCookie } from "./_chunks/session.mjs";
import { enumType, literalType, objectType, stringType } from "./_libs/zod.mjs";
import { sql } from "./_chunks/db.mjs";
import { createHash } from "node:crypto";
//#region server/utils/employee-auth.ts
var functions = [
	"Strojvedoucí",
	"Vlakvedoucí",
	"Průvodčí",
	"Stevard / minibarový personál",
	"Dispečer",
	"Vedoucí zaměstnanec",
	"Administrátor"
];
var digest = (text) => createHash("sha256").update(text).digest("hex");
async function employeeSession(event) {
	const session = await getSessionFromCookie(getRequestHeader(event, "cookie") ?? null, getRequestURL(event).protocol === "http:");
	if (!session) return null;
	const [row] = await sql`SELECT auth_id,personal_id::text AS id,discord,requested_function,assigned_function,status FROM employee_access WHERE auth_id=${session.user.id}`;
	return row ?? null;
}
async function quota(bucket, max, windowSeconds) {
	const [row] = await sql`INSERT INTO employee_limits(bucket,attempts,expires_at) VALUES(${bucket},1,now()+${windowSeconds}*interval '1 second')
    ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN employee_limits.expires_at<=now() THEN 1 ELSE LEAST(employee_limits.attempts+1,${max + 1}) END,
      expires_at=CASE WHEN employee_limits.expires_at<=now() THEN excluded.expires_at ELSE employee_limits.expires_at END RETURNING attempts`;
	return row.attempts <= max;
}
async function neonAuth(path, payload, origin) {
	const base = process.env.NEON_AUTH_BASE_URL;
	if (!base) throw createError({
		statusCode: 503,
		message: "Přihlašovací služba není nakonfigurována."
	});
	return fetch(`${base.replace(/\/$/, "")}/${path}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json",
			origin
		},
		body: JSON.stringify(payload),
		signal: AbortSignal.timeout(8e3),
		redirect: "error"
	});
}
function authResponse(upstream, http, body, status = 200) {
	const headers = new Headers({
		"Content-Type": "application/json",
		"Cache-Control": "no-store"
	});
	for (let item of upstream.headers.getSetCookie()) {
		item = item.replace(/;[ ]*Domain=[^;]*/gi, "");
		if (http) {
			if (item.startsWith("__Secure-")) item = `__Secure_${item.slice(9)}`;
			if (item.startsWith("__Host-")) item = `__Host_${item.slice(7)}`;
			item = item.split(";").filter((part) => !["secure", "partitioned"].includes(part.trim().toLowerCase())).map((part) => part.trim().toLowerCase() === "samesite=none" ? " SameSite=Lax" : part).join(";");
		}
		headers.append("set-cookie", item);
	}
	return new Response(JSON.stringify(body), {
		headers,
		status
	});
}
//#endregion
//#region server/utils/employee-sms.ts
var sid = process.env.EMPLOYEE_TWILIO_ACCOUNT_SID ?? "";
var token = process.env.EMPLOYEE_TWILIO_AUTH_TOKEN ?? "";
var service = process.env.EMPLOYEE_TWILIO_MESSAGING_SERVICE_SID ?? "";
var smsConfigured = /^AC[a-f0-9]{32}$/i.test(sid) && Boolean(token) && /^MG[a-f0-9]{32}$/i.test(service);
async function sendRegistrationSms(phone, fingerprint, id, requested) {
	if (!smsConfigured) return "not_configured";
	if (!await quota(`sms:phone:${fingerprint}`, 1, 86400) || !await quota("sms:all", 25, 3600)) return "limited";
	try {
		const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
			method: "POST",
			redirect: "error",
			signal: AbortSignal.timeout(6500),
			headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}` },
			body: new URLSearchParams({
				To: phone,
				MessagingServiceSid: service,
				Body: `ČD – Železniční informační systém\n\nVaše registrace byla přijata.\n\nVaše osobní ID: ${id}\nPožadovaná funkce: ${requested}\n\nToto ID použijte společně se svým heslem při přihlašování do systému.`
			})
		});
		if (res.status >= 500) return "unknown";
		const payload = await res.json();
		return res.ok && payload.sid && ![
			"failed",
			"undelivered",
			"canceled"
		].includes(payload.status ?? "") ? "accepted" : "failed";
	} catch {
		return "unknown";
	}
}
//#endregion
//#region server/routes/api/employees/[...action].ts
var phone = stringType().trim().transform((value) => value.replace(/[\s()-]/g, "")).pipe(stringType().regex(/^\+420[67]\d{8}$/));
var discord = stringType().trim().min(2).max(64);
var personalId = stringType().regex(/^[1-9]\d{5,14}$/);
var password = stringType().min(12).max(128);
function parse(schema, input) {
	const result = schema.safeParse(input);
	if (!result.success) throw createError({
		statusCode: 400,
		message: "Zkontrolujte povinné údaje a jejich formát."
	});
	return result.data;
}
var invalid = () => createError({
	statusCode: 401,
	message: "Osobní ID nebo heslo není správné."
});
var blocked = () => createError({
	statusCode: 429,
	message: "Příliš mnoho pokusů. Zkuste to znovu později."
});
var forbidden = () => createError({
	statusCode: 403,
	message: "K této akci nemáte oprávnění."
});
var ____action__default = defineHandler(async (event) => {
	setResponseHeader(event, "Cache-Control", "no-store");
	const url = getRequestURL(event);
	const action = url.pathname.split("/").filter(Boolean).at(-1);
	if (event.method === "GET" && action === "settings") return { smsConfigured };
	if (event.method === "POST") {
		if (getRequestHeader(event, "origin") !== url.origin || !getRequestHeader(event, "content-type")?.startsWith("application/json")) throw forbidden();
		await assertBodySize(event, 8192);
	}
	if (event.method === "POST" && action === "register") {
		const input = parse(objectType({
			discord,
			phone,
			requested: enumType(functions),
			email: stringType().trim().email().max(254).transform((email) => email.toLowerCase()),
			password,
			confirmation: password,
			consent: literalType(true)
		}).refine((value) => value.password === value.confirmation), await readBody(event));
		const fingerprint = digest(input.phone);
		if (!await quota(`register:ip:${digest(getRequestIP(event) ?? "shared")}`, 12, 900) || !await quota("register:all", 80, 3600)) throw blocked();
		const upstream = await neonAuth("sign-up/email", {
			email: input.email,
			password: input.password,
			name: input.discord,
			callbackURL: `${url.origin}/auth/prihlaseni`
		}, url.origin);
		if (upstream.status === 429) throw blocked();
		if (!upstream.ok) throw createError({
			statusCode: upstream.status >= 500 ? 503 : 400,
			message: upstream.status >= 500 ? "Registrace je momentálně nedostupná." : "Registraci se nepodařilo dokončit. Zkontrolujte údaje nebo použijte obnovu hesla."
		});
		const data = await upstream.json();
		const authId = stringType().uuid().safeParse(data.user?.id);
		if (!authId.success) throw createError({
			statusCode: 503,
			message: "Přihlášení nevrátilo platný identifikátor účtu."
		});
		const [entry] = await sql`WITH created AS (
       INSERT INTO employee_access(auth_id,discord,phone_private,phone_fingerprint,requested_function,consent_version,sms_state)
       SELECT u.id,${input.discord},${input.phone},${fingerprint},${input.requested},'2026-12-v1',${smsConfigured ? "pending" : "not_configured"} FROM neon_auth."user" u WHERE u.id=${authId.data} AND lower(u.email)=${input.email}
       ON CONFLICT(auth_id) DO NOTHING RETURNING personal_id,auth_id
    ), logged AS (INSERT INTO employee_audit(personal_id,actor,event,after_state) SELECT personal_id,auth_id,'Registrace','pending' FROM created)
    SELECT personal_id::text AS id FROM created`;
		if (!entry) throw createError({
			statusCode: 400,
			message: "Registraci se nepodařilo dokončit. Pokud už máte účet, použijte obnovu hesla."
		});
		let sms = "not_configured";
		if (smsConfigured) {
			try {
				sms = await sendRegistrationSms(input.phone, fingerprint, entry.id, input.requested);
			} catch {
				sms = "unknown";
			}
			try {
				await sql`UPDATE employee_access SET sms_state=${sms} WHERE personal_id=${entry.id}`;
			} catch {}
		}
		return {
			id: entry.id,
			sms
		};
	}
	if (event.method === "POST" && action === "login") {
		const input = parse(objectType({
			id: personalId,
			password: stringType().min(1).max(128)
		}), await readBody(event));
		if (!await quota(`login:ip:${digest(getRequestIP(event) ?? "shared")}`, 60, 900) || !await quota(`login:id:${input.id}`, 8, 900)) throw blocked();
		const [account] = await sql`SELECT u.email, e.status FROM employee_access e JOIN neon_auth."user" u ON u.id=e.auth_id WHERE e.personal_id=${input.id}`;
		const upstream = await neonAuth("sign-in/email", {
			email: account?.email ?? "invalid-account@invalid.invalid",
			password: input.password
		}, url.origin);
		if (upstream.status === 429) throw blocked();
		if (upstream.status >= 500) throw createError({
			statusCode: 503,
			message: "Přihlášení je momentálně nedostupné."
		});
		if (!account || !upstream.ok) throw invalid();
		await sql`DELETE FROM employee_limits WHERE bucket=${`login:id:${input.id}`}`;
		return authResponse(upstream, url.protocol === "http:", { status: account.status });
	}
	const account = await employeeSession(event);
	if (!account) throw createError({
		statusCode: 401,
		message: "Nejprve se přihlaste osobním ID."
	});
	if (event.method === "GET" && action === "session") {
		const { id, discord, requested_function, assigned_function, status } = account;
		return {
			id,
			discord,
			requested_function,
			assigned_function,
			status
		};
	}
	if (account.status !== "approved") throw forbidden();
	if (event.method === "GET" && action === "profile") {
		const [profile] = await sql`SELECT phone_private AS phone FROM employee_access WHERE auth_id=${account.auth_id}`;
		return profile;
	}
	if (event.method === "POST" && action === "profile") {
		const input = parse(objectType({
			discord,
			phone
		}), await readBody(event));
		await sql`WITH changed AS (UPDATE employee_access SET discord=${input.discord},phone_private=${input.phone},phone_fingerprint=${digest(input.phone)} WHERE auth_id=${account.auth_id} AND status='approved' RETURNING personal_id,auth_id)
      INSERT INTO employee_audit(personal_id,actor,event) SELECT personal_id,auth_id,'Úprava vlastních údajů' FROM changed`;
		return { ok: true };
	}
	if (account.assigned_function !== "Administrátor") throw forbidden();
	if (event.method === "GET" && action === "directory") return { employees: await sql`SELECT personal_id::text AS id,discord,phone_private AS phone,requested_function,assigned_function,registered_at,status,sms_state FROM employee_access ORDER BY registered_at DESC` };
	if (event.method === "GET" && action === "audit") return { events: await sql`SELECT a.event_id::text AS id, a.event, a.before_state, a.after_state, a.previous_function, a.assigned_function, a.created_at, e.personal_id::text AS actor FROM employee_audit a LEFT JOIN employee_access e ON e.auth_id=a.actor WHERE a.personal_id=${parse(personalId, url.searchParams.get("id"))} ORDER BY a.event_id DESC` };
	if (event.method === "POST" && action === "decision") {
		const input = parse(objectType({
			id: personalId,
			status: enumType([
				"approved",
				"rejected",
				"suspended",
				"disabled"
			]),
			assigned: enumType(functions).nullable()
		}).refine((value) => value.status !== "approved" || value.assigned !== null), await readBody(event));
		if (input.id === account.id) throw createError({
			statusCode: 400,
			message: "Vlastní oprávnění nelze měnit."
		});
		if (!(await sql`WITH target AS (SELECT personal_id,status,assigned_function FROM employee_access WHERE personal_id=${input.id} FOR UPDATE),
      changed AS (UPDATE employee_access e SET status=${input.status},assigned_function=CASE WHEN ${input.status}='approved' THEN ${input.assigned} ELSE e.assigned_function END FROM target t WHERE e.personal_id=t.personal_id AND EXISTS(SELECT 1 FROM employee_access a WHERE a.auth_id=${account.auth_id} AND a.status='approved' AND a.assigned_function='Administrátor') RETURNING e.*),
      audited AS (INSERT INTO employee_audit(personal_id,actor,event,before_state,after_state,previous_function,assigned_function) SELECT c.personal_id,${account.auth_id},'Rozhodnutí správce',t.status,c.status,t.assigned_function,c.assigned_function FROM changed c JOIN target t USING(personal_id)),
      member AS (INSERT INTO consist_members(user_id,display_name,role) SELECT c.auth_id::text,c.discord,CASE WHEN c.assigned_function IN ('Dispečer','Administrátor') THEN 'dispatcher' ELSE 'employee' END FROM changed c WHERE c.status='approved' ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,role=excluded.role)
      SELECT personal_id FROM changed`).length) throw createError({
			statusCode: 404,
			message: "Účet nebyl nalezen nebo nemáte oprávnění."
		});
		return { ok: true };
	}
	throw createError({
		statusCode: 404,
		message: "Akce nebyla nalezena."
	});
});
//#endregion
export { ____action__default as default };
