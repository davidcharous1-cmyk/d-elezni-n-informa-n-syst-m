import { Bell, ChartNoAxesColumnIncreasing, CircleAlert, FileText, LayoutDashboard, MapPinned, MessagesSquare, Repeat2, ShieldCheck, TrainFront, TramFront, UsersRound } from "lucide-react";

export const overview = { title: "Přehled", path: "/", icon: LayoutDashboard };

export const coreSections = [
  { title: "Vlaky", path: "/vlaky", icon: TrainFront, description: "Přehled vlaků a základních informací o spojích." },
  { title: "Personál", path: "/personal", icon: UsersRound, description: "Přehled pracovníků a jejich zařazení v provozu." },
  { title: "Oběhy", path: "/obehy", icon: Repeat2, description: "Pracovní oběhy, přiřazení zaměstnanců a úseky služby." },
  { title: "Hlášení", path: "/hlaseni", icon: Bell, description: "Provozní hlášení, upozornění a důležitá oznámení." },
  { title: "Dokumenty", path: "/dokumenty", icon: FileText, description: "Provozní dokumentace, předpisy a další podklady." },
] as const;

export const extendedSections = [
  { title: "Železniční linky", path: "/zeleznicni-linky", icon: MapPinned, description: "Evidence linek, kategorií vlaků, tras a zastávek." },
  { title: "Vozidla", path: "/vozidla", icon: TramFront, description: "Evidence lokomotiv, motorových jednotek a souprav." },
  { title: "Mimořádnosti", path: "/mimoradnosti", icon: CircleAlert, description: "Zpoždění, výluky, poruchy a další provozní události." },
  { title: "Komunikace", path: "/komunikace", icon: MessagesSquare, description: "Interní zprávy, oznámení a důležitá sdělení." },
  { title: "Statistiky", path: "/statistiky", icon: ChartNoAxesColumnIncreasing, description: "Přehledy evidencí, grafy a export dat do CSV." },
  { title: "Administrace", path: "/administrace", icon: ShieldCheck, description: "Demonstrační správa uživatelů, rolí a oprávnění." },
] as const;

export const consistSection = { title: "Mimořádné změny souprav", path: "/zmeny-souprav", icon: TramFront, description: "Řazení vozidel, historie změn a potvrzení dotčených zaměstnanců." } as const;
export const sections = [...coreSections, ...extendedSections];
export type Section = (typeof sections)[number];
export const appName = "ČD – Železniční informační systém";
