import { useId, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const selectStyle = "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type Column<T> = { label: string; render: (row: T) => ReactNode };
type Filter<T> = { label: string; options: readonly string[]; value: (row: T) => string };
const normalize = (text: string) => text.toLocaleLowerCase("cs-CZ").normalize("NFD").replace(/\p{M}/gu, "");

export function Status({ children }: { children: ReactNode }) {
  return <span className="inline-block whitespace-nowrap rounded-md border border-[hsl(var(--rail-line))] bg-accent px-2 py-1 text-xs font-semibold text-primary">{children}</span>;
}

export default function AgendaTable<T extends { id: string }>({ title, rows, columns, search, filters, empty }: {
  title: string; rows: readonly T[]; columns: Column<T>[]; search: (row: T) => string;
  filters: Filter<T>[]; empty: string;
}) {
  const heading = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const visible = rows.filter((row) => {
    const searchable = normalize(search(row));
    return words.every((word) => searchable.includes(word)) && filters.every(({ label, value }) => !selected[label] || value(row) === selected[label]);
  });

  return (
    <Card className="overflow-hidden rounded-xl shadow-none">
      <div className="space-y-4 p-4 sm:p-5">
        <h2 id={heading} className="text-lg font-extrabold tracking-tight text-foreground">{title}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[min(100%,220px)] flex-1 text-xs font-semibold text-muted-foreground">
            Vyhledat
            <span className="relative mt-1 block"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4" /><Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Zadejte hledaný výraz" className="rounded-lg pl-9 text-foreground" /></span>
          </label>
          {filters.map(({ label, options }) => <label key={label} className="min-w-[min(100%,145px)] flex-1 text-xs font-semibold text-muted-foreground sm:max-w-[205px]">
            {label}<select className={`${selectStyle} mt-1`} value={selected[label] ?? ""} onChange={(event) => setSelected({ ...selected, [label]: event.target.value })}>
              <option value="">Bez omezení</option>{options.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>)}
        </div>
      </div>
      <div className="overflow-x-auto border-y focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary" tabIndex={0} role="region" aria-labelledby={heading}>
        <table aria-labelledby={heading} className="w-full text-sm">
          <TableHeader className="bg-secondary"><TableRow>{columns.map(({ label }) => <TableHead key={label} scope="col" className="h-10 whitespace-nowrap px-4 text-xs font-bold text-primary">{label}</TableHead>)}</TableRow></TableHeader>
          <TableBody>
            {visible.map((row) => <TableRow key={row.id}>{columns.map(({ label, render }) => <TableCell key={label} className="px-4 py-3.5 align-top text-[13px] leading-5">{render(row)}</TableCell>)}</TableRow>)}
            {visible.length === 0 && <TableRow><TableCell colSpan={columns.length} className="px-4 py-7 text-center text-muted-foreground">{rows.length ? "Žádné záznamy neodpovídají hledání nebo filtrům." : empty}</TableCell></TableRow>}
          </TableBody>
        </table>
      </div>
      <div className="px-4 py-3 text-xs font-medium text-muted-foreground sm:px-5" aria-live="polite">Zobrazeno {visible.length} z {rows.length}</div>
    </Card>
  );
}
