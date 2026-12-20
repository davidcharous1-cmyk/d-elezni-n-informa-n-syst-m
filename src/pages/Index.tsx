import { ArrowRight, Info } from "lucide-react";
import { Link } from "react-router-dom";
import TrainSchematic from "@/components/TrainSchematic";
import { Card } from "@/components/ui/card";
import { sections } from "@/sections";

export default function Index() {
  return (
    <>
      <h1 className="mb-4 text-[30px] font-extrabold leading-tight tracking-[-0.04em] text-foreground sm:mb-5 sm:text-[34px]">Přehled</h1>
      <section aria-labelledby="vitani" className="relative isolate overflow-hidden rounded-xl border border-[hsl(var(--rail-line))] bg-[hsl(var(--rail-panel))]">
        <TrainSchematic />
        <div className="relative py-6 pl-5 pr-5 sm:py-7 sm:pl-7 md:w-[65%] xl:pl-8">
          <div className="mb-2.5 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-primary sm:text-[11px]">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-[hsl(var(--rail-ink))]" /> Pracovní prostor
          </div>
          <h2 id="vitani" className="max-w-[590px] text-[23px] font-extrabold leading-[1.15] tracking-[-0.035em] text-primary sm:text-[29px] xl:text-[32px]">Vítejte v železničním informačním systému</h2>
          <p className="mt-3 max-w-[400px] text-sm leading-6 text-muted-foreground">Vyberte agendu z hlavní nabídky nebo z přehledu níže.</p>
        </div>
      </section>

      <section aria-labelledby="agendy" className="mt-7 sm:mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h2 id="agendy" className="text-[22px] font-extrabold leading-tight tracking-[-0.03em] text-foreground">Přehled agend</h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">Rychlý přístup k jednotlivým sekcím systému.</p>
          </div>
          <span className="rounded-md border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground">{sections.length} sekcí</span>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {sections.map(({ title, path, description, icon: Icon }) => (
            <li key={path} className="h-full">
              <Link to={path} aria-label={`Otevřít sekci ${title}`} className="group block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Card className="flex h-full flex-col rounded-xl p-4 shadow-none transition-colors group-hover:border-[hsl(var(--rail-ink))] xl:p-[18px]">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[hsl(var(--rail-line))] bg-[hsl(var(--rail-panel))] text-primary"><Icon aria-hidden="true" className="size-5" strokeWidth={1.8} /></span>
                    <h3 className="text-base font-bold tracking-tight text-foreground">{title}</h3>
                  </div>
                  <p className="mb-3 mt-2.5 flex-1 text-[13px] leading-5 text-muted-foreground">{description}</p>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-primary group-hover:underline">
                    Otevřít sekci <ArrowRight aria-hidden="true" className="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex items-start gap-3 rounded-xl border bg-card px-4 py-3.5 text-sm leading-5 text-muted-foreground">
        <Info aria-hidden="true" className="mt-px size-[18px] shrink-0 text-primary" strokeWidth={1.8} />
        <p><span className="font-bold text-foreground">O této verzi.</span> Úvodní verze obsahuje přehled agend bez provozních dat.</p>
      </div>
    </>
  );
}
