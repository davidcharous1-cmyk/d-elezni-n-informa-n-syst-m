import { ArrowLeft, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Section } from "@/sections";

export default function SectionPage({ section }: { section: Section }) {
  const { title, description, icon: Icon } = section;

  return (
    <>
      <h1 className="mb-4 text-[30px] font-extrabold leading-tight tracking-[-0.04em] sm:mb-5 sm:text-[34px]">{title}</h1>
      <Card className="max-w-[760px] rounded-xl p-5 shadow-none sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-[hsl(var(--rail-line))] bg-[hsl(var(--rail-panel))] text-primary"><Icon aria-hidden="true" className="size-6" strokeWidth={1.8} /></span>
          <div>
            <h2 className="text-lg font-bold text-primary">O sekci</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
        </div>
        <p className="mt-5 flex items-start gap-2.5 rounded-lg border bg-secondary px-3 py-3 text-sm leading-5 text-muted-foreground">
          <Info aria-hidden="true" className="mt-px size-4 shrink-0 text-primary" /> V úvodní verzi se v této sekci nezobrazují provozní data.
        </p>
      </Card>
      <Button asChild variant="outline" className="mt-5 gap-2 rounded-lg border-[hsl(var(--rail-line))] bg-card text-primary hover:bg-accent hover:text-primary">
        <Link to="/"><ArrowLeft aria-hidden="true" className="size-4" /> Zpět na přehled</Link>
      </Button>
    </>
  );
}
