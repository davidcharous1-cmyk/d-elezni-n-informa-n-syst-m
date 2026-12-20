export const trainCategories = ["Expres", "Rychlík", "Osobní vlak"];
export const vehicleTypes = ["Lokomotiva", "Motorová jednotka", "Souprava"];
export const vehicleStates = ["V provozu", "Připraveno", "V údržbě"];
export const incidentTypes = ["Zpoždění", "Výluka", "Porucha", "Jiná událost"];
export const incidentStates = ["Otevřeno", "V řešení", "Uzavřeno"];
export const messageTypes = ["Zpráva", "Oznámení", "Důležité sdělení"];
export const accountStates = ["Aktivní", "Pozastavený"];
export const permissions = ["Číst evidenci", "Upravovat provozní evidenci", "Publikovat sdělení", "Exportovat statistiky", "Spravovat uživatele a role"];

export const demoLines = [
  { id: "line-1", code: "L1", name: "Severní linka", category: "Expres", route: "Modelová stanice A → Modelová stanice D", stops: "Modelová stanice A → Modelová stanice B → Modelová stanice D" },
  { id: "line-2", code: "L2", name: "Údolní linka", category: "Rychlík", route: "Modelová stanice B → Modelová stanice E", stops: "Modelová stanice B → Modelová stanice C → Modelová stanice E" },
  { id: "line-3", code: "L3", name: "Regionální linka", category: "Osobní vlak", route: "Modelová stanice C → Modelová stanice A", stops: "Modelová stanice C → Modelová stanice B → Modelová stanice A" },
];

export const demoVehicles = [
  { id: "vehicle-1", code: "DEMO-L01", name: "Elektrická lokomotiva A", type: "Lokomotiva", depot: "Modelové depo A", status: "V provozu" },
  { id: "vehicle-2", code: "DEMO-M01", name: "Motorová jednotka B", type: "Motorová jednotka", depot: "Modelové depo B", status: "Připraveno" },
  { id: "vehicle-3", code: "DEMO-S01", name: "Souprava C", type: "Souprava", depot: "Modelové depo A", status: "V údržbě" },
];

export const demoIncidents = [
  { id: "incident-1", title: "Zpoždění severního spoje", type: "Zpoždění", date: "2026-01-15", train: "EX 901", location: "Modelová stanice B", status: "V řešení", description: "Modelové zpoždění o 12 minut po čekání na přípoj." },
  { id: "incident-2", title: "Plánované omezení na úseku C–E", type: "Výluka", date: "2026-01-15", train: "R 724", location: "Zkušební úsek C–E", status: "Otevřeno", description: "Ukázková kontrola koleje v odpoledních hodinách." },
];

export const demoRoles = [
  { id: "role-1", name: "Dispečer", permissions: "Číst evidenci|Upravovat provozní evidenci|Publikovat sdělení" },
  { id: "role-2", name: "Správce", permissions: permissions.join("|") },
  { id: "role-3", name: "Nahlížející", permissions: "Číst evidenci" },
];

export const demoAccounts = [
  { id: "account-1", name: "Jan Novák", username: "demo.novak", role: "role-1", status: "Aktivní" },
  { id: "account-2", name: "Klára Malá", username: "demo.mala", role: "role-2", status: "Aktivní" },
];

export const demoMessages = [
  { id: "message-1", subject: "Kontrola úseku před odpolední směnou", type: "Důležité sdělení", date: "2026-01-15", recipient: "role-1", incident: "incident-2", body: "Informujte modelovou směnu o plánované kontrole úseku C–E." },
  { id: "message-2", subject: "Předávka modelového pracoviště", type: "Oznámení", date: "2026-01-15", recipient: "all", incident: "", body: "Podklady k předání směny jsou v sekci Dokumenty." },
];

export type TrainAssignments = Record<string, { line: string; vehicle: string }>;
export const demoAssignments: TrainAssignments = {
  "EX 901": { line: "line-1", vehicle: "vehicle-1" },
  "OS 3102": { line: "line-3", vehicle: "vehicle-2" },
  "R 724": { line: "line-2", vehicle: "" },
};

const shortDate = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "medium" });
const formDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit" });
export const displayDate = (value: string) => shortDate.format(new Date(`${value}T12:00:00Z`));
export const pragueToday = () => formDate.format(new Date());
