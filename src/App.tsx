import { BrowserRouter, Route, Routes } from "react-router-dom";
import EmployeeGate from "./components/EmployeeGate";
import RailLayout from "./components/RailLayout";
import AdministrationAgenda from "./pages/AdministrationAgenda";
import ConsistChanges from "./pages/ConsistChanges";
import DocumentsAgenda from "./pages/DocumentsAgenda";
import EmployeeDirectory from "./pages/EmployeeDirectory";
import EmployeeProfile from "./pages/EmployeeProfile";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { CommunicationsAgenda, IncidentsAgenda } from "./pages/OperationsAgendas";
import { LinesAgenda, VehiclesAgenda } from "./pages/RailAssetsAgendas";
import { DutiesAgenda, StaffAgenda, TrainsAgenda } from "./pages/RegistryAgendas";
import ReportsAgenda from "./pages/ReportsAgenda";
import SectionPage from "./pages/SectionPage";
import StatisticsAgenda from "./pages/StatisticsAgenda";
import EmployeeRecovery from "./pages/auth/EmployeeRecovery";
import EmployeeRegistration from "./pages/auth/EmployeeRegistration";
import EmployeeSignIn from "./pages/auth/EmployeeSignIn";
import { sections } from "./sections";

const agendas = {
  "/vlaky": TrainsAgenda,
  "/personal": StaffAgenda,
  "/obehy": DutiesAgenda,
  "/hlaseni": ReportsAgenda,
  "/dokumenty": DocumentsAgenda,
  "/zeleznicni-linky": LinesAgenda,
  "/vozidla": VehiclesAgenda,
  "/mimoradnosti": IncidentsAgenda,
  "/komunikace": CommunicationsAgenda,
  "/statistiky": StatisticsAgenda,
  "/administrace": AdministrationAgenda,
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/prihlaseni" element={<EmployeeSignIn />} />
        <Route path="/auth/registrace" element={<EmployeeRegistration />} />
        <Route path="/auth/forgot-password" element={<EmployeeRecovery key="forgot" />} />
        <Route path="/auth/reset-password" element={<EmployeeRecovery key="reset" reset />} />
        <Route element={<EmployeeGate />}>
          <Route element={<RailLayout />}>
            <Route index element={<Index />} />
            {sections.map((section) => {
              const Agenda = agendas[section.path];
              return <Route key={section.path} path={section.path} element={<SectionPage section={section}><Agenda /></SectionPage>} />;
            })}
            <Route path="/zmeny-souprav" element={<ConsistChanges />} />
            <Route path="/zamestnanecke-ucty" element={<EmployeeDirectory />} />
            <Route path="/muj-ucet" element={<EmployeeProfile />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
