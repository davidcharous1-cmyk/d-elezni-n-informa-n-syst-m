import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ForgotPasswordForm, NeonAuthUIProvider, ResetPasswordForm, type AuthLocalization } from '@neondatabase/auth/react';
import { consistAuth } from '@/lib/consist-auth';
import AuthShell from './AuthShell';

const localization: Partial<AuthLocalization> = {
  EMAIL:'Pracovní e-mail', EMAIL_PLACEHOLDER:'vas.e-mail@firma.cz', IS_REQUIRED:'je povinný údaj.', IS_INVALID:'není ve správném formátu.',
  FORGOT_PASSWORD_ACTION:'Poslat odkaz pro obnovu', FORGOT_PASSWORD_EMAIL:'Pokud účet existuje, zkontrolujte pracovní e-mail včetně nevyžádané pošty.',
  NEW_PASSWORD:'Nové heslo', NEW_PASSWORD_PLACEHOLDER:'Nejméně 12 znaků', NEW_PASSWORD_REQUIRED:'Zadejte nové heslo.',
  CONFIRM_PASSWORD:'Potvrzení hesla', CONFIRM_PASSWORD_PLACEHOLDER:'Zopakujte nové heslo', CONFIRM_PASSWORD_REQUIRED:'Potvrďte nové heslo.',
  PASSWORDS_DO_NOT_MATCH:'Hesla se neshodují.', PASSWORD_TOO_SHORT:'Heslo je příliš krátké.', PASSWORD_TOO_LONG:'Heslo je příliš dlouhé.',
  INVALID_PASSWORD:'Heslo nesplňuje požadavky.', INVALID_TOKEN:'Odkaz je neplatný nebo vypršel.', RESET_PASSWORD_ACTION:'Uložit nové heslo', RESET_PASSWORD_SUCCESS:'Heslo bylo změněno. Přihlaste se osobním ID.',
};
const classNames = { base:'!gap-4', label:'text-sm font-semibold text-foreground', input:'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', button:'h-10 w-full rounded-lg bg-primary px-4 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60', error:'text-sm font-semibold text-destructive' };

export default function EmployeeRecovery({ reset = false }: { reset?: boolean }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [message, setMessage] = useState<{ error:boolean; text:string }>();
  const token = params.get('token');
  const expired = reset && (!token || token === 'INVALID_TOKEN' || params.has('error'));
  return <AuthShell title={reset ? 'Nastavení nového hesla' : 'Obnova hesla'} text={reset ? 'Nové heslo musí mít alespoň 12 znaků.' : 'Zadejte pracovní e-mail použitý při registraci. Osobní ID se obnovou nemění.'}>
    {expired ? <p role="alert" className="rounded-lg border bg-accent p-3 text-sm text-primary">Odkaz je neplatný nebo vypršel. Vyžádejte si nový.</p> : (!message || message.error) && <NeonAuthUIProvider authClient={consistAuth} defaultTheme="light" basePath="/auth" baseURL={window.location.origin} localization={localization} viewPaths={{ SIGN_IN:'prihlaseni', RESET_PASSWORD:'reset-password' }} credentials={{ forgotPassword:true, confirmPassword:true, passwordValidation:{ minLength:12,maxLength:128 } }}
      navigate={(href) => { if (!href.startsWith('/auth/prihlaseni')) navigate(href); }} replace={(href) => navigate(href,{replace:true})} Link={({href,...props}) => <Link to={href} {...props} />}
      toast={({variant,message}) => setMessage({ error:variant === 'error', text:variant === 'error' ? 'Požadavek se nepodařilo dokončit. Zkontrolujte údaje nebo požádejte o nový odkaz.' : message })}>
      {reset ? <ResetPasswordForm classNames={classNames} localization={localization} /> : <ForgotPasswordForm classNames={classNames} localization={localization} />}
    </NeonAuthUIProvider>}
    {message && <p role={message.error ? 'alert' : 'status'} className="mt-3 rounded-lg border bg-secondary p-3 text-sm font-semibold">{message.text}</p>}
    <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-primary"><Link className="underline underline-offset-4" to="/auth/prihlaseni">Zpět k přihlášení</Link>{reset && <Link className="underline underline-offset-4" to="/auth/forgot-password">Vyžádat nový odkaz</Link>}</div>
  </AuthShell>;
}
