export type Session = { user: { id: string; name: string; email: string; emailVerified: boolean } } | null;

export function normalizeAuthCookieHeader(header: string, http: boolean) {
  const seen = new Set<string>();
  return header.split(';').flatMap((part) => {
    const index = part.indexOf('=');
    if (index < 0) return [];
    let name = part.slice(0, index).trim();
    const preview = name.startsWith('__Secure_') || name.startsWith('__Host_');
    const secure = name.startsWith('__Secure-') || name.startsWith('__Host-');
    if ((http && secure) || (!http && preview)) return [];
    if (preview) name = name.replace('__Secure_', '__Secure-').replace('__Host_', '__Host-');
    if (!name.startsWith('__Secure-neon-auth.') && !name.startsWith('__Host-neon-auth.') && !name.startsWith('neon-auth.')) return [];
    if (seen.has(name)) return [];
    seen.add(name);
    return [`${name}=${part.slice(index + 1)}`];
  }).join('; ');
}

export async function getSessionFromCookie(header: string | null, http: boolean): Promise<Session> {
  if (!header || !process.env.NEON_AUTH_BASE_URL) return null;
  const cookie = normalizeAuthCookieHeader(header, http);
  if (!cookie) return null;
  const res = await fetch(`${process.env.NEON_AUTH_BASE_URL.replace(/\/$/, '')}/get-session`, { headers: { cookie }, redirect: 'error', cache: 'no-store' });
  if (!res.ok) return null;
  const session = (await res.json()) as Session;
  return session?.user?.id ? session : null;
}
