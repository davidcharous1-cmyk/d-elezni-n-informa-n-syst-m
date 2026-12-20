import type { ReactNode } from 'react';
import { ArrowRight, LockKeyhole, TrainFront } from 'lucide-react';
import TrainSchematic from '@/components/TrainSchematic';

export default function AuthShell({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <div className="min-h-dvh bg-background">
    <header className="border-b border-white/15 bg-[hsl(var(--rail-header))] text-white">
      <div className="mx-auto flex min-h-[68px] max-w-7xl items-center gap-3 px-4 sm:px-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-sky-200/30 bg-white/10"><TrainFront aria-hidden="true" className="size-6" /></span>
        <span className="text-xl font-extrabold">ČD</span><span aria-hidden="true" className="h-7 w-px bg-white/25" />
        <span className="text-[11px] font-bold uppercase tracking-[.14em] sm:text-sm">Železniční informační systém</span>
      </div>
    </header>
    <main className="mx-auto grid max-w-6xl gap-0 px-4 pb-8 pt-6 sm:px-8 sm:pt-12 lg:grid-cols-[.87fr_1.13fr] lg:pt-16">
      <aside className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-t-2xl border border-[hsl(var(--rail-line))] bg-[hsl(var(--rail-panel))] px-5 py-5 sm:px-8 sm:py-7 lg:min-h-[530px] lg:rounded-l-2xl lg:rounded-tr-none lg:border-r-0 lg:px-10 lg:py-10">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-primary"><LockKeyhole aria-hidden="true" className="size-4" /> Zaměstnanecký portál</p>
        <p className="mt-2 max-w-sm text-xl font-extrabold leading-tight tracking-tight text-primary sm:text-2xl lg:mt-5 lg:text-[38px]">Vstup do železničního provozu</p>
        <p className="mt-3 hidden max-w-[30ch] text-sm leading-6 text-muted-foreground lg:block">Provozní informace a pracovní agendy na jednom místě. Přístup je určen pouze schváleným zaměstnancům.</p>
        <div className="relative mt-auto hidden min-h-40 pt-12 lg:block"><div aria-hidden="true" className="absolute inset-0 [&>svg]:w-full"><TrainSchematic /></div></div>
        <p className="hidden items-center gap-2 border-t border-[hsl(var(--rail-line))] pt-4 text-xs font-bold text-primary lg:flex"><ArrowRight aria-hidden="true" className="size-4" /> Přihlašujte se svým osobním ID</p>
      </aside>
      <section className="flex flex-col justify-center rounded-b-2xl border border-t-0 bg-card px-5 py-6 sm:px-9 sm:py-9 lg:rounded-r-2xl lg:rounded-bl-none lg:border-t">
        <div className="mx-auto w-full max-w-[470px]">
          <h1 className="text-[27px] font-extrabold leading-tight tracking-[-.035em] text-primary sm:text-[33px]">{title}</h1>
          <p className="mb-5 mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
          {children}
        </div>
      </section>
      <footer className="pt-4 text-xs text-muted-foreground lg:col-span-2">ČD – Železniční informační systém · Zaměstnanecké účty</footer>
    </main>
  </div>;
}
