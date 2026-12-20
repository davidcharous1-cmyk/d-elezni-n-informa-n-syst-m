import { useState, type FormEvent, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { selectStyle } from "@/components/AgendaTable";

export function CategoryField({ options }: { options: readonly string[] }) {
  return <label className="block space-y-1 text-sm font-semibold">Kategorie
    <select name="category" className={`${selectStyle} mt-1 block`} defaultValue="" required>
      <option value="" disabled>Vyberte kategorii</option>{options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>;
}

export default function AgendaForm({ title, action, onSave, children }: {
  title: string; action: string; onSave: (data: FormData) => string | Promise<string>; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const issue = await onSave(new FormData(event.currentTarget));
      if (issue) setError(issue);
      else { setOpen(false); setFeedback("Demonstrační záznam byl uložen v tomto prohlížeči."); }
    } finally {
      setPending(false);
    }
  }

  if (!open) return <div className="flex flex-wrap items-center gap-3">
    <Button className="gap-2 rounded-lg" onClick={() => { setOpen(true); setFeedback(""); setError(""); }}><Plus aria-hidden="true" className="size-4" />{title}</Button>
    <p role="status" className="text-sm text-primary">{feedback}</p>
  </div>;

  return <Card className="rounded-xl p-4 shadow-none sm:p-5">
    <h2 className="mb-3 text-lg font-extrabold text-primary">{title}</h2>
    <form onSubmit={submit} className="max-w-[640px] space-y-4">
      {children}
      {error && <p role="alert" className="text-sm font-semibold text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="rounded-lg" disabled={pending}>{pending ? "Ukládání…" : action}</Button>
        <Button type="button" variant="outline" className="rounded-lg" onClick={() => setOpen(false)} disabled={pending}>Zrušit</Button>
      </div>
    </form>
  </Card>;
}
