import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <Card className="max-w-[680px] rounded-xl p-6 shadow-none sm:p-8">
      <p className="mb-2 text-xs font-extrabold tracking-widest text-primary">CHYBA 404</p>
      <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">Stránka nenalezena</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Požadovaná stránka v informačním systému neexistuje.</p>
      <Button asChild className="mt-5 gap-2 rounded-lg bg-primary hover:bg-primary/90">
        <Link to="/"><ArrowLeft aria-hidden="true" className="size-4" /> Zpět na přehled</Link>
      </Button>
    </Card>
  );
}
