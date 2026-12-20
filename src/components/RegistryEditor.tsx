import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Pencil, Plus } from "lucide-react";
import AgendaTable, { selectStyle } from "@/components/AgendaTable";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type Option = { value: string; label: string };
export const optionsOf = (items: readonly string[]): Option[] => items.map((label) => ({ value: label, label }));
type Field<T> = { key: Exclude<keyof T, "id"> & string; label: string; kind?: "text" | "long" | "date" | "select" | "checks"; options?: Option[]; optional?: boolean; initial?: string; max?: number };
type Column<T> = { label: string; render: (row: T) => ReactNode };
type Filter<T> = { label: string; options: readonly string[]; value: (row: T) => string };

function Editor<T extends { id: string }>({ heading, fields, row, save, onClose }: {
  heading: string; fields: Field<T>[]; row: T | null; save: (row: T) => string; onClose: () => void;
}) {
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("input, select, textarea")?.focus();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = { id: row?.id ?? crypto.randomUUID() } as T;
    for (const field of fields) {
      const value = field.kind === "checks" ? data.getAll(field.key).join("|") : String(data.get(field.key) ?? "").trim();
      const values = field.kind === "checks" ? value.split("|").filter(Boolean) : [value];
      if ((!field.optional && !value) || (field.options && value && values.some((choice) => !field.options?.some((option) => option.value === choice)))) {
        setError(`Zkontrolujte pole „${field.label}“.`);
        return;
      }
      Object.assign(next, { [field.key]: value });
    }
    const problem = save(next);
    if (problem) setError(problem);
    else onClose();
  }

  return <Card className="scroll-mt-36 rounded-xl p-4 shadow-none sm:p-5">
    <h2 className="mb-4 text-lg font-extrabold text-primary">{heading}</h2>
    <form ref={form} onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const current = String(row?.[field.key] ?? field.initial ?? "");
        if (field.kind === "checks") return <fieldset key={field.key} className="space-y-2 rounded-lg border p-3 sm:col-span-2">
          <legend className="px-1 text-sm font-semibold">{field.label}</legend>
          {field.options?.map(({ label, value }) => <label key={value} className="flex items-center gap-2 text-sm"><input type="checkbox" name={field.key} value={value} defaultChecked={current.split("|").includes(value)} className="size-4 accent-[hsl(var(--primary))]" />{label}</label>)}
        </fieldset>;
        return <label key={field.key} className={`block text-sm font-semibold ${field.kind === "long" ? "sm:col-span-2" : ""}`}>
          {field.label}{field.optional && <span className="ml-1 text-xs font-normal text-muted-foreground">(nepovinné)</span>}
          {field.kind === "select" ? <select name={field.key} defaultValue={current} required={!field.optional} className={`${selectStyle} mt-1`}>
            <option value="">{field.optional ? "Bez přiřazení" : "Vyberte možnost"}</option>
            {field.options?.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select> : field.kind === "long" ? <Textarea name={field.key} defaultValue={current} required={!field.optional} maxLength={field.max ?? 1000} rows={3} className="mt-1 rounded-lg" /> : field.kind === "date" ? <Input name={field.key} type="date" defaultValue={current} required={!field.optional} min="1900-01-01" max="9999-12-31" className="mt-1 rounded-lg" /> : <Input name={field.key} defaultValue={current} required={!field.optional} maxLength={field.max ?? 120} className="mt-1 rounded-lg" />}
        </label>;
      })}
      {error && <p role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2"><Button type="submit" className="rounded-lg">Uložit</Button><Button type="button" variant="outline" onClick={onClose} className="rounded-lg">Zrušit</Button></div>
    </form>
  </Card>;
}

export default function RegistryEditor<T extends { id: string }>({ title, addLabel, rows, fields, columns, search, filters, saveRows, validate }: {
  title: string; addLabel: string; rows: T[]; fields: Field<T>[]; columns: Column<T>[]; search: (row: T) => string; filters: Filter<T>[]; saveRows: (rows: T[]) => boolean; validate?: (row: T, others: T[]) => string;
}) {
  const [editing, setEditing] = useState<T | null | undefined>(undefined);
  const [notice, setNotice] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const source = useRef<HTMLElement | null>(null);

  function close() {
    setEditing(undefined);
    requestAnimationFrame(() => (source.current?.isConnected ? source.current : addButton.current)?.focus());
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <Button ref={addButton} type="button" className="gap-2 rounded-lg" onClick={(event) => { source.current = event.currentTarget; setEditing(null); setNotice(""); }}><Plus aria-hidden="true" className="size-4" />{addLabel}</Button>
      <p role="status" className="text-sm font-medium text-primary">{notice}</p>
    </div>
    {editing !== undefined && <Editor key={editing?.id ?? "new"} heading={editing ? "Upravit záznam" : addLabel} fields={fields} row={editing} onClose={close} save={(next) => {
      const issue = validate?.(next, rows.filter(({ id }) => id !== next.id));
      if (issue) return issue;
      const updated = editing ? rows.map((row) => row.id === next.id ? next : row) : [next, ...rows];
      if (!saveRows(updated)) return "Záznam se nepodařilo uložit v tomto prohlížeči.";
      setNotice("Demonstrační záznam byl uložen.");
      return "";
    }} />}
    <AgendaTable title={title} rows={rows} search={search} filters={filters} empty="Zatím zde nejsou žádné záznamy." columns={[...columns, { label: "Akce", render: (row) => <Button type="button" variant="outline" size="sm" className="gap-1.5 rounded-lg text-primary" onClick={(event) => { source.current = event.currentTarget; setEditing(row); setNotice(""); }}><Pencil aria-hidden="true" className="size-3.5" />Upravit</Button> }]} />
  </div>;
}
