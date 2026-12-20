export const reportCategories = ["Provoz", "Technika", "Personál", "Bezpečnost"] as const;
export const reportStatuses = ["Nové", "V řešení", "Vyřízeno"] as const;
export const documentCategories = ["Předpisy", "Provozní podklady", "Šablony", "Ostatní"] as const;

export type DemoReport = { id: string; createdAt: string; category: string; text: string; status: string };
export type DemoDocument = { id: string; createdAt: string; category: string; title: string; filename: string } & ({ content: string } | { sampleText: string });

export const sampleReports: DemoReport[] = [
  { id: "HL-02", createdAt: "2026-01-15T05:20:00Z", category: "Provoz", text: "Potvrzeno vypravení prvních spojů z modelové stanice A.", status: "Vyřízeno" },
  { id: "HL-01", createdAt: "2026-01-15T05:00:00Z", category: "Technika", text: "Zapsána plánovaná kontrola koleje ve zkušebním úseku A.", status: "V řešení" },
];

export const sampleDocuments: DemoDocument[] = [
  { id: "DOC-02", createdAt: "2026-01-15T04:45:00Z", category: "Provozní podklady", title: "Předání směny – ukázka", filename: "predani-smeny-ukazka.txt", sampleText: "DEMONSTRAČNÍ DOKUMENT\nPředání směny – modelové pracoviště.\nStav provozu: bez mimořádností.\nÚkol pro další směnu: ověřit plánovanou kontrolu ve zkušebním úseku A." },
  { id: "DOC-01", createdAt: "2026-01-14T13:00:00Z", category: "Šablony", title: "Šablona provozního hlášení", filename: "sablona-hlaseni.txt", sampleText: "DEMONSTRAČNÍ ŠABLONA\nDatum a čas:\nKategorie:\nPopis události:\nNavržená opatření:" },
];

export type DutyChanges = Record<string, { employee: string; updatedAt: string }>;
