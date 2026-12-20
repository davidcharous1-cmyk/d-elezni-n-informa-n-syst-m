import { Bell, FileText, LayoutDashboard, Repeat2, TrainFront, UsersRound } from "lucide-react";

export const overview = { title: "Přehled", path: "/", icon: LayoutDashboard };

export const sections = [
  { title: "Vlaky", path: "/vlaky", icon: TrainFront, description: "Přehled vlaků a základních informací o spojích." },
  { title: "Personál", path: "/personal", icon: UsersRound, description: "Přehled pracovníků a jejich zařazení v provozu." },
  { title: "Oběhy", path: "/obehy", icon: Repeat2, description: "Plánování a přehled oběhů železničních vozidel." },
  { title: "Hlášení", path: "/hlaseni", icon: Bell, description: "Provozní hlášení, upozornění a důležitá oznámení." },
  { title: "Dokumenty", path: "/dokumenty", icon: FileText, description: "Provozní dokumentace, předpisy a další podklady." },
];

export type Section = (typeof sections)[number];
export const appName = "ČD – Železniční informační systém";
