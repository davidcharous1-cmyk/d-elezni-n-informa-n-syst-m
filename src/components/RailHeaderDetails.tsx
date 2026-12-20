import { useEffect, useState } from "react";
import { Clock3, UserRound } from "lucide-react";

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
  return (
    <div className="order-3 flex min-w-0 basis-full items-center justify-between gap-3 border-t border-white/15 pt-2 sm:order-none sm:ml-auto sm:basis-auto sm:justify-end sm:gap-5 sm:border-0 sm:pt-0 lg:gap-6">
      <PragueClock />
      <div className="flex min-w-0 items-center gap-2 border-l border-white/20 pl-3 sm:gap-3 sm:pl-5 lg:pl-6">
        <div className="min-w-0 text-right leading-tight">
          <div className="flex flex-wrap items-center justify-end gap-x-1.5 gap-y-0.5 sm:gap-x-2">
            <span className="text-xs font-bold text-white sm:text-[13px]">Jan Novák</span>
            <span className="rounded border border-sky-200/35 bg-white/10 px-1 py-px text-[8px] font-bold uppercase tracking-[0.08em] text-sky-100" aria-label="Ukázkový profil">Ukázka</span>
          </div>
          <p className="mt-0.5 text-[11px] text-sky-100">Provozní dispečer</p>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white sm:size-10"><UserRound aria-hidden="true" className="size-[17px] sm:size-5" strokeWidth={1.75} /></span>
      </div>
    </div>
  );
}
