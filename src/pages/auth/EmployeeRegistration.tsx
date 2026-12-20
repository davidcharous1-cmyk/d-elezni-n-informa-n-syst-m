import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, BadgeCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { selectStyle } from '@/components/AgendaTable';
import { employeeApi, functions, pendingMessage } from '@/lib/employee-access';
import AuthShell from './AuthShell';
import { PasswordField } from './EmployeeSignIn';

const smsMessages: Record<string,string> = {
  not_configured: 'SMS brána není nakonfigurována. Žádná SMS nebyla odeslána.',
  accepted: 'SMS byla přijata bránou k odeslání. Doručení na telefon není potvrzené.',
  failed: 'SMS brána zprávu nepřijala. Použijte zde zobrazené ID.',
  unknown: 'Výsledek odeslání SMS nelze ověřit. Použijte zde zobrazené ID.',
  limited: 'SMS nebyla odeslána kvůli dočasnému limitu. Použijte zde zobrazené ID.',
};

export default function EmployeeRegistration() {
  const [settings, setSettings] = useState<boolean>();
  const [result, setResult] = useState<{id:string; sms:string}>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { void employeeApi<{smsConfigured:boolean}>('settings').then((data) => setSettings(data.smsConfigured)).catch(() => {}); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get('password') !== data.get('confirmation')) { setError('Zadaná hesla se neshodují.'); return; }
    setBusy(true); setError('');
    try { setResult(await employeeApi('register', { ...Object.fromEntries(data), consent:data.has('consent') })); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Registraci se nepodařilo dokončit.'); }
    finally { setBusy(false); }
  }
  return result ? <AuthShell title="Registrace byla přijata" text={pendingMessage}>
    <div className="rounded-xl border bg-accent p-4 text-primary"><p className="flex items-center gap-2 text-sm font-bold"><BadgeCheck aria-hidden="true" className="size-4" /> Vaše osobní ID</p><p data-testid="personal-id" className="mt-2 text-3xl font-extrabold tabular-nums">{result.id}</p><p className="mt-1 text-sm">ID si uložte. Používá se společně s vaším heslem.</p></div>
    <p role="status" className="my-4 text-sm text-muted-foreground">{smsMessages[result.sms]}</p>
    <Button asChild className="w-full rounded-lg"><Link to="/auth/prihlaseni" state={{ id:result.id }}>Přejít k přihlášení</Link></Button>
  </AuthShell> : <AuthShell title="Registrace zaměstnance" text="Odesláním žádosti získáte trvalé osobní ID. Přístup vznikne až po schválení správcem.">
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Discord uživatelské jméno<Input name="discord" required minLength={2} maxLength={64} className="mt-1 rounded-lg" /></label>
        <label className="block text-sm font-semibold">Telefonní číslo<Input name="phone" type="tel" autoComplete="tel" required maxLength={24} placeholder="+420 601 234 567" className="mt-1 rounded-lg" /></label>
      </div>
      <label className="block text-sm font-semibold">Pracovní e-mail pro obnovu hesla<Input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-1 rounded-lg" /></label>
      <label className="block text-sm font-semibold">Požadovaná pracovní funkce<select name="requested" defaultValue="" required className={`${selectStyle} mt-1`}><option value="" disabled>Vyberte pozici</option>{functions.map((option) => <option key={option}>{option}</option>)}</select></label>
      <div className="grid gap-3 sm:grid-cols-2"><PasswordField name="password" label="Vlastní heslo" isNew /><PasswordField name="confirmation" label="Potvrzení hesla" isNew /></div>
      <p className="text-xs text-muted-foreground">Heslo musí mít nejméně 12 znaků. Zadejte české mobilní číslo v mezinárodním formátu +420.</p>
      <div className="rounded-xl border bg-secondary p-3 text-xs leading-5 text-muted-foreground">
        <p>Telefon slouží k zaslání osobního ID a provozních oznámení o mimořádných událostech a důležitých změnách. E-mail slouží k zabezpečení účtu a obnově hesla. Kontaktní údaje vidí jen jejich vlastník a oprávněný správce v rozsahu potřebném pro správu účtu.</p>
        <label className="mt-2 flex items-start gap-2 font-semibold text-foreground"><input className="mt-0.5 size-4 shrink-0 accent-primary" type="checkbox" name="consent" required />Souhlasím se zpracováním osobních údajů pro správu účtu a uvedená provozní oznámení.</label>
      </div>
      {settings === false && <p className="text-xs font-semibold text-primary">SMS zatím nejsou aktivní. Osobní ID uvidíte po registraci na obrazovce.</p>}
      {error && <p role="alert" className="text-sm font-semibold text-destructive">{error}</p>}
      <Button disabled={busy} type="submit" className="w-full rounded-lg font-bold">{busy ? 'Odesílání…' : 'Odeslat registraci'}</Button>
    </form>
    <Link to="/auth/prihlaseni" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft aria-hidden="true" className="size-4" /> Zpět k přihlášení</Link>
  </AuthShell>;
}
