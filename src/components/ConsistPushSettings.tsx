import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { consistApi } from '@/lib/consist-api';

export default function ConsistPushSettings({ pushKey }: { pushKey: string }) {
  const supported = window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!supported) return;
    void navigator.serviceWorker.getRegistration('/').then((registration) => registration?.pushManager.getSubscription()).then((subscription) => setActive(Boolean(subscription))).catch(() => {});
  }, [supported]);
  async function toggle(enable: boolean) {
    setBusy(true);
    setNotice('');
    try {
      if (enable && await Notification.requestPermission() !== 'granted') throw new Error('Oznámení nejsou povolena v nastavení prohlížeče.');
      const registration = enable ? await navigator.serviceWorker.register('/consist-push.js') : await navigator.serviceWorker.getRegistration('/');
      if (enable) {
        const ready = await navigator.serviceWorker.ready;
        const existing = await ready.pushManager.getSubscription();
        const key = Uint8Array.from(atob(pushKey.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(pushKey.length / 4) * 4,'=')), (char) => char.charCodeAt(0));
        const subscription = existing ?? await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        try { await consistApi('subscribe', subscription.toJSON()); }
        catch (issue) { if (!existing) await subscription.unsubscribe(); throw issue; }
        setActive(true);
        setNotice('Upozornění pro tento účet a zařízení byla aktivována.');
      } else {
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) { await consistApi('unsubscribe', { endpoint: subscription.endpoint }); await subscription.unsubscribe(); }
        setActive(false);
        setNotice('Upozornění na tomto zařízení byla deaktivována.');
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Nastavení se nepodařilo změnit.'); }
    finally { setBusy(false); }
  }
  return <div className="rounded-xl border bg-card p-4">
    <h2 className="flex items-center gap-2 text-sm font-extrabold text-primary"><Bell aria-hidden="true" className="size-4" /> Upozornění na tomto zařízení</h2>
    <p className="mt-1 text-sm text-muted-foreground">{!pushKey ? 'Web Push není nakonfigurován. Zveřejněné změny jsou dostupné v evidenci; žádná push upozornění se neposílají.' : !supported ? 'Tento prohlížeč nebo náhled Web Push nepodporuje. Použijte samostatné okno přes HTTPS. Na iOS přidejte aplikaci na plochu a otevřete ji odtud.' : 'Aktivujte upozornění pro aktuální účet. Na sdíleném zařízení je před odhlášením deaktivujte.'}</p>
    {supported && <div className="mt-3 flex flex-wrap gap-2">{pushKey && <Button size="sm" disabled={busy} onClick={() => void toggle(true)}>{active ? 'Ověřit registraci zařízení' : 'Aktivovat upozornění'}</Button>}{active && <Button size="sm" variant="outline" disabled={busy} onClick={() => void toggle(false)}>Deaktivovat</Button>}</div>}
    {notice && <p role="status" className="mt-2 text-sm font-semibold text-primary">{notice}</p>}
  </div>;
}
