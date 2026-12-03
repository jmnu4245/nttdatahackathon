import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { EstacionesPage } from "./pages/EstacionesPage";
import { EstacionPage } from "./pages/EstacionPage";
import { MiCuentaPage } from "./pages/MiCuentaPage";
import { PanelPage } from "./pages/PanelPage";
import { StylebookPage } from "./pages/StylebookPage";

export function App() {
  return (
    <Routes>
      {/* Stylebook estático: fuera de la cabecera, que consulta la API. */}
      <Route path="/stylebook" element={<StylebookPage />} />
      <Route path="*" element={<AppConDatos />} />
    </Routes>
  );
}

function AppConDatos() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<EstacionesPage />} />
        <Route path="/estaciones/:id" element={<EstacionPage />} />
        <Route path="/cuenta" element={<MiCuentaPage />} />
        <Route path="/panel" element={<PanelPage />} />
        <Route path="*" element={<p>Página no encontrada</p>} />
      </Routes>
    </>
  );
}
