import { ArrowRight, Bell, FileText, History, Repeat2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { sampleDocuments, sampleReports, type DutyChanges } from "@/demo/records";
import { staff } from "@/demo/registry";
import { formatDemoDate, readDemo } from "@/demo/storage";

export default function RecentActivities() {
  const reports = readDemo("reports", sampleReports);
  const documents = readDemo("documents", sampleDocuments);
  const duties = readDemo<DutyChanges>("duties", {});
  const rows = [
    ...reports.map((row) => ({ key: `report-${row.id}`, date: row.createdAt, title: "Vloženo hlášení", detail: row.text, icon: Bell, path: "/hlaseni" })),
    ...documents.map((row) => ({ key: `document-${row.id}`, date: row.createdAt, title: "Přidán dokument", detail: row.title, icon: FileText, path: "/dokumenty" })),
    ...Object.entries(duties).map(([id, change]) => ({ key: `duty-${id}`, date: change.updatedAt, title: "Změněno přiřazení oběhu", detail: `${id} · ${staff.find(({ id }) => id === change.employee)?.name ?? "Nepřiřazeno"}`, icon: Repeat2, path: "/obehy" })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return <section aria-labelledby="aktivity" className="mt-7 sm:mt-8">
    <div className="mb-3 flex items-center gap-2.5"><History aria-hidden="true" className="size-5 text-primary" /><h2 id="aktivity" className="text-[22px] font-extrabold leading-tight tracking-[-0.03em]">Poslední aktivity</h2></div>
    <Card className="rounded-xl px-4 shadow-none sm:px-5">
      <p className="border-b py-3 text-xs text-muted-foreground">Ukázkové záznamy a poslední změny v tomto prohlížeči.</p>
      <ul className="divide-y">
        {rows.map(({ key, date, title, detail, icon: Icon, path }) => <li key={key}>
          <Link to={path} className="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:flex-nowrap">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-primary"><Icon aria-hidden="true" className="size-4" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-primary group-hover:underline">{title}</span><span className="line-clamp-1 block text-xs text-muted-foreground">{detail}</span></span>
            <time dateTime={date} className="basis-full pl-11 text-xs text-muted-foreground tabular-nums sm:basis-auto sm:pl-0">{formatDemoDate(date)}</time>
            <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 text-primary sm:block" />
          </Link>
        </li>)}
      </ul>
    </Card>
  </section>;
}
