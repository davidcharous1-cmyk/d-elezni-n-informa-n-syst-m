import { defineHandler } from 'nitro';
import { createError, getRequestHeader, getRequestURL, readBody, setResponseHeader } from 'nitro/h3';
import { z } from 'zod';
import { sql } from '../../../utils/db';
import { getSessionFromCookie } from '../../../utils/session';
import { endpointHash, encryptSubscription, pushKey, sendConsistPush, subscriptionSchema } from '../../../utils/consist-push';

const text = (max: number) => z.string().trim().min(1).max(max);
const day = z.string().date();
const vehicles = z.array(z.object({ code: text(40), type: z.enum(['Lokomotiva','Motorová jednotka','Vůz první třídy','Vůz druhé třídy','Jídelní vůz','Řídicí vůz','Jiné vozidlo']) })).min(1).max(24).refine((rows) => new Set(rows.map((row) => row.code.toUpperCase())).size === rows.length);
const draft = z.object({ trainNo: text(24).transform((value) => value.toUpperCase().replace(/\s+/g, ' ')), trainName: text(120), serviceDate: day, origin: text(120), destination: text(120), before: vehicles, after: vehicles, reason: text(1000), effectiveDate: day, effectiveTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/), priority: z.enum(['Běžná','Vysoká','Kritická']), recipients: z.array(text(128)).min(1).max(30).refine((ids) => new Set(ids).size === ids.length) });

function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw createError({ statusCode: 400, message: 'Zkontrolujte vyplnění záznamu, včetně označení vozidel a adresátů.' });
  return parsed.data;
}

