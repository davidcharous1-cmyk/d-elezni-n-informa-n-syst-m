import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, Menu, TrainFront, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import RailHeaderDetails from "@/components/RailHeaderDetails";
import { Button } from "@/components/ui/button";
import { appName, consistSection, coreSections, extendedSections, overview } from "@/sections";

const navGroups = [
  { label: "Hlavní nabídka", items: [overview, ...coreSections] },
  { label: "Rozšířené moduly", items: [consistSection, ...extendedSections] },
];

function RailNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Hlavní navigace" className="space-y-4 px-3.5 pb-4 pt-5">
      {navGroups.map(({ label, items }) => <div key={label}>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200/90">{label}</p>
        <ul className="space-y-0.5">
          {items.map(({ title, path, icon: Icon }) => (
            <li key={path}>
              <NavLink end to={path} onClick={onNavigate}
                className={({ isActive }) => `relative flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 lg:min-h-10 ${isActive ? "border-sky-300/40 bg-[hsl(var(--rail-nav-active))] text-white before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-r-full before:bg-sky-300" : "border-transparent text-sky-100 hover:bg-white/10 hover:text-white"}`}>
                {({ isActive }) => <>
                  <Icon aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.8} />
                  {title}
                  {isActive && <ChevronRight aria-hidden="true" className="ml-auto size-4 text-sky-100" />}
                </>}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>)}
    </nav>
  );
}

export default function RailLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const current = pathname === '/muj-ucet' ? 'Můj účet' : pathname === '/zamestnanecke-ucty' ? 'Zaměstnanecké účty' : navGroups.flatMap(({ items }) => [...items]).find(({ path }) => path === (pathname.replace(/\/$/, "") || "/"))?.title ?? "Stránka nenalezena";

  useEffect(() => {
    document.title = `${current} | ${appName}`;
  }, [current]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#obsah" className="sr-only z-[60] rounded-md bg-white p-3 font-semibold text-primary focus:not-sr-only focus:absolute focus:left-3 focus:top-3">Přejít na hlavní obsah</a>
      <header className="sticky top-0 z-30 flex min-h-[72px] flex-wrap items-center gap-x-3 gap-y-2 border-b border-white/15 bg-[hsl(var(--rail-header))] px-4 py-2.5 text-white sm:flex-nowrap sm:px-6 lg:gap-x-0">
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger asChild>
            <Button variant="ghost" size="icon" className="size-10 shrink-0 rounded-lg border border-white/25 text-white hover:bg-white/15 hover:text-white focus-visible:ring-white lg:hidden" aria-label="Otevřít hlavní nabídku">
              <Menu aria-hidden="true" className="size-5" />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/55" />
            <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[min(88vw,310px)] overflow-y-auto border-r border-white/15 bg-[hsl(var(--rail-nav))] text-white" aria-describedby={undefined}>
              <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-white/15 px-4">
                <Dialog.Title className="text-base font-bold">Navigace systému</Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" className="size-10 rounded-lg text-white hover:bg-white/15 hover:text-white focus-visible:ring-white" aria-label="Zavřít hlavní nabídku"><X aria-hidden="true" className="size-5" /></Button>
                </Dialog.Close>
              </div>
              <RailNavigation onNavigate={() => setMenuOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Link to="/" aria-label="ČD – železniční informační systém, přejít na přehled" className="flex min-w-0 flex-1 items-center gap-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:flex-initial sm:gap-2.5 xl:gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-sky-200/30 bg-white/10 sm:size-10"><TrainFront aria-hidden="true" className="size-[22px]" strokeWidth={1.8} /></span>
          <span className="text-[21px] font-extrabold leading-none tracking-[-0.055em] sm:text-[23px]">ČD</span>
          <span aria-hidden="true" className="mx-0.5 h-7 w-px shrink-0 bg-white/25 sm:mx-1.5" />
          <span className="text-[10px] font-bold uppercase leading-snug tracking-[0.08em] sm:text-[12px] xl:tracking-[0.13em]">Železniční informační systém</span>
        </Link>
        <RailHeaderDetails />
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-[72px] hidden h-[calc(100dvh-72px)] w-[232px] shrink-0 flex-col justify-between overflow-y-auto border-r border-white/10 bg-[hsl(var(--rail-nav))] text-white lg:flex">
          <RailNavigation />
          <div className="mx-4 mb-5 mt-8 flex items-center gap-3 border-t border-white/15 px-1 pt-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-sky-200/25 bg-white/10 text-sky-100"><TrainFront aria-hidden="true" className="size-4" strokeWidth={1.8} /></span>
            <div className="text-xs leading-5"><p className="font-semibold text-white">Demonstrační režim</p><p className="text-[11px] text-sky-200">Bez živých provozních dat</p></div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main id="obsah" tabIndex={-1} className="mx-auto w-full max-w-[1400px] flex-1 scroll-mt-32 px-4 pb-8 pt-5 focus:outline-none sm:scroll-mt-20 sm:px-8 sm:pt-6 xl:px-10">
            <nav aria-label="Drobečková navigace" className="mb-5 flex items-center gap-2 text-xs font-medium text-muted-foreground sm:mb-6">
              {pathname === "/" ? <span>Systém</span> : <Link to="/" className="rounded-sm hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Systém</Link>}
              <ChevronRight aria-hidden="true" className="size-3.5" />
              <span aria-current="page" className="font-bold text-primary">{current}</span>
            </nav>
            <Outlet />
          </main>
          <footer className="border-t bg-card px-4 sm:px-8 xl:px-10">
            <div className="mx-auto flex min-h-[49px] max-w-[1320px] items-center justify-between gap-4 py-2 text-[11px] font-medium text-muted-foreground sm:text-xs">
              <span>{appName}</span><span className="shrink-0">Demonstrační režim</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
