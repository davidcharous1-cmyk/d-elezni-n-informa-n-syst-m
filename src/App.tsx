import { BrowserRouter, Route, Routes } from "react-router-dom";
import RailLayout from "./components/RailLayout";
import DocumentsAgenda from "./pages/DocumentsAgenda";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { DutiesAgenda, StaffAgenda, TrainsAgenda } from "./pages/RegistryAgendas";
import ReportsAgenda from "./pages/ReportsAgenda";
import SectionPage from "./pages/SectionPage";
import { sections } from "./sections";

const agendas = {
  "/vlaky": TrainsAgenda,
  "/personal": StaffAgenda,
  "/obehy": DutiesAgenda,
  "/hlaseni": ReportsAgenda,
  "/dokumenty": DocumentsAgenda,
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RailLayout />}>
          <Route index element={<Index />} />
          {sections.map((section) => {
            const Agenda = agendas[section.path];
            return <Route key={section.path} path={section.path} element={<SectionPage section={section}><Agenda /></SectionPage>} />;
          })}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
