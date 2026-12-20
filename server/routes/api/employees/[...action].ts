import { defineHandler } from 'nitro';
import { assertBodySize, createError, getRequestHeader, getRequestIP, getRequestURL, readBody, setResponseHeader } from 'nitro/h3';
import { z } from 'zod';
import { sql } from '../../../utils/db';
import { authResponse, digest, employeeSession, functions, neonAuth, quota } from '../../../utils/employee-auth';
import { sendRegistrationSms, smsConfigured } from '../../../utils/employee-sms';

const phone = z.string().trim().transform((value) => value.replace(/[\s()-]/g, '')).pipe(z.string().regex(/^\+420[67]\d{8}$/));
const discord = z.string().trim().min(2).max(64);
const personalId = z.string().regex(/^[1-9]\d{5,14}$/);
const password = z.string().min(12).max(128);
function parse<S extends z.ZodTypeAny>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw createError({ statusCode: 400, message: 'Zkontrolujte povinné údaje a jejich formát.' });
  return result.data;
}
const invalid = () => createError({ statusCode: 401, message: 'Osobní ID nebo heslo není správné.' });
const blocked = () => createError({ statusCode: 429, message: 'Příliš mnoho pokusů. Zkuste to znovu později.' });
const forbidden = () => createError({ statusCode: 403, message: 'K této akci nemáte oprávnění.' });

