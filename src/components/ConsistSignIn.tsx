import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { consistAuth } from '@/lib/consist-auth';

export default function ConsistSignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const result = await consistAuth.signIn.email({ email: String(data.get('email')), password: String(data.get('password')) });
      if (result.error) setError('Přihlášení se nezdařilo. Zkontrolujte údaje nebo se obraťte na správce.');
      else onSignedIn();
    } catch { setError('Služba přihlašování není dostupná. Zkuste to později.'); }
    finally { setBusy(false); }
  }
  return <Card className="mx-auto mt-6 max-w-md rounded-xl p-5 shadow-none sm:p-7">
    <div className="mb-4 grid size-12 place-items-center rounded-xl bg-accent text-primary"><ShieldCheck aria-hidden="true" className="size-6" /></div>
    <h2 className="text-xl font-extrabold text-primary">Přihlášení k evidenci</h2>
    <p className="mb-5 mt-2 text-sm leading-6 text-muted-foreground">Použijte pracovní účet s přiděleným přístupem. Ukázkový profil v hlavičce k přihlášení neslouží.</p>
    <form className="space-y-3" onSubmit={submit}>
      <label className="block text-sm font-semibold">Pracovní e-mail<Input autoComplete="username" name="email" type="email" required className="mt-1 rounded-lg" /></label>
      <label className="block text-sm font-semibold">Heslo<Input autoComplete="current-password" name="password" type="password" required className="mt-1 rounded-lg" /></label>
      {error && <p role="alert" className="text-sm font-semibold text-destructive">{error}</p>}
      <Button type="submit" className="w-full rounded-lg" disabled={busy}>{busy ? 'Přihlašování…' : 'Přihlásit se'}</Button>
    </form>
  </Card>;
}
