import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import AgendaTable, { Status } from '@/components/AgendaTable';
import ConsistDetails from '@/components/ConsistDetails';
import ConsistEditor from '@/components/ConsistEditor';
import ConsistPushSettings from '@/components/ConsistPushSettings';
import ConsistSignIn from '@/components/ConsistSignIn';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { consistApi, ConsistError, displayDay, displayTime, type Change, type History } from '@/lib/consist-api';
import { consistAuth } from '@/lib/consist-auth';
import { consistSection } from '@/sections';

export default function ConsistChanges() {
  const [params, setParams] = useSearchParams();
  const [history, setHistory] = useState<History>();
  const [access, setAccess] = useState(0);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    try { setHistory(await consistApi<History>('history')); setAccess(200); }
    catch (issue) {
      setHistory(undefined);
      setAccess(issue instanceof ConsistError ? issue.status || 500 : 500);
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const change = history?.changes.find(({ id }) => id === params.get('zmena'));
  const pendingOpen = change?.published_at && change.recipients.some((row) => row.userId === history?.user && !row.opened) ? change.id : undefined;
  useEffect(() => {
    if (!pendingOpen) return;
    void consistApi('open', { id: pendingOpen }).then(refresh).catch(() => setError('Otevření se nepodařilo zaznamenat. Zavřete a znovu otevřete detail.'));
  }, [pendingOpen, refresh]);

  function select(row: Change) {
    setEditing(false);
    setError('');
    setParams({ zmena: row.id });
  }

  async function act(action: string, id: string) {
    setBusy(true); setNotice(''); setError('');
    try {
      const result = await consistApi<{ pushWarning?: boolean }>(action, { id });
      setNotice(result.pushWarning ? 'Změna je zveřejněná, ale výsledek části odesílání se nepodařilo ověřit.' : ({ approve: 'Návrh byl schválen.', publish: 'Změna byla zveřejněna. Stav odeslání je uveden u každého adresáta.', acknowledge: 'Seznámení bylo potvrzeno.', dispatch: 'Fronta byla zpracována.' }[action] ?? 'Změna byla uložena.'));
      await refresh();
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Akci se nepodařilo dokončit.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    try {
      const result = await consistAuth.signOut({});
      if (result.error) throw new Error();
      setHistory(undefined); setEditing(false); setError(''); setNotice(''); setAccess(401);
    } catch { setError('Odhlášení se nezdařilo.'); }
    finally { setBusy(false); }
  }

  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-primary"><ClipboardList aria-hidden="true" className="size-4" /> Provozní evidence</p><h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[34px]">{consistSection.title}</h1><p className="mt-1 text-sm text-muted-foreground">{consistSection.description}</p></div>
      {history && <div className="rounded-xl border bg-card px-4 py-2 text-sm"><strong className="text-primary">{history.name}</strong><span className="ml-2 text-muted-foreground">{history.dispatcher ? 'Dispečer' : 'Zaměstnanec'}</span><Button variant="ghost" size="sm" disabled={busy} onClick={() => void signOut()}>Odhlásit se</Button></div>}
    </header>
    {access === 0 && <p role="status" className="text-sm text-muted-foreground">Načítání evidence…</p>}
    {access === 401 && <ConsistSignIn onSignedIn={() => void refresh()} />}
    {access === 403 && <Card className="space-y-3 rounded-xl p-5 shadow-none"><h2 className="text-lg font-bold">Přístup nebyl přidělen</h2><p className="text-sm text-muted-foreground">Tento účet nemá přístup k evidenci. O přidělení požádejte správce.</p><Button variant="outline" disabled={busy} onClick={() => void signOut()}>Odhlásit se</Button></Card>}
    {access !== 0 && ![200,401,403].includes(access) && <Card className="space-y-3 rounded-xl p-5 shadow-none"><p role="alert">Evidence je momentálně nedostupná.</p><Button variant="outline" onClick={() => void refresh()}>Zkusit znovu</Button></Card>}
    {error && <p role="alert" className="rounded-lg border bg-card px-4 py-3 text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="rounded-lg border bg-accent px-4 py-3 text-sm font-semibold text-primary">{notice}</p>}
    {history && <>
      <ConsistPushSettings pushKey={history.pushKey} />
      {history.dispatcher && !editing && <Button className="gap-2" onClick={() => { setParams({}); setEditing(true); setError(''); setNotice(''); }}><Plus aria-hidden="true" className="size-4" />Nová změna soupravy</Button>}
      {history.dispatcher && editing && <ConsistEditor employees={history.employees} onClose={() => setEditing(false)} onSave={() => { setEditing(false); setNotice('Návrh byl uložen do databáze.'); void refresh(); }} />}
      {change && !editing && <>
        <Button variant="outline" onClick={() => { setParams({}); setError(''); }} disabled={busy}>Zavřít detail</Button>
        <ConsistDetails change={change} history={history} busy={busy} act={(action, id) => void act(action, id)} select={select} />
      </>}
      {!change && params.has('zmena') && <p className="rounded-lg border bg-card p-3 text-sm">Tato změna pro váš účet není dostupná.</p>}
      <AgendaTable title={history.dispatcher ? 'Evidence změn souprav' : 'Moje oznámení'} rows={history.changes} empty="Zatím nejsou k dispozici žádné změny." search={(row) => [row.train_no,row.train_name,row.reason,row.origin,row.destination,displayDay(row.service_date),row.author_name].join(' ')}
        filters={[{ label: 'Stav', options: ['Návrh','Schválená','Platná','Nahrazená'], value: (row) => row.status }, { label: 'Priorita', options: ['Běžná','Vysoká','Kritická'], value: (row) => row.priority }]}
        columns={[
          { label: 'Vlak', render: (row) => <><strong className="whitespace-nowrap text-primary">{row.train_no} · {row.train_name}</strong>{row.is_update && <p className="text-xs font-medium text-muted-foreground">Aktualizace</p>}</> },
          { label: 'Datum provozu', render: (row) => <span className="whitespace-nowrap">{displayDay(row.service_date)}</span> },
          { label: 'Plánovaná platnost', render: (row) => <span className="whitespace-nowrap">{displayTime(row.effective_at)}</span> },
          { label: 'Priorita', render: (row) => row.priority }, { label: 'Stav', render: (row) => <Status>{row.status}</Status> },
          { label: 'Zadal', render: (row) => row.author_name },
          { label: 'Akce', render: (row) => <Button size="sm" variant="outline" disabled={busy} onClick={() => select(row)}>Otevřít detail</Button> },
        ]} />
    </>}
  </div>;
}