export default defineHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store');
  const url = getRequestURL(event);
  const session = await getSessionFromCookie(getRequestHeader(event,'cookie') ?? null, url.protocol === 'http:');
  if (!session) throw createError({ statusCode: 401, message: 'Přihlaste se k železniční evidenci.' });
  const [member] = await sql`SELECT m.user_id,e.discord AS display_name,m.role FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE m.user_id=${session.user.id} AND e.status='approved'`;
  if (!member) throw createError({ statusCode: 403, message: 'Tento účet nemá přidělený přístup k evidenci.' });
  const user = session.user.id;
  const dispatcher = member.role === 'dispatcher';
  const action = url.pathname.split('/').filter(Boolean).at(-1);

  if (event.method === 'GET' && action === 'history') {
    const changes = await sql`SELECT c.*, CASE WHEN published_at IS NOT NULL AND effective_at<=now() THEN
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
      WHERE ${dispatcher} OR (c.published_at IS NOT NULL AND EXISTS(SELECT 1 FROM consist_receipts r WHERE r.change_id=c.id AND r.user_id=${user})) ORDER BY c.created_at DESC`;
    const employees = dispatcher ? await sql`SELECT m.user_id AS id,e.discord AS name FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE e.status='approved' ORDER BY e.discord` : [];
    return { changes, employees, user, dispatcher, name: member.display_name, pushKey };
  }

  if (event.method !== 'POST' || getRequestHeader(event, 'origin') !== url.origin || !getRequestHeader(event, 'content-type')?.startsWith('application/json')) throw createError({ statusCode: 403, message: 'Požadavek není povolen.' });
  const input = await readBody(event);

  if (action === 'subscribe') {
    if (!pushKey) throw createError({ statusCode: 503, message: 'Služba Web Push není nakonfigurována.' });
    const value = parse(subscriptionSchema, input);
    const hash = endpointHash(value.endpoint);
    const [,saved] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtext(${user}),1)`,
      sql`INSERT INTO consist_devices(user_id, endpoint_hash, encrypted_subscription) SELECT ${user},${hash},${encryptSubscription(value)}
        WHERE (SELECT count(*) FROM consist_devices WHERE user_id=${user} AND enabled AND endpoint_hash<>${hash}) < 3
        ON CONFLICT(endpoint_hash) DO UPDATE SET encrypted_subscription=excluded.encrypted_subscription, enabled=true
        WHERE consist_devices.user_id=excluded.user_id RETURNING id`,
    ]);
    if (!saved.length) throw createError({ statusCode: 409, message: 'Zařízení patří jinému účtu nebo je dosažen limit tří aktivních zařízení.' });
    return { ok: true };
  }
  if (action === 'unsubscribe') {
    const value = parse(z.object({ endpoint: z.string().max(2048).url() }), input);
    await sql`UPDATE consist_devices SET enabled=false WHERE user_id=${user} AND endpoint_hash=${endpointHash(value.endpoint)}`;
    return { ok: true };
  }
  if (action === 'create') {
    if (!dispatcher) throw createError({ statusCode: 403, message: 'Změny může zadávat pouze dispečer.' });
    const value = parse(draft, input);
    const selected = await sql`SELECT m.user_id FROM consist_members m JOIN employee_access e ON e.auth_id::text=m.user_id WHERE e.status='approved' AND m.user_id=ANY(${value.recipients}::text[])`;
    if (selected.length !== value.recipients.length) throw createError({ statusCode: 400, message: 'Některý z vybraných adresátů už není dostupný.' });
    const [created] = await sql`WITH entry AS (
      INSERT INTO consist_changes(train_no,train_name,service_date,origin,destination,previous,replacement,reason,effective_at,priority,author_id,author_name)
      VALUES(${value.trainNo},${value.trainName},${value.serviceDate}::date,${value.origin},${value.destination},${JSON.stringify(value.before)}::jsonb,${JSON.stringify(value.after)}::jsonb,${value.reason},${`${value.effectiveDate} ${value.effectiveTime}`}::timestamp AT TIME ZONE 'Europe/Prague',${value.priority},${user},${member.display_name}) RETURNING id
    ), receipts AS (INSERT INTO consist_receipts(change_id,user_id,employee_name) SELECT entry.id,m.user_id,m.display_name FROM entry CROSS JOIN consist_members m WHERE m.user_id=ANY(${value.recipients}::text[])) SELECT id FROM entry`;
    return created;
  }
  const { id } = parse(z.object({ id: z.string().uuid() }), input);
  if (action === 'open' || action === 'acknowledge') {
    const rows = await sql`UPDATE consist_receipts r SET opened_at=coalesce(r.opened_at,now()), acknowledged_at=CASE WHEN ${action === 'acknowledge'} THEN coalesce(r.acknowledged_at,now()) ELSE r.acknowledged_at END
      FROM consist_changes c WHERE c.id=${id} AND c.published_at IS NOT NULL AND r.change_id=c.id AND r.user_id=${user} RETURNING r.user_id`;
    if (!rows.length) throw createError({ statusCode: 404, message: 'Oznámení není pro tento účet dostupné.' });
    return { ok: true };
  }
  if (!dispatcher) throw createError({ statusCode: 403, message: 'Tato akce je vyhrazena dispečerům.' });
  if (action === 'approve') {
    const rows = await sql`UPDATE consist_changes SET approved_at=now(),approved_by=${user} WHERE id=${id} AND approved_at IS NULL RETURNING id`;
    if (!rows.length) throw createError({ statusCode: 409, message: 'Návrh již byl zpracován nebo neexistuje.' });
    return { ok: true };
  }
  if (action === 'publish') {
    const [,rows] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtext(train_no)) FROM consist_changes WHERE id=${id}`,
      sql`WITH published AS (UPDATE consist_changes c SET published_at=now(),published_by=${user},is_update=EXISTS(SELECT 1 FROM consist_changes p WHERE p.train_no=c.train_no AND p.published_at IS NOT NULL AND p.id<>c.id)
        WHERE c.id=${id} AND c.approved_at IS NOT NULL AND c.published_at IS NULL RETURNING c.id), queued AS (
        INSERT INTO consist_dispatch(change_id,user_id,device_id) SELECT r.change_id,r.user_id,d.id FROM published p JOIN consist_receipts r ON r.change_id=p.id JOIN consist_devices d ON d.user_id=r.user_id AND d.enabled WHERE ${Boolean(pushKey)}
      ) SELECT id FROM published`,
    ]);
    if (!rows.length) throw createError({ statusCode: 409, message: 'Zveřejnit lze jen schválenou a dosud nezveřejněnou změnu.' });
    try { await sendConsistPush(id); } catch { return { ok: true, pushWarning: true }; }
    return { ok: true };
  }
  if (action === 'dispatch') {
    await sendConsistPush(id);
    return { ok: true };
  }
  throw createError({ statusCode: 404, message: 'Akce nebyla nalezena.' });
});
