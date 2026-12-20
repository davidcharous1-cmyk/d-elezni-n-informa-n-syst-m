import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, Menu, PanelsTopLeft, TrainFront, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { appName, overview, sections } from "@/sections";

function RailNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Hlavní navigace" className="px-4 pt-7">
      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Hlavní nabídka</p>
      <ul className="space-y-1.5">
        {[overview, ...sections].map(({ title, path, icon: Icon }) => (
          <li key={path}>
            <NavLink
              end
              to={path}
              onClick={onNavigate}
              className={({ isActive }) => `group relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isActive ? "bg-accent text-primary before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primary" : "text-muted-foreground hover:bg-secondary hover:text-primary"}`}
            >
              <Icon aria-hidden="true" className="size-[19px] shrink-0" strokeWidth={1.8} />
              {title}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function RailLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const current = pathname === "/" ? overview.title : sections.find(({ path }) => path === pathname.replace(/\/$/, ""))?.title ?? "Stránka nenalezena";

  useEffect(() => {
    document.title = `${current} | ${appName}`;
  }, [current]);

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
      <header className="sticky top-0 z-30 flex min-h-[68px] items-center gap-3 border-b border-white/15 bg-primary px-4 text-primary-foreground sm:px-6 lg:gap-0">
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger asChild>
            <Button variant="ghost" size="icon" className="size-10 shrink-0 rounded-lg border border-white/25 text-white hover:bg-white/15 hover:text-white focus-visible:ring-white lg:hidden" aria-label="Otevřít hlavní nabídku">
              <Menu aria-hidden="true" className="size-5" />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/55" />
            <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[min(88vw,310px)] overflow-y-auto border-r bg-card text-card-foreground" aria-describedby={undefined}>
              <div className="flex min-h-[68px] items-center justify-between gap-3 border-b px-4">
                <Dialog.Title className="text-base font-bold text-primary">Navigace systému</Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" className="size-10 rounded-lg text-primary hover:bg-accent hover:text-primary" aria-label="Zavřít hlavní nabídku"><X aria-hidden="true" className="size-5" /></Button>
                </Dialog.Close>
              </div>
              <RailNavigation onNavigate={() => setMenuOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Link to="/" aria-label="ČD – přejít na přehled" className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:gap-3">
          <span className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg border border-white/35 bg-white/10 sm:size-10"><TrainFront aria-hidden="true" className="size-[22px]" strokeWidth={1.8} /></span>
            <span className="hidden text-[23px] font-extrabold leading-none tracking-[-0.055em] sm:inline">ČD</span>
          </span>
          <span aria-hidden="true" className="mx-0.5 h-7 w-px shrink-0 bg-white/30 sm:mx-1.5" />
          <span className="text-[10px] font-bold uppercase leading-tight tracking-[0.09em] min-[380px]:text-[11px] sm:text-[13px] sm:tracking-[0.14em]">Železniční informační systém</span>
        </Link>
        <span className="ml-auto hidden shrink-0 items-center gap-2 rounded-md border border-white/25 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white md:flex">
          <PanelsTopLeft aria-hidden="true" className="size-3.5" /> Pracovní prostor
        </span>
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-[68px] hidden h-[calc(100dvh-68px)] w-[232px] shrink-0 flex-col justify-between overflow-y-auto border-r bg-card lg:flex">
          <RailNavigation />
          <div className="mx-4 mb-5 mt-8 flex items-center gap-3 border-t px-2 pt-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-secondary text-primary"><TrainFront aria-hidden="true" className="size-[18px]" strokeWidth={1.8} /></span>
            <div className="text-xs leading-5"><p className="font-bold text-foreground">ČD · Informační systém</p><p className="text-muted-foreground">Úvodní verze</p></div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main id="obsah" tabIndex={-1} className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-8 pt-5 focus:outline-none sm:px-8 sm:pt-6 xl:px-10">
            <nav aria-label="Drobečková navigace" className="mb-5 flex items-center gap-2 text-xs font-medium text-muted-foreground sm:mb-6">
              {pathname === "/" ? <span>Systém</span> : <Link to="/" className="rounded-sm hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Systém</Link>}
              <ChevronRight aria-hidden="true" className="size-3.5" />
              <span aria-current="page" className="font-bold text-primary">{current}</span>
            </nav>
            <Outlet />
          </main>
          <footer className="border-t bg-card px-4 sm:px-8 xl:px-10">
            <div className="mx-auto flex min-h-[49px] max-w-[1320px] items-center justify-between gap-4 py-2 text-[11px] font-medium text-muted-foreground sm:text-xs">
              <span>{appName}</span><span className="shrink-0">Úvodní verze</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
