import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { selectStyle } from '@/components/AgendaTable';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { consistApi, type History, type Vehicle } from '@/lib/consist-api';
import { trains } from '@/demo/registry';

const types = ['Lokomotiva','Motorová jednotka','Vůz první třídy','Vůz druhé třídy','Jídelní vůz','Řídicí vůz','Jiné vozidlo'];
const blank = () => ({ code: '', type: 'Lokomotiva' });

type ListProps = { title: string; rows: Vehicle[]; update: (rows: Vehicle[]) => void };
function VehicleList({ title, rows, update }: ListProps) {
  const move = (from: number, to: number) => {
    const next = [...rows];
    [next[from], next[to]] = [next[to], next[from]];
    update(next);
  };
  return <fieldset className="space-y-2 rounded-xl border bg-secondary/60 p-3">
    <legend className="px-2 text-sm font-extrabold text-primary">{title}</legend>
    {rows.map((vehicle, i) => <div key={i} className="grid grid-cols-[24px_1fr] items-end gap-2 rounded-lg border bg-card p-2">
      <span className="pb-2.5 text-center text-xs font-bold text-primary">{i + 1}.</span>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-xs font-semibold">Evidenční označení<Input required maxLength={40} value={vehicle.code} onChange={(event) => update(rows.map((row, index) => index === i ? { ...row, code: event.target.value } : row))} className="mt-1 rounded-lg" /></label>
        <label className="text-xs font-semibold">Druh vozidla<select value={vehicle.type} className={`${selectStyle} mt-1`} onChange={(event) => update(rows.map((row, index) => index === i ? { ...row, type: event.target.value } : row))}>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
        <div className="flex gap-1 sm:col-span-2">
          <Button type="button" size="icon" variant="outline" className="size-8" disabled={!i} aria-label={`Posunout vozidlo ${i + 1} nahoru`} onClick={() => move(i, i - 1)}><ArrowUp className="size-4" /></Button>
          <Button type="button" size="icon" variant="outline" className="size-8" disabled={i === rows.length - 1} aria-label={`Posunout vozidlo ${i + 1} dolů`} onClick={() => move(i, i + 1)}><ArrowDown className="size-4" /></Button>
          <Button type="button" size="icon" variant="outline" className="size-8" disabled={rows.length === 1} aria-label={`Odebrat vozidlo ${i + 1}`} onClick={() => update(rows.filter((_, index) => index !== i))}><X className="size-4" /></Button>
        </div>
      </div>
    </div>)}
    <Button type="button" size="sm" variant="outline" className="gap-1.5 text-primary" disabled={rows.length >= 24} onClick={() => update([...rows, blank()])}><Plus className="size-4" />Přidat vozidlo</Button>
  </fieldset>;
}

export default function ConsistEditor({ employees, onSave, onClose }: { employees: History['employees']; onSave: () => void; onClose: () => void }) {
  const [before, setBefore] = useState([blank()]);
  const [after, setAfter] = useState([blank()]);
  const [train, setTrain] = useState({ trainNo: '', trainName: '', origin: '', destination: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const recipients = fields.getAll('recipient');
    if (!recipients.length) { setError('Vyberte alespoň jednoho dotčeného zaměstnance.'); return; }
    setBusy(true);
    setError('');
    try {
      await consistApi('create', { ...Object.fromEntries(fields), ...train, recipients, before, after });
      onSave();
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Návrh se nepodařilo uložit.'); }
    finally { setBusy(false); }
  }
  return <Card className="rounded-xl p-4 shadow-none sm:p-6">
    <h2 className="mb-4 text-xl font-extrabold text-primary">Nový návrh změny</h2>
    <form className="space-y-5" onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-5">
        <label className="block max-w-md text-sm font-semibold">Předvyplnit z ukázkové evidence vlaků<select className={`${selectStyle} mt-1`} defaultValue="" onChange={(event) => {
          const match = trains.find(({ id }) => id === event.target.value);
          if (match) setTrain({ trainNo: match.id, trainName: match.name, origin: match.origin, destination: match.destination });
        }}><option value="">Zadat ručně</option>{trains.map(({ id, name }) => <option key={id} value={id}>{id} · {name}</option>)}</select></label>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([{ key: 'trainNo', label: 'Číslo vlaku', max: 24 },{ key: 'trainName', label: 'Název vlaku', max: 120 },{ key: 'origin', label: 'Výchozí stanice', max: 120 },{ key: 'destination', label: 'Cílová stanice', max: 120 }] as const).map(({ key, label, max }) => <label key={key} className="text-sm font-semibold">{label}<Input required maxLength={max} value={train[key]} onChange={(event) => setTrain({ ...train, [key]: event.target.value })} className="mt-1 rounded-lg" /></label>)}
          <label className="text-sm font-semibold">Datum provozu<Input type="date" name="serviceDate" min="1900-01-01" max="9999-12-31" required className="mt-1 rounded-lg" /></label>
          <label className="text-sm font-semibold">Datum platnosti<Input type="date" name="effectiveDate" min="1900-01-01" max="9999-12-31" required className="mt-1 rounded-lg" /></label>
          <label className="text-sm font-semibold">Čas platnosti (Praha)<Input type="time" name="effectiveTime" required className="mt-1 rounded-lg" /></label>
          <label className="text-sm font-semibold">Priorita<select name="priority" className={`${selectStyle} mt-1`}>{['Běžná','Vysoká','Kritická'].map((label) => <option key={label}>{label}</option>)}</select></label>
        </div>
        <div className="grid gap-3 md:grid-cols-2"><VehicleList title="Původní řazení" rows={before} update={setBefore} /><VehicleList title="Nové řazení" rows={after} update={setAfter} /></div>
        <label className="block text-sm font-semibold">Důvod změny<Textarea required name="reason" maxLength={1000} rows={3} className="mt-1 rounded-lg" /></label>
        <fieldset className="rounded-xl border p-3"><legend className="px-2 text-sm font-extrabold text-primary">Dotčení zaměstnanci</legend><p className="mb-2 text-xs text-muted-foreground">Vyberte nejvýše 30 účtů s přístupem k evidenci.</p>
          <div className="grid max-h-48 gap-2 overflow-auto sm:grid-cols-2">{employees.map(({ id, name }) => <label key={id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="recipient" value={id} className="size-4 accent-primary" />{name}</label>)}</div>
        </fieldset>
      </fieldset>
      {error && <p role="alert" className="text-sm font-semibold text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy}>{busy ? 'Ukládání…' : 'Uložit návrh'}</Button><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Zrušit</Button></div>
    </form>
  </Card>;
}
