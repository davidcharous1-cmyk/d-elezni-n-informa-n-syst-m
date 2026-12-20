import { useState } from "react";
import { Download } from "lucide-react";
import AgendaForm, { CategoryField } from "@/components/AgendaForm";
import AgendaTable, { Status } from "@/components/AgendaTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { documentCategories, sampleDocuments, type DemoDocument } from "@/demo/records";
import { formatDemoDate, useDemoStorage } from "@/demo/storage";

const extensions = [".pdf", ".txt", ".csv", ".docx", ".xlsx", ".odt"];
const maxSize = 1024 * 1024;

function readContent(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1]);
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(new Error());
    reader.readAsDataURL(file);
  });
}

export default function DocumentsAgenda() {
  const [rows, save] = useDemoStorage("documents", sampleDocuments);
  const [downloadError, setDownloadError] = useState("");

  async function create(data: FormData) {
    const title = String(data.get("title") ?? "").trim();
    const category = String(data.get("category") ?? "");
    const file = data.get("file");
    if (!title || title.length > 120 || !documentCategories.some((item) => item === category)) return "Vyplňte název dokumentu a vyberte kategorii.";
    if (!(file instanceof File) || !file.size || !extensions.some((extension) => file.name.toLowerCase().endsWith(extension))) return "Vyberte neprázdný soubor v podporovaném formátu.";
    if (file.size > maxSize) return "Soubor nesmí být větší než 1 MB.";
    try {
      const content = await readContent(file);
      const row: DemoDocument = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), category, title, filename: file.name, content };
      return save([row, ...rows]) ? "" : "Dokument se nepodařilo uložit. Místní úložiště může být plné nebo nedostupné.";
    } catch {
      return "Soubor se nepodařilo načíst.";
    }
  }

  function download(row: DemoDocument) {
    setDownloadError("");
    try {
      const contents = "sampleText" in row ? row.sampleText : Uint8Array.from(atob(row.content), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([contents], { type: "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = row.filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadError("Soubor se nepodařilo připravit ke stažení.");
    }
  }

  return <>
    <AgendaForm title="Přidat dokument" action="Uložit dokument" onSave={create}>
      <p className="text-sm text-muted-foreground">Vkládejte pouze ukázkové soubory. Dokumenty nejsou odesílány na server.</p>
      <label className="block text-sm font-semibold">Název dokumentu<Input name="title" maxLength={120} required className="mt-1 rounded-lg" /></label>
      <CategoryField options={documentCategories} />
      <label className="block text-sm font-semibold">Soubor<Input type="file" name="file" required accept={extensions.join(",")} aria-describedby="typy-souboru" className="mt-1 h-auto rounded-lg py-2" /></label>
      <p id="typy-souboru" className="text-xs text-muted-foreground">PDF, TXT, CSV, DOCX, XLSX nebo ODT · nejvýše 1 MB.</p>
    </AgendaForm>
    {downloadError && <p role="alert" className="rounded-lg border px-4 py-3 text-sm text-destructive">{downloadError}</p>}
    <AgendaTable title="Evidence dokumentů" rows={rows} empty="Zatím nebyl vložen žádný dokument." search={(row) => [formatDemoDate(row.createdAt), row.title, row.category, row.filename].join(" ")}
      filters={[{ label: "Kategorie", options: documentCategories, value: (row) => row.category }]}
      columns={[
        { label: "Název dokumentu", render: (row) => <div className="min-w-[145px] [overflow-wrap:anywhere]"><strong className="text-primary">{row.title}</strong><p className="mt-0.5 text-xs text-muted-foreground">{row.filename}</p></div> },
        { label: "Kategorie", render: (row) => <Status>{row.category}</Status> },
        { label: "Datum vložení", render: (row) => <time dateTime={row.createdAt} className="whitespace-nowrap tabular-nums">{formatDemoDate(row.createdAt)}</time> },
        { label: "Soubor", render: (row) => <Button variant="outline" size="sm" className="gap-1.5 rounded-lg text-primary" aria-label={`Stáhnout dokument ${row.title}`} onClick={() => download(row)}><Download aria-hidden="true" className="size-4" />Stáhnout</Button> },
      ]} />
  </>;
}
