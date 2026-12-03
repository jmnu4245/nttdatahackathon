import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { EstacionesPage } from "./pages/EstacionesPage";
import { EstacionPage } from "./pages/EstacionPage";

export function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<EstacionesPage />} />
        <Route path="/estaciones/:id" element={<EstacionPage />} />
        <Route path="*" element={<p>Página no encontrada</p>} />
      </Routes>
    </>
  );
}
