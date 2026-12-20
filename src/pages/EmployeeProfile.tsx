import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { employeeApi, useEmployee } from '@/lib/employee-access';

export default function EmployeeProfile() {
  const user = useEmployee();
  const [phone, setPhone] = useState<string>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { void employeeApi<{phone:string}>('profile').then((data) => setPhone(data.phone)).catch(() => setError('Profil se nepodařilo načíst.')); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try { await employeeApi('profile', Object.fromEntries(new FormData(event.currentTarget))); setNotice('Údaje byly uloženy. Jméno v hlavičce se aktualizuje při přechodu na další stránku.'); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Profil se nepodařilo uložit.'); }
    finally { setBusy(false); }
  }
  return <Card className="max-w-2xl space-y-4 rounded-xl p-5 shadow-none sm:p-7"><h1 className="text-2xl font-extrabold text-primary">Můj účet</h1><p className="text-sm text-muted-foreground">Osobní ID {user?.id} · {user?.assigned_function}. Osobní ID a pracovní funkci zde nelze měnit.</p>
    {phone !== undefined ? <form className="space-y-3" onSubmit={submit}>
      <label className="block text-sm font-semibold">Discord uživatelské jméno<Input name="discord" required minLength={2} maxLength={64} defaultValue={user?.discord} className="mt-1 rounded-lg" /></label>
      <label className="block text-sm font-semibold">Telefonní číslo<Input name="phone" type="tel" autoComplete="tel" required maxLength={24} defaultValue={phone} className="mt-1 rounded-lg" /></label>
      <p className="text-xs text-muted-foreground">Použijte české mobilní číslo s předvolbou +420.</p><Button type="submit" disabled={busy}>Uložit vlastní údaje</Button>
    </form> : !error && <p role="status" className="text-sm">Načítání profilu…</p>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </Card>;
}
