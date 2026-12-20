import { Status } from '@/components/AgendaTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { displayDay, displayTime, type Change, type History, type Vehicle } from '@/lib/consist-api';

function Formation({ title, vehicles }: { title: string; vehicles: Vehicle[] }) {
  return <div className="rounded-xl border bg-secondary/50 p-3">
    <h3 className="mb-2 text-sm font-extrabold text-primary">{title}</h3>
    <ol className="space-y-1">
      {vehicles.map(({ code, type }, index) => <li key={code} className="flex items-center gap-2 rounded-md border bg-card px-2 py-2 text-sm"><span className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-xs font-bold text-primary">{index + 1}</span><span className="min-w-0 break-words"><strong>{code}</strong> · {type}</span></li>)}
    </ol>
  </div>;
}

export default function ConsistDetails({ change, history, busy, act, select }: { change: Change; history: History; busy: boolean; act: (action: string, id: string) => void; select: (row: Change) => void }) {
  const own = change.recipients.find(({ userId }) => userId === history.user);
  const other = history.changes.filter((row) => row.train_no === change.train_no && row.id !== change.id);
  return <Card className="space-y-5 rounded-xl p-4 shadow-none sm:p-6" aria-label="Detail změny soupravy">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{change.is_update ? 'Aktualizace soupravy' : 'Změna soupravy'}</p><h2 className="mt-1 text-xl font-extrabold text-primary">{change.train_no} · {change.train_name}</h2><p className="text-sm text-muted-foreground">{change.origin} → {change.destination} · {displayDay(change.service_date)}</p></div>
      <div className="flex gap-2"><Status>{change.status}</Status><Status>{change.priority} priorita</Status></div>
    </div>
    <div className="grid gap-3 md:grid-cols-2"><Formation title="Původní řazení" vehicles={change.previous} /><Formation title="Nové řazení" vehicles={change.replacement} /></div>
    <div><h3 className="mb-1 text-sm font-extrabold text-primary">Důvod změny</h3><p className="whitespace-pre-wrap break-words text-sm">{change.reason}</p></div>
    <dl className="grid gap-3 rounded-xl border bg-secondary/50 p-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
      <div><dt className="text-xs font-bold text-muted-foreground">Vytvořeno</dt><dd>{displayTime(change.created_at)} · {change.author_name}</dd></div>
      <div><dt className="text-xs font-bold text-muted-foreground">Schváleno</dt><dd>{displayTime(change.approved_at)}{change.approver && ` · ${change.approver}`}</dd></div>
      <div><dt className="text-xs font-bold text-muted-foreground">Zveřejněno</dt><dd>{displayTime(change.published_at)}{change.publisher && ` · ${change.publisher}`}</dd></div>
      <div><dt className="text-xs font-bold text-muted-foreground">{['Platná','Nahrazená'].includes(change.status) ? 'Vstoupila v platnost' : 'Plánovaná platnost'}</dt><dd>{displayTime(change.published_at && +new Date(change.published_at) > +new Date(change.effective_at) ? change.published_at : change.effective_at)}</dd></div>
    </dl>
    <div className="flex flex-wrap gap-2">
      {history.dispatcher && !change.approved_at && <Button disabled={busy} onClick={() => act('approve', change.id)}>Schválit návrh</Button>}
      {history.dispatcher && change.approved_at && !change.published_at && <Button disabled={busy} onClick={() => act('publish', change.id)}>Zveřejnit a upozornit</Button>}
      {history.dispatcher && change.recipients.some(({ push }) => push === 'Ve frontě') && <Button variant="outline" disabled={busy} onClick={() => act('dispatch', change.id)}>Odeslat zbývající položky z fronty</Button>}
      {change.published_at && own?.opened && !own.acknowledged && <Button disabled={busy} onClick={() => act('acknowledge', change.id)}>Potvrdit seznámení</Button>}
      {own?.acknowledged && <Status>Seznámení potvrzeno</Status>}
    </div>
    {change.recipients.length > 0 && <div className="overflow-hidden rounded-xl border">
      <h3 className="p-3 text-sm font-extrabold text-primary">{history.dispatcher ? 'Přehled dotčených zaměstnanců' : 'Moje potvrzení'}</h3>
      <div className="overflow-x-auto"><table aria-label="Stavy oznámení" className="w-full text-left text-sm"><thead className="bg-secondary text-xs text-primary"><tr>{['Zaměstnanec','Odeslání','Doručení na zařízení','Otevřeno','Potvrzeno'].map((label) => <th key={label} scope="col" className="whitespace-nowrap px-3 py-2">{label}</th>)}</tr></thead><tbody className="divide-y">{change.recipients.map((row) => <tr key={row.userId}><td className="px-3 py-2 font-semibold">{row.name}</td><td className="px-3 py-2">{row.push}</td><td className="px-3 py-2 text-muted-foreground">Neověřeno</td><td className="whitespace-nowrap px-3 py-2">{displayTime(row.opened)}</td><td className="whitespace-nowrap px-3 py-2">{displayTime(row.acknowledged)}</td></tr>)}</tbody></table></div>
    </div>}
    <div><h3 className="mb-2 text-sm font-extrabold text-primary">Další změny tohoto vlaku</h3>
      {other.length ? <ul className="divide-y rounded-xl border px-3">{other.map((row) => <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{displayDay(row.service_date)} · {displayTime(row.created_at)} · {row.status}</span><Button variant="outline" size="sm" disabled={busy} onClick={() => select(row)}>Otevřít verzi</Button></li>)}</ul> : <p className="text-sm text-muted-foreground">Žádná další dostupná verze.</p>}
    </div>
  </Card>;
}
