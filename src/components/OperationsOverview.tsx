import { Activity, Bell, CircleAlert, FlaskConical, TrainFront, UsersRound } from "lucide-react";
import { Card } from "@/components/ui/card";

const metrics = [
  { title: "Aktuální provoz", icon: Activity, value: "Běžný provoz", detail: "Ukázkový stav bez mimořádností." },
  { title: "Počet vypravených vlaků", icon: TrainFront, value: "128", detail: "Vlaků vypravených od začátku dne." },
  { title: "Dostupný personál", icon: UsersRound, value: "46", detail: "Pracovníků k dispozici pro aktuální směnu." },
];

const notices = [
  {
    title: "Provozní hlášení",
    icon: Bell,
    items: [
      { label: "Ranní směna převzala provoz", detail: "Modelové pracoviště · 06:00" },
      { label: "Potvrzeno vypravení prvních spojů", detail: "Modelová stanice A · 06:20" },
    ],
  },
  {
    title: "Důležitá upozornění",
    icon: CircleAlert,
    items: [
      { label: "Plánovaná kontrola koleje", detail: "Zkušební úsek A · 13:00–14:00" },
      { label: "Změna nástupiště v modelové stanici", detail: "Ukázkový spoj · od 15:10" },
    ],
  },
];

export default function OperationsOverview() {
  return (
    <section aria-labelledby="provoz" aria-describedby="provoz-poznamka" className="mt-6 sm:mt-7">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="provoz" className="text-[22px] font-extrabold leading-tight tracking-[-0.03em]">Provozní přehled</h2>
          <p id="provoz-poznamka" className="mt-1 text-sm leading-5 text-muted-foreground">Zobrazené údaje jsou smyšlené a neodpovídají skutečnému provozu.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[hsl(var(--rail-line))] bg-accent px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-primary">
          <FlaskConical aria-hidden="true" className="size-3.5" /> Demonstrační údaje
        </span>
      </div>

      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {metrics.map(({ title, icon: Icon, value, detail }, index) => (
          <Card key={title} className="rounded-xl p-4 shadow-none xl:p-[18px]">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary"><Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.85} /></span>
              <h3 className="text-sm font-bold leading-tight text-foreground">{title}</h3>
            </div>
            <p className="mt-3 flex min-h-8 items-center gap-2.5 text-[26px] font-extrabold leading-tight tracking-[-0.045em] text-primary tabular-nums xl:text-[29px]">
              {index === 0 && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[hsl(var(--rail-nav-active))] ring-4 ring-accent" />}{value}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
          </Card>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4">
        {notices.map(({ title, icon: Icon, items }) => (
          <Card key={title} className="rounded-xl p-4 shadow-none xl:p-[18px]">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary"><Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.85} /></span>
              <h3 className="text-sm font-bold leading-tight text-foreground">{title}</h3>
            </div>
            <ul className="divide-y divide-border">
              {items.map(({ label, detail }) => (
                <li key={label} className="flex items-start gap-2.5 py-2 first:pt-1.5 last:pb-0">
                  <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[hsl(var(--rail-ink))]" />
                  <div><p className="text-[13px] font-semibold leading-5">{label}</p><p className="text-xs leading-5 text-muted-foreground tabular-nums">{detail}</p></div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
