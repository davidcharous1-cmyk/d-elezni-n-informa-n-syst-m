import { Link } from "react-router-dom";
import { Status } from "@/components/AgendaTable";
import RegistryEditor, { optionsOf } from "@/components/RegistryEditor";
import { demoAssignments, demoLines, demoVehicles, trainCategories, vehicleStates, vehicleTypes } from "@/demo/modules";
import { useDemoStorage } from "@/demo/storage";

const keys = (row: object) => Object.values(row).join(" ");

export function Relation({ path, children }: { path: string; children: string }) {
  return <Link to={path} className="rounded-sm font-semibold text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{children}</Link>;
}

export function LinesAgenda() {
  const [rows, saveRows] = useDemoStorage("lines", demoLines);
  const [assignments] = useDemoStorage("train-assignments", demoAssignments);
  function assigned(line: string) { return Object.keys(assignments).filter((id) => assignments[id].line === line).join(", "); }

  return <RegistryEditor title="Evidence železničních linek" addLabel="Přidat linku" rows={rows} saveRows={saveRows} search={(row) => `${keys(row)} ${assigned(row.id)}`}
    validate={(row, others) => others.some((item) => item.code.toUpperCase() === row.code.toUpperCase()) ? "Linka s tímto označením již existuje." : ""}
    filters={[{ label: "Kategorie vlaku", options: trainCategories, value: (row) => row.category }]}
    fields={[
      { key: "code", label: "Označení linky", max: 24 }, { key: "name", label: "Název linky" },
      { key: "category", label: "Kategorie vlaku", kind: "select", options: optionsOf(trainCategories) },
      { key: "route", label: "Trasa (výchozí a cílová stanice)" },
      { key: "stops", label: "Zastávky v pořadí jízdy", kind: "long" },
    ]}
    columns={[
      { label: "Linka", render: (row) => <><strong className="text-primary">{row.code}</strong><p>{row.name}</p></> },
      { label: "Kategorie vlaku", render: (row) => <Status>{row.category}</Status> },
      { label: "Trasa", render: (row) => row.route },
      { label: "Zastávky", render: (row) => <p className="min-w-[150px] whitespace-pre-wrap [overflow-wrap:anywhere]">{row.stops}</p> },
      { label: "Přiřazené vlaky", render: (row) => assigned(row.id) ? <Relation path="/vlaky">{assigned(row.id)}</Relation> : "—" },
    ]} />;
}

export function VehiclesAgenda() {
  const [rows, saveRows] = useDemoStorage("vehicles", demoVehicles);
  const [assignments] = useDemoStorage("train-assignments", demoAssignments);
  function assigned(vehicle: string) { return Object.keys(assignments).filter((id) => assignments[id].vehicle === vehicle).join(", "); }

  return <RegistryEditor title="Evidence vozidel" addLabel="Přidat vozidlo" rows={rows} saveRows={saveRows} search={(row) => `${keys(row)} ${assigned(row.id)}`}
    validate={(row, others) => others.some((item) => item.code.toUpperCase() === row.code.toUpperCase()) ? "Vozidlo s tímto evidenčním číslem již existuje." : ""}
    filters={[{ label: "Typ vozidla", options: vehicleTypes, value: (row) => row.type }, { label: "Stav", options: vehicleStates, value: (row) => row.status }]}
    fields={[
      { key: "code", label: "Evidenční číslo", max: 32 }, { key: "name", label: "Název vozidla" },
      { key: "type", label: "Typ vozidla", kind: "select", options: optionsOf(vehicleTypes) },
      { key: "depot", label: "Domovské depo" },
      { key: "status", label: "Stav", kind: "select", options: optionsOf(vehicleStates), initial: "Připraveno" },
    ]}
    columns={[
      { label: "Evidenční číslo", render: (row) => <strong className="text-primary">{row.code}</strong> },
      { label: "Název", render: (row) => row.name }, { label: "Typ", render: (row) => row.type },
      { label: "Domovské depo", render: (row) => row.depot }, { label: "Stav", render: (row) => <Status>{row.status}</Status> },
      { label: "Přiřazené vlaky", render: (row) => assigned(row.id) ? <Relation path="/vlaky">{assigned(row.id)}</Relation> : "—" },
    ]} />;
}
