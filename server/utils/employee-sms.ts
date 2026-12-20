import { quota } from './employee-auth';

const sid = process.env.EMPLOYEE_TWILIO_ACCOUNT_SID ?? '';
const token = process.env.EMPLOYEE_TWILIO_AUTH_TOKEN ?? '';
const service = process.env.EMPLOYEE_TWILIO_MESSAGING_SERVICE_SID ?? '';
export const smsConfigured = /^AC[a-f0-9]{32}$/i.test(sid) && Boolean(token) && /^MG[a-f0-9]{32}$/i.test(service);

export async function sendRegistrationSms(phone: string, fingerprint: string, id: string, requested: string) {
  if (!smsConfigured) return 'not_configured';
  if (!await quota(`sms:phone:${fingerprint}`, 1, 86400) || !await quota('sms:all', 25, 3600)) return 'limited';
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6500),
      headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}` },
      body: new URLSearchParams({ To: phone, MessagingServiceSid: service, Body: `ČD – Železniční informační systém\n\nVaše registrace byla přijata.\n\nVaše osobní ID: ${id}\nPožadovaná funkce: ${requested}\n\nToto ID použijte společně se svým heslem při přihlašování do systému.` }),
    });
    if (res.status >= 500) return 'unknown';
    const payload = await res.json() as { sid?: string; status?: string };
    return res.ok && payload.sid && !['failed','undelivered','canceled'].includes(payload.status ?? '') ? 'accepted' : 'failed';
  } catch { return 'unknown'; }
}
