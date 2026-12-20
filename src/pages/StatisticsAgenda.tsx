import { useState } from "react";
import { Download, Search } from "lucide-react";
import { selectStyle } from "@/components/AgendaTable";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { demoAccounts, demoAssignments, demoIncidents, demoLines, demoMessages, demoRoles, demoVehicles, incidentTypes, vehicleTypes } from "@/demo/modules";
import { trains } from "@/demo/registry";
import { readDemo } from "@/demo/storage";

const datasets = ["Souhrn agend", "Vlaky a přiřazení", "Vozidla podle typu", "Mimořádnosti podle typu"];
type Metric = { label: string; count: number };
const normalize = (value: string) => value.toLocaleLowerCase("cs-CZ").normalize("NFD").replace(/\p{M}/gu, "");

function Chart({ title, metrics, max }: { title: string; metrics: Metric[]; max: number }) {
  return <Card className="min-w-0 rounded-xl p-4 shadow-none sm:p-5">
    <h3 className="mb-4 text-base font-extrabold text-primary">{title}</h3>
    {metrics.length ? <ul className="space-y-3" aria-label={title}>{metrics.map(({ label, count }) => <li key={label}>
      <div className="mb-1.5 flex justify-between gap-2 text-xs font-semibold"><span>{label}</span><span className="tabular-nums">{count}</span></div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-accent"><div className="h-full rounded-full bg-[hsl(var(--rail-nav-active))]" style={{ width: `${(count / max) * 100}%` }} /></div>
    </li>)}</ul> : <p className="text-sm text-muted-foreground">Hledání neodpovídá žádný ukazatel.</p>}
  </Card>;
}

export default function StatisticsAgenda() {
  const [dataset, setDataset] = useState(datasets[0]);
  const [query, setQuery] = useState("");
  const lines = readDemo("lines", demoLines);
  const vehicles = readDemo("vehicles", demoVehicles);
  const incidents = readDemo("incidents", demoIncidents);
  const messages = readDemo("communications", demoMessages);
  const accounts = readDemo("accounts", demoAccounts);
  const roles = readDemo("roles", demoRoles);
  const assignments = readDemo("train-assignments", demoAssignments);
  const trainMetrics = [
    { label: "Vlaky celkem", count: trains.length },
    { label: "Vlaky s přiřazenou linkou", count: trains.filter(({ id }) => assignments[id]?.line).length },
    { label: "Vlaky s přiřazeným vozidlem", count: trains.filter(({ id }) => assignments[id]?.vehicle).length },
    { label: "Vlaky s linkou i vozidlem", count: trains.filter(({ id }) => assignments[id]?.line && assignments[id]?.vehicle).length },
  ];
  const groups: Record<string, Metric[]> = {
    "Souhrn agend": [{ label: "Vlaky", count: trains.length }, { label: "Železniční linky", count: lines.length }, { label: "Vozidla", count: vehicles.length }, { label: "Mimořádnosti", count: incidents.length }, { label: "Interní sdělení", count: messages.length }, { label: "Uživatelé", count: accounts.length }, { label: "Role", count: roles.length }],
    "Vlaky a přiřazení": trainMetrics,
    "Vozidla podle typu": vehicleTypes.map((type) => ({ label: type, count: vehicles.filter((row) => row.type === type).length })),
    "Mimořádnosti podle typu": incidentTypes.map((type) => ({ label: type, count: incidents.filter((row) => row.type === type).length })),
  };
  const metrics = groups[dataset];
  const visible = metrics.filter(({ label }) => normalize(label).includes(normalize(query.trim())));

  function exportCsv() {
    const content = ["Demonstrační statistiky;Počet", ...visible.map(({ label, count }) => `${label};${count}`)].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cd-demonstracni-statistiky.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <>
    <Card className="rounded-xl p-4 shadow-none sm:p-5">
      <h2 className="mb-1 text-lg font-extrabold">Výběr statistiky</h2>
      <p className="mb-4 text-sm text-muted-foreground">Počty vycházejí z aktuálních demonstračních evidencí v tomto prohlížeči.</p>
      <form onSubmit={(event) => { event.preventDefault(); if (visible.length) exportCsv(); }} className="flex flex-wrap items-end gap-3">
        <label className="min-w-[min(100%,195px)] flex-1 text-xs font-semibold text-muted-foreground">Přehled<select className={`${selectStyle} mt-1`} value={dataset} onChange={(event) => setDataset(event.target.value)}>{datasets.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="min-w-[min(100%,200px)] flex-1 text-xs font-semibold text-muted-foreground">Vyhledat ukazatel<span className="relative mt-1 block"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4" /><Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-lg pl-9 text-foreground" placeholder="Zadejte část názvu" /></span></label>
        <Button type="submit" className="gap-2 rounded-lg" disabled={!visible.length}><Download aria-hidden="true" className="size-4" />Exportovat CSV</Button>
      </form>
    </Card>
    <div className="grid gap-4 md:grid-cols-2">
      <Chart title={dataset} metrics={visible} max={Math.max(1, ...metrics.map(({ count }) => count))} />
      <Chart title="Přiřazení napříč všemi vlaky" metrics={trainMetrics.slice(1)} max={trains.length} />
    </div>
    <Card className="overflow-hidden rounded-xl shadow-none">
      <h2 id="stat-table" className="p-4 text-lg font-extrabold sm:px-5">Podrobný přehled ukazatelů</h2>
      <Table aria-labelledby="stat-table"><TableHeader className="bg-secondary"><TableRow><TableHead scope="col" className="font-bold text-primary">Ukazatel</TableHead><TableHead scope="col" className="text-right font-bold text-primary">Počet</TableHead></TableRow></TableHeader>
        <TableBody>{visible.map(({ label, count }) => <TableRow key={label}><TableCell>{label}</TableCell><TableCell className="text-right font-semibold tabular-nums">{count}</TableCell></TableRow>)}{!visible.length && <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">Nebyl nalezen žádný ukazatel.</TableCell></TableRow>}</TableBody>
      </Table>
    </Card>
  </>;
}
