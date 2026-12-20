import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { sendNotification } from 'web-push';
import { z } from 'zod';
import { sql } from './db';

const key = Buffer.from(process.env.CONSIST_DEVICE_KEY ?? '', 'base64');
const publicKey = process.env.CONSIST_VAPID_PUBLIC_KEY ?? '';
const privateKey = process.env.CONSIST_VAPID_PRIVATE_KEY ?? '';
const subject = process.env.CONSIST_VAPID_SUBJECT ?? '';
export const pushKey = key.length === 32 && /^[\w-]{87}$/.test(publicKey) && /^[\w-]{43}$/.test(privateKey) && /^mailto:[^\s@]+@[^\s@]+$/.test(subject) ? publicKey : '';

export const subscriptionSchema = z.object({ endpoint: z.string().max(2048).url().refine((value) => {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.port || url.username || url.password || url.hash || url.search) return false;
  return (url.hostname === 'fcm.googleapis.com' && url.pathname.startsWith('/fcm/send/')) || (url.hostname === 'web.push.apple.com' && url.pathname.startsWith('/')) || (url.hostname === 'updates.push.services.mozilla.com' && url.pathname.startsWith('/wpush/'));
}), keys: z.object({ p256dh: z.string().regex(/^[\w-]{87}$/), auth: z.string().regex(/^[\w-]{22}$/) }) });
export const endpointHash = (endpoint: string) => createHash('sha256').update(endpoint).digest('hex');

export function encryptSubscription(value: z.infer<typeof subscriptionSchema>) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((item) => item.toString('base64')).join('.');
}

function decryptSubscription(value: string) {
  const [iv, tag, data] = value.split('.').map((part) => Buffer.from(part, 'base64'));
  const cipher = createDecipheriv('aes-256-gcm', key, iv);
  cipher.setAuthTag(tag);
  return subscriptionSchema.parse(JSON.parse(Buffer.concat([cipher.update(data), cipher.final()]).toString()));
}

export async function sendConsistPush(id: string) {
  if (!pushKey) return;
  const jobs = await sql`UPDATE consist_dispatch j SET state='sending', attempted_at=now() FROM consist_devices d, consist_changes c
    WHERE j.change_id=${id} AND j.state='queued' AND d.id=j.device_id AND c.id=j.change_id
    RETURNING d.id AS device_id,(d.enabled AND EXISTS(SELECT 1 FROM employee_access e WHERE e.auth_id::text=d.user_id AND e.status='approved')) AS enabled,d.encrypted_subscription,c.train_no,c.priority,c.is_update`;
  await Promise.all(jobs.map(async (job) => {
    let state = 'skipped';
    if (job.enabled) {
      state = 'failed';
      try {
        await sendNotification(decryptSubscription(job.encrypted_subscription), JSON.stringify({
          title: `${job.is_update ? 'Aktualizace soupravy' : 'Mimořádná změna soupravy'} · ${job.train_no}`,
          body: `${job.priority} priorita. Podrobnosti jsou v zabezpečené evidenci.`, id,
        }), { TTL: 3600, timeout: 4500, vapidDetails: { subject, publicKey, privateKey } });
        state = 'accepted';
      } catch (error) {
        const code = (error as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) await sql`UPDATE consist_devices SET enabled=false WHERE id=${job.device_id} AND encrypted_subscription=${job.encrypted_subscription}`;
      }
    }
    await sql`UPDATE consist_dispatch SET state=${state}, accepted_at=CASE WHEN ${state}='accepted' THEN now() END WHERE change_id=${id} AND device_id=${job.device_id}`;
  }));
}
