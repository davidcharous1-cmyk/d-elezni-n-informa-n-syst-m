import { useState } from "react";
import AgendaTable, { selectStyle, Status } from "@/components/AgendaTable";
import TrainAssignmentForm from "@/components/TrainAssignmentForm";
import { demoAssignments, demoLines, demoVehicles, trainCategories } from "@/demo/modules";
import { duties, staff, trains } from "@/demo/registry";
import type { DutyChanges } from "@/demo/records";
import { useDemoStorage } from "@/demo/storage";
import { Relation } from "./RailAssetsAgendas";

export function TrainsAgenda() {
  const [assignments, save] = useDemoStorage("train-assignments", demoAssignments);
  const [lines] = useDemoStorage("lines", demoLines);
  const [vehicles] = useDemoStorage("vehicles", demoVehicles);
  const lineOf = (id: string) => lines.find((line) => line.id === assignments[id]?.line);
  const vehicleOf = (id: string) => vehicles.find((vehicle) => vehicle.id === assignments[id]?.vehicle);

  return <>
    <TrainAssignmentForm assignments={assignments} lines={lines} vehicles={vehicles} save={save} />
    <AgendaTable title="Evidence vlakových spojů" rows={trains} empty="Nejsou evidovány žádné spoje." search={(row) => [...Object.values(row), lineOf(row.id)?.code, lineOf(row.id)?.name, vehicleOf(row.id)?.code, vehicleOf(row.id)?.name].join(" ")}
      filters={[
        { label: "Kategorie", options: trainCategories, value: (row) => row.category },
        { label: "Stav", options: ["Na trase", "Připraven k odjezdu", "Jízda ukončena"], value: (row) => row.status },
        { label: "Linka", options: lines.map(({ code }) => code), value: (row) => lineOf(row.id)?.code ?? "" },
      ]}
      columns={[
        { label: "Číslo vlaku", render: (row) => <strong className="whitespace-nowrap text-primary">{row.id}</strong> },
        { label: "Název", render: (row) => row.name },
        { label: "Kategorie", render: (row) => row.category },
        { label: "Výchozí stanice", render: (row) => row.origin },
        { label: "Cílová stanice", render: (row) => row.destination },
        { label: "Trasa", render: (row) => <span className="whitespace-nowrap">{row.route}</span> },
        { label: "Dopravce", render: (row) => row.carrier },
        { label: "Stav", render: (row) => <Status>{row.status}</Status> },
        { label: "Linka / vozidlo", render: (row) => {
          const line = lineOf(row.id);
          const vehicle = vehicleOf(row.id);
          return <div className="min-w-[105px]"><div>{line ? <Relation path="/zeleznicni-linky">{line.code}</Relation> : "Bez linky"}</div><div>{vehicle ? <Relation path="/vozidla">{vehicle.code}</Relation> : "Bez vozidla"}</div></div>;
        } },
      ]} />
  </>;
}

export function StaffAgenda() {
  return <AgendaTable title="Evidence zaměstnanců" rows={staff} empty="Nejsou evidováni žádní zaměstnanci." search={(row) => Object.values(row).join(" ")}
    filters={[
      { label: "Pracovní pozice", options: ["Provozní dispečer", "Strojvedoucí", "Vlakvedoucí"], value: (row) => row.role },
      { label: "Stav", options: ["Ve službě", "Připraven ke službě", "Mimo službu"], value: (row) => row.status },
    ]}
    columns={[
      { label: "Jméno a příjmení", render: (row) => <strong className="text-primary">{row.name}</strong> },
      { label: "Pracovní pozice", render: (row) => row.role },
      { label: "Osobní číslo (demo)", render: (row) => row.id },
      { label: "Pracovní zařazení", render: (row) => row.assignment },
      { label: "Stav zaměstnance", render: (row) => <Status>{row.status}</Status> },
    ]} />;
}

export function DutiesAgenda() {
  const [changes, save] = useDemoStorage<DutyChanges>("duties", {});
  const [feedback, setFeedback] = useState("");
  const rows = duties.map((duty) => ({ ...duty, employee: changes[duty.id]?.employee ?? duty.employee }));

  return <>
    {feedback && <p role="status" className="rounded-lg border bg-accent px-4 py-3 text-sm text-primary">{feedback}</p>}
    <AgendaTable title="Pracovní oběhy a přiřazení" rows={rows} empty="Nejsou evidovány žádné oběhy." search={(row) => [row.id, row.train, row.employee, staff.find(({ id }) => id === row.employee)?.name, row.start, row.end, ...row.legs].join(" ")}
      filters={[
        { label: "Přiřazení", options: ["Přiřazeno", "Nepřiřazeno"], value: (row) => row.employee ? "Přiřazeno" : "Nepřiřazeno" },
        { label: "Vlak", options: duties.map(({ train }) => train), value: (row) => row.train },
      ]}
      columns={[
        { label: "Oběh", render: (row) => <strong className="whitespace-nowrap text-primary">{row.id}</strong> },
        { label: "Vlak", render: (row) => <span className="whitespace-nowrap">{row.train}</span> },
        { label: "Přiřazený zaměstnanec", render: (row) => <select value={row.employee} aria-label={`Zaměstnanec pro oběh ${row.id}`} className={`${selectStyle} min-w-[165px]`} onChange={(event) => {
          const employee = event.target.value;
          setFeedback(save({ ...changes, [row.id]: { employee, updatedAt: new Date().toISOString() } }) ? `Přiřazení oběhu ${row.id} bylo uloženo.` : "Přiřazení se nepodařilo uložit do prohlížeče.");
        }}><option value="">Nepřiřazeno</option>{staff.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select> },
        { label: "Začátek služby", render: (row) => <span className="tabular-nums">{row.start}</span> },
        { label: "Konec služby", render: (row) => <span className="tabular-nums">{row.end}</span> },
        { label: "Úseky služby", render: (row) => <ul className="min-w-[190px] list-disc space-y-1 pl-4">{row.legs.map((leg) => <li key={leg}>{leg}</li>)}</ul> },
      ]} />
  </>;
}
