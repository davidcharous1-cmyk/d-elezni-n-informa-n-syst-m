export const trains = [
  { id: "EX 901", name: "Severní spoj", category: "Expres", origin: "Modelová stanice A", destination: "Modelová stanice D", route: "A → B → D", carrier: "Ukázkový dopravce", status: "Na trase" },
  { id: "R 724", name: "Údolní spoj", category: "Rychlík", origin: "Modelová stanice B", destination: "Modelová stanice E", route: "B → C → E", carrier: "Ukázkový dopravce", status: "Připraven k odjezdu" },
  { id: "OS 3102", name: "Místní spoj", category: "Osobní vlak", origin: "Modelová stanice C", destination: "Modelová stanice A", route: "C → B → A", carrier: "Modelová regionální železnice", status: "Jízda ukončena" },
  { id: "R 726", name: "Odpolední spoj", category: "Rychlík", origin: "Modelová stanice D", destination: "Modelová stanice B", route: "D → C → B", carrier: "Ukázkový dopravce", status: "Připraven k odjezdu" },
];

export const staff = [
  { id: "DEMO-001", name: "Jan Novák", role: "Provozní dispečer", assignment: "Modelové dispečerské pracoviště", status: "Ve službě" },
  { id: "DEMO-002", name: "Petra Horáková", role: "Strojvedoucí", assignment: "Modelové depo A", status: "Ve službě" },
  { id: "DEMO-003", name: "Pavel Dvořák", role: "Strojvedoucí", assignment: "Modelové depo B", status: "Připraven ke službě" },
  { id: "DEMO-004", name: "Lucie Veselá", role: "Vlakvedoucí", assignment: "Regionální vlakový doprovod", status: "Mimo službu" },
];

export const duties = [
  { id: "OB-01", train: "EX 901", employee: "DEMO-002", start: "06:00", end: "13:30", legs: ["06:00–06:30 · Převzetí soupravy ve stanici A", "06:30–09:15 · Jízda A → B", "09:30–13:30 · Jízda B → D a předání soupravy"] },
  { id: "OB-02", train: "R 724", employee: "DEMO-003", start: "13:00", end: "19:45", legs: ["13:00–13:25 · Příprava soupravy ve stanici B", "13:25–16:05 · Jízda B → C", "16:20–19:45 · Jízda C → E a ukončení služby"] },
  { id: "OB-03", train: "R 726", employee: "", start: "15:00", end: "21:00", legs: ["15:00–15:30 · Převzetí soupravy ve stanici D", "15:30–18:00 · Jízda D → C", "18:15–21:00 · Jízda C → B a předání soupravy"] },
];
