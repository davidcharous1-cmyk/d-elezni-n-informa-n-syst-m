import { useEffect, useState, type FormEvent } from 'react';
import AgendaTable, { selectStyle, Status } from '@/components/AgendaTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { employeeApi, functions, states, useEmployee, type Employee } from '@/lib/employee-access';
import { displayTime } from '@/lib/consist-api';

type Record = Employee & { phone:string; registered_at:string; sms_state:string };
type Audit = { id:string; event:string; before_state:Employee['status'] | null; after_state:Employee['status'] | null; previous_function:string | null; assigned_function:string | null; created_at:string; actor:string | null };

export default function EmployeeDirectory() {
  const self = useEmployee();
  const admin = self?.assigned_function === 'Administrátor';
  const [rows, setRows] = useState<Record[]>();
  const [selected, setSelected] = useState<Record>();
  const [events, setEvents] = useState<Audit[]>();
  const [decision, setDecision] = useState('approved');
  const [error, setError] = useState('');
  const [auditError, setAuditError] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const selectedId = selected?.id;
  async function refresh() { const result = await employeeApi<{employees:Record[]}>('directory'); setRows(result.employees); return result.employees; }
  useEffect(() => { if (admin) void refresh().catch(() => setError('Evidenci se nepodařilo načíst.')); }, [admin]);
  useEffect(() => {
    if (!selectedId || !admin) return;
    let live = true;
    setEvents(undefined); setAuditError('');
    void employeeApi<{events:Audit[]}>(`audit?id=${encodeURIComponent(selectedId)}`).then(({events}) => { if (live) setEvents(events); }).catch(() => { if (live) setAuditError('Audit se nepodařilo načíst.'); });
    return () => { live = false; };
  }, [selectedId, saved, admin]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setSaved(''); setError('');
    try {
      await employeeApi('decision', {id:selectedId, status:decision, assigned:data.get('assigned') || null});
      const updated = await refresh();
      setSelected(updated.find(({id}) => id === selectedId));
      setSaved('Rozhodnutí bylo uloženo a zaznamenáno v auditu.');
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Rozhodnutí se nepodařilo uložit.'); }
    finally { setBusy(false); }
  }
  if (!admin) return <Card className="rounded-xl p-5 shadow-none"><h1 className="text-xl font-bold">Přístup není povolen</h1><p className="mt-2 text-sm text-muted-foreground">Skutečnou evidenci účtů může otevřít pouze schválený administrátor.</p></Card>;
  return <div className="space-y-4">
    <div><h1 className="text-3xl font-extrabold tracking-tight text-primary">Zaměstnanecké účty</h1><p className="mt-2 text-sm text-muted-foreground">Zabezpečená evidence registrací, přidělených funkcí a rozhodnutí. Nejde o ukázkovou administraci.</p></div>
    {error && <p role="alert" className="rounded-lg border bg-card p-3 text-sm text-destructive">{error}</p>}
    {saved && <p role="status" className="rounded-lg border bg-accent p-3 text-sm text-primary">{saved}</p>}
    {selected && <Card className="space-y-4 rounded-xl p-4 shadow-none sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-bold text-primary">Účet {selected.id} · {selected.discord}</h2><p className="mt-1 text-sm text-muted-foreground">Požadovaná funkce: {selected.requested_function}. Stav: {states[selected.status]}.</p></div><Button variant="outline" size="sm" disabled={busy} onClick={() => setSelected(undefined)}>Zavřít detail</Button></div>
      {selected.id !== self?.id && <form key={selected.id} onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="text-sm font-semibold">Rozhodnutí<select value={decision} onChange={(event) => setDecision(event.target.value)} className={`${selectStyle} mt-1`}><option value="approved">Schválit / přidělit funkci</option><option value="rejected">Zamítnout</option><option value="suspended">Pozastavit</option><option value="disabled">Deaktivovat</option></select></label>
        {decision === 'approved' && <label className="text-sm font-semibold">Skutečně přidělená funkce<select name="assigned" defaultValue={selected.assigned_function ?? ''} required className={`${selectStyle} mt-1`}><option value="" disabled>Vyberte nezávisle na žádosti</option>{functions.map((item) => <option key={item}>{item}</option>)}</select></label>}
        <Button type="submit" disabled={busy} className="rounded-lg">Uložit rozhodnutí</Button>
      </form>}
      <h3 className="text-sm font-extrabold text-primary">Auditní historie</h3>
      {auditError && <p role="alert" className="text-sm text-destructive">{auditError}</p>}
      {!events && !auditError && <p className="text-sm text-muted-foreground">Načítání auditu…</p>}
      {events && <ul className="divide-y rounded-lg border px-3">{!events.length && <li className="py-2 text-sm text-muted-foreground">Bez zaznamenaných změn.</li>}{events.map((item) => <li key={item.id} className="py-2 text-sm"><strong>{item.event}</strong> · {displayTime(item.created_at)}{item.actor && ` · účet ${item.actor}`}<p className="text-xs text-muted-foreground">{[item.before_state ? states[item.before_state] : null, item.after_state ? states[item.after_state] : null].filter(Boolean).join(' → ')}{item.assigned_function && ` · ${item.previous_function ? `${item.previous_function} → ` : ''}${item.assigned_function}`}</p></li>)}</ul>}
    </Card>}
    {rows ? <AgendaTable title="Evidence zaměstnanců" rows={rows} empty="Zatím nejsou evidované žádné účty." search={(row) => [row.id,row.discord,row.phone,row.requested_function,row.assigned_function,states[row.status]].join(' ')} filters={[{label:'Stav účtu',options:Object.values(states),value:(row) => states[row.status]}]}
      columns={[
        {label:'Osobní ID', render:(row) => <strong className="text-primary">{row.id}</strong>}, {label:'Discord', render:(row) => row.discord}, {label:'Telefon', render:(row) => <span className="whitespace-nowrap">{row.phone}</span>}, {label:'Požadovaná funkce',render:(row) => row.requested_function}, {label:'Přidělená funkce',render:(row) => row.assigned_function ?? '—'}, {label:'Datum registrace',render:(row) => displayTime(row.registered_at)}, {label:'Stav účtu',render:(row) => <Status>{states[row.status]}</Status>}, {label:'Akce',render:(row) => <Button variant="outline" size="sm" disabled={busy} onClick={() => { setSelected(row); setDecision('approved'); setSaved(''); }}>Otevřít účet</Button>},
      ]} /> : !error && <p role="status" className="text-sm text-muted-foreground">Načítání evidence…</p>}
  </div>;
}
