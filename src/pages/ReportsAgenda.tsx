import { useState } from "react";
import AgendaForm, { CategoryField } from "@/components/AgendaForm";
import AgendaTable, { selectStyle } from "@/components/AgendaTable";
import { Textarea } from "@/components/ui/textarea";
import { reportCategories, reportStatuses, sampleReports, type DemoReport } from "@/demo/records";
import { formatDemoDate, useDemoStorage } from "@/demo/storage";

export default function ReportsAgenda() {
  const [rows, save] = useDemoStorage("reports", sampleReports);
  const [feedback, setFeedback] = useState("");

  function create(data: FormData) {
    const category = String(data.get("category") ?? "");
    const text = String(data.get("text") ?? "").trim();
    if (!reportCategories.some((item) => item === category) || !text || text.length > 1500) return "Vyberte kategorii a vyplňte text o délce nejvýše 1 500 znaků.";
    const row: DemoReport = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), category, text, status: "Nové" };
    return save([row, ...rows]) ? "" : "Hlášení se nepodařilo uložit do prohlížeče.";
  }

  return <>
    <AgendaForm title="Nové hlášení" action="Uložit hlášení" onSave={create}>
      <p className="text-sm text-muted-foreground">Datum a čas se doplní automaticky při uložení. Nevkládejte skutečné provozní ani osobní údaje.</p>
      <CategoryField options={reportCategories} />
      <label className="block text-sm font-semibold">Text hlášení<Textarea name="text" required maxLength={1500} rows={4} className="mt-1 rounded-lg" /></label>
    </AgendaForm>
    {feedback && <p role="status" className="rounded-lg border bg-accent px-4 py-3 text-sm text-primary">{feedback}</p>}
    <AgendaTable title="Provozní hlášení" rows={rows} empty="Zatím nebylo vloženo žádné hlášení." search={(row) => [formatDemoDate(row.createdAt), row.category, row.text, row.status].join(" ")}
      filters={[
        { label: "Kategorie", options: reportCategories, value: (row) => row.category },
        { label: "Stav vyřízení", options: reportStatuses, value: (row) => row.status },
      ]}
      columns={[
        { label: "Datum a čas", render: (row) => <time dateTime={row.createdAt} className="whitespace-nowrap tabular-nums">{formatDemoDate(row.createdAt)}</time> },
        { label: "Kategorie", render: (row) => row.category },
        { label: "Text hlášení", render: (row) => <p className="min-w-[160px] whitespace-pre-wrap [overflow-wrap:anywhere]">{row.text}</p> },
        { label: "Stav vyřízení", render: (row) => <select aria-label={`Stav hlášení: ${row.text.slice(0, 45)}`} value={row.status} className={`${selectStyle} min-w-[115px]`} onChange={(event) => {
          const status = event.target.value;
          setFeedback(save(rows.map((item) => item.id === row.id ? { ...item, status } : item)) ? "Stav hlášení byl uložen." : "Stav hlášení se nepodařilo uložit do prohlížeče.");
        }}>{reportStatuses.map((status) => <option key={status}>{status}</option>)}</select> },
      ]} />
  </>;
}
