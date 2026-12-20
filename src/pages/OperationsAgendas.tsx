import { Status } from "@/components/AgendaTable";
import RegistryEditor, { optionsOf } from "@/components/RegistryEditor";
import { demoIncidents, demoMessages, demoRoles, displayDate, incidentStates, incidentTypes, messageTypes, pragueToday } from "@/demo/modules";
import { trains } from "@/demo/registry";
import { useDemoStorage } from "@/demo/storage";
import { Relation } from "./RailAssetsAgendas";

function dateCell(date: string) { return <time dateTime={date} className="whitespace-nowrap tabular-nums">{displayDate(date)}</time>; }

export function IncidentsAgenda() {
  const [rows, saveRows] = useDemoStorage("incidents", demoIncidents);
  const [messages] = useDemoStorage("communications", demoMessages);

  return <RegistryEditor title="Evidence provozních mimořádností" addLabel="Přidat mimořádnost" rows={rows} saveRows={saveRows}
    search={(row) => [...Object.values(row), displayDate(row.date), trains.find((train) => train.id === row.train)?.name].join(" ")}
    filters={[{ label: "Typ události", options: incidentTypes, value: (row) => row.type }, { label: "Stav", options: incidentStates, value: (row) => row.status }]}
    fields={[
      { key: "title", label: "Název události" }, { key: "type", label: "Typ události", kind: "select", options: optionsOf(incidentTypes) },
      { key: "date", label: "Datum události", kind: "date", initial: pragueToday() },
      { key: "train", label: "Dotčený vlak", kind: "select", optional: true, options: trains.map((train) => ({ value: train.id, label: `${train.id} · ${train.name}` })) },
      { key: "location", label: "Místo nebo úsek" }, { key: "status", label: "Stav", kind: "select", options: optionsOf(incidentStates), initial: "Otevřeno" },
      { key: "description", label: "Popis události", kind: "long" },
    ]}
    columns={[
      { label: "Událost", render: (row) => <div className="min-w-[150px] [overflow-wrap:anywhere]"><strong className="text-primary">{row.title}</strong><p className="whitespace-pre-wrap text-muted-foreground">{row.description}</p></div> },
      { label: "Typ", render: (row) => row.type }, { label: "Datum", render: (row) => dateCell(row.date) },
      { label: "Vlak", render: (row) => row.train ? <Relation path="/vlaky">{row.train}</Relation> : "—" },
      { label: "Místo", render: (row) => row.location }, { label: "Stav", render: (row) => <Status>{row.status}</Status> },
      { label: "Sdělení", render: (row) => { const count = messages.filter(({ incident }) => incident === row.id).length; return count ? <Relation path="/komunikace">{String(count)}</Relation> : "—"; } },
    ]} />;
}

export function CommunicationsAgenda() {
  const [rows, saveRows] = useDemoStorage("communications", demoMessages);
  const [incidents] = useDemoStorage("incidents", demoIncidents);
  const [roles] = useDemoStorage("roles", demoRoles);
  const recipients = [{ value: "all", label: "Všichni" }, ...roles.map(({ id, name }) => ({ value: id, label: name }))];
  const recipient = (id: string) => recipients.find((option) => option.value === id)?.label ?? "—";
  const incident = (id: string) => incidents.find((item) => item.id === id)?.title;

  return <RegistryEditor title="Interní zprávy a oznámení" addLabel="Přidat sdělení" rows={rows} saveRows={saveRows}
    search={(row) => [...Object.values(row), displayDate(row.date), recipient(row.recipient), incident(row.incident)].join(" ")}
    filters={[{ label: "Druh sdělení", options: messageTypes, value: (row) => row.type }, { label: "Adresát", options: recipients.map(({ label }) => label), value: (row) => recipient(row.recipient) }]}
    fields={[
      { key: "subject", label: "Předmět" }, { key: "type", label: "Druh sdělení", kind: "select", options: optionsOf(messageTypes) },
      { key: "date", label: "Datum sdělení", kind: "date", initial: pragueToday() },
      { key: "recipient", label: "Adresát", kind: "select", options: recipients, initial: "all" },
      { key: "incident", label: "Související mimořádnost", kind: "select", optional: true, options: incidents.map(({ id, title }) => ({ value: id, label: title })) },
      { key: "body", label: "Text sdělení", kind: "long" },
    ]}
    columns={[
      { label: "Sdělení", render: (row) => <div className="min-w-[150px] [overflow-wrap:anywhere]"><strong className="text-primary">{row.subject}</strong><p className="whitespace-pre-wrap text-muted-foreground">{row.body}</p></div> },
      { label: "Druh", render: (row) => <Status>{row.type}</Status> }, { label: "Datum", render: (row) => dateCell(row.date) },
      { label: "Adresát", render: (row) => row.recipient === "all" ? recipient(row.recipient) : <Relation path="/administrace">{recipient(row.recipient)}</Relation> },
      { label: "Mimořádnost", render: (row) => { const title = incident(row.incident); return title ? <Relation path="/mimoradnosti">{title}</Relation> : "—"; } },
    ]} />;
}
