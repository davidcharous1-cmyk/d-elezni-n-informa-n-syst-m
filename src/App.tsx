import { BrowserRouter, Route, Routes } from "react-router-dom";
import RailLayout from "./components/RailLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SectionPage from "./pages/SectionPage";
import { sections } from "./sections";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RailLayout />}>
          <Route index element={<Index />} />
          {sections.map((section) => <Route key={section.path} path={section.path} element={<SectionPage section={section} />} />)}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
