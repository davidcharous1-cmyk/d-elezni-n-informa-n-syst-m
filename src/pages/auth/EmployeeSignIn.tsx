import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { employeeApi, pendingMessage, signOutEmployee, states, type Employee } from '@/lib/employee-access';
import AuthShell from './AuthShell';

export function PasswordField({ name, label, isNew = false }: { name: string; label: string; isNew?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <div><label className="block text-sm font-semibold" htmlFor={name}>{label}</label><div className="relative mt-1"><Input name={name} id={name} type={visible ? 'text' : 'password'} autoComplete={isNew ? 'new-password' : 'current-password'} required minLength={isNew ? 12 : undefined} maxLength={128} className="rounded-lg pr-12" />
    <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 rounded-r-lg text-primary" aria-label={`${visible ? 'Skrýt' : 'Zobrazit'}: ${label}`} onClick={() => setVisible(!visible)}>{visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}</Button></div></div>;
}

export default function EmployeeSignIn() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const candidate = typeof state?.next === 'string' ? state.next : '/';
  const next = candidate.startsWith('/') && !candidate.startsWith('//') && !candidate.includes('\\') && !candidate.startsWith('/auth/') ? candidate : '/';
  const [status, setStatus] = useState<Employee['status']>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void employeeApi<Employee>('session').then((user) => {
      if (!live) return;
      if (user.status === 'approved') navigate(next, { replace:true });
      else setStatus(user.status);
    }).catch(() => {});
    return () => { live = false; };
  }, [navigate, next]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try {
      const result = await employeeApi<{ status: Employee['status'] }>('login', { id:String(data.get('id')).trim(), password:data.get('password') });
      if (result.status === 'approved') navigate(next, { replace:true });
      else setStatus(result.status);
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Přihlášení se nezdařilo.'); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Přihlášení zaměstnance" text="Pro vstup do systému zadejte osobní ID číslo a své heslo.">
    {status ? <div className="space-y-4"><p role="status" className="rounded-xl border bg-accent p-4 text-sm font-semibold text-primary">{status === 'pending' ? pendingMessage : `Stav účtu: ${states[status]}. Obraťte se na správce.`}</p><Button variant="outline" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { await signOutEmployee(); setStatus(undefined); } catch { setError('Odhlášení se nezdařilo.'); } finally { setBusy(false); } }}>Odhlásit se</Button></div> : <>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm font-semibold">Osobní ID číslo<Input name="id" inputMode="numeric" pattern="[1-9][0-9]{5,14}" autoComplete="username" placeholder="Např. 100001" defaultValue={typeof state?.id === 'string' ? state.id : ''} required className="mt-1 rounded-lg" /></label>
        <PasswordField name="password" label="Heslo" />
        <Link className="block text-sm font-semibold text-primary underline underline-offset-4" to="/auth/forgot-password">Zapomněli jste heslo?</Link>
        <Button disabled={busy} type="submit" className="w-full gap-2 rounded-lg font-bold"><LogIn aria-hidden="true" className="size-4" />{busy ? 'Přihlašování…' : 'Přihlásit se'}</Button>
      </form>
      <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">Nemáte účet? <Link to="/auth/registrace" className="font-bold text-primary underline underline-offset-4">Registrujte se</Link></p>
    </>}
    {error && <p role="alert" className="mt-3 text-sm font-semibold text-destructive">{error}</p>}
  </AuthShell>;
}
