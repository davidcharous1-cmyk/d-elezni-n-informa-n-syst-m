import { useState } from "react";
import { selectStyle } from "@/components/AgendaTable";
import AgendaForm from "@/components/AgendaForm";
import { demoLines, demoVehicles, type TrainAssignments } from "@/demo/modules";
import { trains } from "@/demo/registry";

type Props = { assignments: TrainAssignments; lines: typeof demoLines; vehicles: typeof demoVehicles; save: (value: TrainAssignments) => boolean };

export default function TrainAssignmentForm({ assignments, lines, vehicles, save }: Props) {
  const [train, setTrain] = useState(trains[0].id);
  const current = assignments[train];
  return <AgendaForm title="Přiřadit linku a vozidlo" action="Uložit přiřazení" onSave={(data) => {
    const line = String(data.get("line") ?? "");
    const vehicle = String(data.get("vehicle") ?? "");
    if ((line && !lines.some(({ id }) => id === line)) || (vehicle && !vehicles.some(({ id }) => id === vehicle))) return "Vyberte linku a vozidlo ze současné evidence.";
    return save({ ...assignments, [train]: { line, vehicle } }) ? "" : "Přiřazení se nepodařilo uložit do prohlížeče.";
  }}>
    <p className="text-sm text-muted-foreground">Vyberte evidovaný vlak a přiřaďte mu linku nebo vozidlo. Volba „Bez přiřazení“ vazbu odebere.</p>
    <label className="block text-sm font-semibold">Vlak<select className={`${selectStyle} mt-1`} value={train} onChange={(event) => setTrain(event.target.value)}>{trains.map(({ id, name }) => <option key={id} value={id}>{id} · {name}</option>)}</select></label>
    <div key={train} className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm font-semibold">Železniční linka<select className={`${selectStyle} mt-1`} name="line" defaultValue={current?.line ?? ""}><option value="">Bez přiřazení</option>{lines.map(({ id, code, name }) => <option key={id} value={id}>{code} · {name}</option>)}</select></label>
      <label className="block text-sm font-semibold">Vozidlo<select className={`${selectStyle} mt-1`} name="vehicle" defaultValue={current?.vehicle ?? ""}><option value="">Bez přiřazení</option>{vehicles.map(({ id, code, name }) => <option key={id} value={id}>{code} · {name}</option>)}</select></label>
    </div>
  </AgendaForm>;
}
