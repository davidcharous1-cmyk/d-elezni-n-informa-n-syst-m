import { createHash } from 'node:crypto';
import { createError, getRequestHeader, getRequestURL, type H3Event } from 'nitro/h3';
import { sql } from './db';
import { getSessionFromCookie } from './session';

export const functions = ['Strojvedoucí','Vlakvedoucí','Průvodčí','Stevard / minibarový personál','Dispečer','Vedoucí zaměstnanec','Administrátor'] as const;
export const digest = (text: string) => createHash('sha256').update(text).digest('hex');

export async function employeeSession(event: H3Event) {
  const session = await getSessionFromCookie(getRequestHeader(event, 'cookie') ?? null, getRequestURL(event).protocol === 'http:');
  if (!session) return null;
  const [row] = await sql`SELECT auth_id,personal_id::text AS id,discord,requested_function,assigned_function,status FROM employee_access WHERE auth_id=${session.user.id}`;
  return row ?? null;
}

export async function quota(bucket: string, max: number, windowSeconds: number) {
  const [row] = await sql`INSERT INTO employee_limits(bucket,attempts,expires_at) VALUES(${bucket},1,now()+${windowSeconds}*interval '1 second')
    ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN employee_limits.expires_at<=now() THEN 1 ELSE LEAST(employee_limits.attempts+1,${max + 1}) END,
      expires_at=CASE WHEN employee_limits.expires_at<=now() THEN excluded.expires_at ELSE employee_limits.expires_at END RETURNING attempts`;
  return row.attempts <= max;
}

export async function neonAuth(path: 'sign-in/email' | 'sign-up/email', payload: object, origin: string) {
  const base = process.env.NEON_AUTH_BASE_URL;
  if (!base) throw createError({ statusCode: 503, message: 'Přihlašovací služba není nakonfigurována.' });
  return fetch(`${base.replace(/\/$/, '')}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', origin }, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000), redirect: 'error' });
}

export function authResponse(upstream: Response, http: boolean, body: unknown, status = 200) {
  const headers = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  for (let item of upstream.headers.getSetCookie()) {
    item = item.replace(/;[ ]*Domain=[^;]*/gi, '');
    if (http) {
      if (item.startsWith('__Secure-')) item = `__Secure_${item.slice(9)}`;
      if (item.startsWith('__Host-')) item = `__Host_${item.slice(7)}`;
      item = item.split(';').filter((part) => !['secure','partitioned'].includes(part.trim().toLowerCase())).map((part) => part.trim().toLowerCase() === 'samesite=none' ? ' SameSite=Lax' : part).join(';');
    }
    headers.append('set-cookie', item);
  }
  return new Response(JSON.stringify(body), { headers, status });
}