export default defineHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store');
  const url = getRequestURL(event);
  const action = url.pathname.split('/').filter(Boolean).at(-1);
  if (event.method === 'GET' && action === 'settings') return { smsConfigured };
  if (event.method === 'POST') {
    if (getRequestHeader(event, 'origin') !== url.origin || !getRequestHeader(event, 'content-type')?.startsWith('application/json')) throw forbidden();
    await assertBodySize(event, 8192);
  }
  if (event.method === 'POST' && action === 'register') {
    const input = parse(z.object({ discord, phone, requested: z.enum(functions), email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()), password, confirmation: password, consent: z.literal(true) }).refine((value) => value.password === value.confirmation), await readBody(event));
    const fingerprint = digest(input.phone);
    if (!await quota(`register:ip:${digest(getRequestIP(event) ?? 'shared')}`, 12, 900) || !await quota('register:all', 80, 3600)) throw blocked();
    const upstream = await neonAuth('sign-up/email', { email: input.email, password: input.password, name: input.discord, callbackURL: `${url.origin}/auth/prihlaseni` }, url.origin);
    if (upstream.status === 429) throw blocked();
    if (!upstream.ok) throw createError({ statusCode: upstream.status >= 500 ? 503 : 400, message: upstream.status >= 500 ? 'Registrace je momentálně nedostupná.' : 'Registraci se nepodařilo dokončit. Zkontrolujte údaje nebo použijte obnovu hesla.' });
    const data = await upstream.json() as { user?: { id?: string } };
    const authId = z.string().uuid().safeParse(data.user?.id);
    if (!authId.success) throw createError({ statusCode: 503, message: 'Přihlášení nevrátilo platný identifikátor účtu.' });
    const [entry] = await sql`WITH created AS (
       INSERT INTO employee_access(auth_id,discord,phone_private,phone_fingerprint,requested_function,consent_version,sms_state)
       SELECT u.id,${input.discord},${input.phone},${fingerprint},${input.requested},'2026-12-v1',${smsConfigured ? 'pending' : 'not_configured'} FROM neon_auth."user" u WHERE u.id=${authId.data} AND lower(u.email)=${input.email}
       ON CONFLICT(auth_id) DO NOTHING RETURNING personal_id,auth_id
    ), logged AS (INSERT INTO employee_audit(personal_id,actor,event,after_state) SELECT personal_id,auth_id,'Registrace','pending' FROM created)
    SELECT personal_id::text AS id FROM created`;
    if (!entry) throw createError({ statusCode: 400, message: 'Registraci se nepodařilo dokončit. Pokud už máte účet, použijte obnovu hesla.' });
    let sms = 'not_configured';
    if (smsConfigured) {
      try { sms = await sendRegistrationSms(input.phone, fingerprint, entry.id, input.requested); } catch { sms = 'unknown'; }
      try { await sql`UPDATE employee_access SET sms_state=${sms} WHERE personal_id=${entry.id}`; } catch { /* Registrace již byla uložena. */ }
    }
    return { id: entry.id, sms };
  }
  if (event.method === 'POST' && action === 'login') {
    const input = parse(z.object({ id: personalId, password: z.string().min(1).max(128) }), await readBody(event));
    if (!await quota(`login:ip:${digest(getRequestIP(event) ?? 'shared')}`, 60, 900) || !await quota(`login:id:${input.id}`, 8, 900)) throw blocked();
    const [account] = await sql`SELECT u.email, e.status FROM employee_access e JOIN neon_auth."user" u ON u.id=e.auth_id WHERE e.personal_id=${input.id}`;
    const upstream = await neonAuth('sign-in/email', { email: account?.email ?? 'invalid-account@invalid.invalid', password: input.password }, url.origin);
    if (upstream.status === 429) throw blocked();
    if (upstream.status >= 500) throw createError({ statusCode: 503, message: 'Přihlášení je momentálně nedostupné.' });
    if (!account || !upstream.ok) throw invalid();
    await sql`DELETE FROM employee_limits WHERE bucket=${`login:id:${input.id}`}`;
    return authResponse(upstream, url.protocol === 'http:', { status: account.status });
  }

  const account = await employeeSession(event);
  if (!account) throw createError({ statusCode: 401, message: 'Nejprve se přihlaste osobním ID.' });
  if (event.method === 'GET' && action === 'session') {
    const { id, discord, requested_function, assigned_function, status } = account;
    return { id, discord, requested_function, assigned_function, status };
  }
  if (account.status !== 'approved') throw forbidden();
  if (event.method === 'GET' && action === 'profile') {
    const [profile] = await sql`SELECT phone_private AS phone FROM employee_access WHERE auth_id=${account.auth_id}`;
    return profile;
  }
  if (event.method === 'POST' && action === 'profile') {
    const input = parse(z.object({ discord, phone }), await readBody(event));
    await sql`WITH changed AS (UPDATE employee_access SET discord=${input.discord},phone_private=${input.phone},phone_fingerprint=${digest(input.phone)} WHERE auth_id=${account.auth_id} AND status='approved' RETURNING personal_id,auth_id)
      INSERT INTO employee_audit(personal_id,actor,event) SELECT personal_id,auth_id,'Úprava vlastních údajů' FROM changed`;
    return { ok: true };
  }
  if (account.assigned_function !== 'Administrátor') throw forbidden();
  if (event.method === 'GET' && action === 'directory') {
    const employees = await sql`SELECT personal_id::text AS id,discord,phone_private AS phone,requested_function,assigned_function,registered_at,status,sms_state FROM employee_access ORDER BY registered_at DESC`;
    return { employees };
  }
  if (event.method === 'GET' && action === 'audit') {
    const id = parse(personalId, url.searchParams.get('id'));
    const events = await sql`SELECT a.event_id::text AS id, a.event, a.before_state, a.after_state, a.previous_function, a.assigned_function, a.created_at, e.personal_id::text AS actor FROM employee_audit a LEFT JOIN employee_access e ON e.auth_id=a.actor WHERE a.personal_id=${id} ORDER BY a.event_id DESC`;
    return { events };
  }
  if (event.method === 'POST' && action === 'decision') {
    const input = parse(z.object({ id: personalId, status: z.enum(['approved','rejected','suspended','disabled']), assigned: z.enum(functions).nullable() }).refine((value) => value.status !== 'approved' || value.assigned !== null), await readBody(event));
    if (input.id === account.id) throw createError({ statusCode: 400, message: 'Vlastní oprávnění nelze měnit.' });
    const updated = await sql`WITH target AS (SELECT personal_id,status,assigned_function FROM employee_access WHERE personal_id=${input.id} FOR UPDATE),
      changed AS (UPDATE employee_access e SET status=${input.status},assigned_function=CASE WHEN ${input.status}='approved' THEN ${input.assigned} ELSE e.assigned_function END FROM target t WHERE e.personal_id=t.personal_id AND EXISTS(SELECT 1 FROM employee_access a WHERE a.auth_id=${account.auth_id} AND a.status='approved' AND a.assigned_function='Administrátor') RETURNING e.*),
      audited AS (INSERT INTO employee_audit(personal_id,actor,event,before_state,after_state,previous_function,assigned_function) SELECT c.personal_id,${account.auth_id},'Rozhodnutí správce',t.status,c.status,t.assigned_function,c.assigned_function FROM changed c JOIN target t USING(personal_id)),
      member AS (INSERT INTO consist_members(user_id,display_name,role) SELECT c.auth_id::text,c.discord,CASE WHEN c.assigned_function IN ('Dispečer','Administrátor') THEN 'dispatcher' ELSE 'employee' END FROM changed c WHERE c.status='approved' ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,role=excluded.role)
      SELECT personal_id FROM changed`;
    if (!updated.length) throw createError({ statusCode: 404, message: 'Účet nebyl nalezen nebo nemáte oprávnění.' });
    return { ok: true };
  }
  throw createError({ statusCode: 404, message: 'Akce nebyla nalezena.' });
});
