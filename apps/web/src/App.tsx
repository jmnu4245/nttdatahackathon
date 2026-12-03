import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { EstacionesPage } from "./pages/EstacionesPage";
import { EstacionPage } from "./pages/EstacionPage";
import { MiCuentaPage } from "./pages/MiCuentaPage";

export function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<EstacionesPage />} />
        <Route path="/estaciones/:id" element={<EstacionPage />} />
        <Route path="/cuenta" element={<MiCuentaPage />} />
        <Route path="*" element={<p>Página no encontrada</p>} />
      </Routes>
    </>
  );
}
