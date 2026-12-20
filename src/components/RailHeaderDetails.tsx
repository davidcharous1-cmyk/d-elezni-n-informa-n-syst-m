import { useEffect, useState } from "react";
import { Clock3, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOutEmployee, useEmployee } from "@/lib/employee-access";

const dateFormat = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", day: "numeric", month: "numeric", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", hour: "2-digit", minute: "2-digit", second: "2-digit" });

function PragueClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
      <Clock3 aria-hidden="true" className="size-4 text-sky-200 sm:size-[17px]" strokeWidth={1.75} />
      <time dateTime={now.toISOString()} className="flex flex-col whitespace-nowrap tabular-nums">
        <span className="text-xs font-bold tracking-wide text-white sm:text-[14px]">{timeFormat.format(now)}</span>
        <span className="text-[11px] text-sky-100">{dateFormat.format(now)}<span className="hidden sm:inline"> · Praha</span></span>
      </time>
    </div>
  );
}

export default function RailHeaderDetails() {
  const user = useEmployee();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  async function signOut() {
    try { await signOutEmployee(); navigate('/auth/prihlaseni', { replace: true }); }
    catch { setError('Odhlášení se nezdařilo. Zkuste to znovu.'); }
  }
  return (
    <div className="order-3 flex min-w-0 basis-full items-center justify-between gap-3 border-t border-white/15 pt-2 sm:order-none sm:ml-auto sm:basis-auto sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 lg:gap-6">
      <PragueClock />
      <div className="relative flex min-w-0 items-center gap-2 border-l border-white/20 pl-3 sm:gap-3 sm:pl-5 lg:pl-6">
        <div className="min-w-0 text-right leading-tight">
          <p className="max-w-36 truncate text-xs font-bold text-white sm:text-[13px]">{user?.discord}</p>
          <p className="mt-0.5 text-[11px] text-sky-100">{user?.assigned_function}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button size="icon" variant="ghost" aria-label="Nabídka účtu" className="size-8 shrink-0 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:size-10"><UserRound aria-hidden="true" className="size-[17px] sm:size-5" strokeWidth={1.75} /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-50 min-w-48 rounded-xl p-1.5">
            <DropdownMenuItem asChild><Link to="/muj-ucet">Můj účet</Link></DropdownMenuItem>
            {user?.assigned_function === 'Administrátor' && <DropdownMenuItem asChild><Link to="/zamestnanecke-ucty">Zaměstnanecké účty</Link></DropdownMenuItem>}
            <DropdownMenuItem onSelect={() => void signOut()}>Odhlásit se</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {error && <span role="alert" className="absolute right-0 top-full mt-2 w-48 rounded-lg bg-card p-2 text-xs font-semibold text-destructive shadow">{error}</span>}
      </div>
    </div>
  );
}
