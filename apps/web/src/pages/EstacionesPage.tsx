import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiJson } from "../api/client";
import type { Estacion } from "../api/client";
import { SemaforoBadge } from "../components/SemaforoBadge";
import { FILTROS_VACIOS, FiltrosVehiculos } from "../components/FiltrosVehiculos";
import type { Filtros } from "../components/FiltrosVehiculos";
import { VehiculosTabla } from "../components/VehiculosTabla";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Tarjeta } from "../ui/Tarjeta";

type Estado =
  | { fase: "cargando" }
  | { fase: "ok"; estaciones: Estacion[] }
  | { fase: "error" };

/** Pantalla principal: filtros, tabla de vehículos y listado de estaciones (HU-002, HU-003, HU-004, HU-005). */
export function EstacionesPage() {
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);

  const cargar = useCallback(() => {
    setEstado({ fase: "cargando" });
    apiJson<Estacion[]>("/api/estaciones").then(
      (estaciones) => setEstado({ fase: "ok", estaciones }),
      () => setEstado({ fase: "error" }),
    );
  }, []);

  useEffect(() => {
    let cancelado = false;
    setEstado({ fase: "cargando" });
    apiJson<Estacion[]>("/api/estaciones").then(
      (estaciones) => {
        if (!cancelado) setEstado({ fase: "ok", estaciones });
      },
      () => {
        if (!cancelado) setEstado({ fase: "error" });
      },
    );
    return () => {
      cancelado = true;
    };
  }, []);

  const estaciones = estado.fase === "ok" ? estado.estaciones : [];

  return (
    <main>
      <h2>Estaciones</h2>
      <Tarjeta aria-label="Búsqueda de vehículos">
        <FiltrosVehiculos value={filtros} onChange={setFiltros} estaciones={estaciones} />
        <VehiculosTabla filtros={filtros} />
      </Tarjeta>

      {estado.fase === "cargando" && <p>Cargando estaciones...</p>}
      {estado.fase === "error" && (
        <Alerta tipo="error">
          <p>No se han podido cargar las estaciones</p>
          <Boton variante="secundario" onClick={cargar}>
            Reintentar
          </Boton>
        </Alerta>
      )}
      {estado.fase === "ok" && (
        <ul className="ui-lista-estaciones">
          {estado.estaciones.map((e) => (
            <li key={e.id} className="ui-tarjeta">
              <strong>{e.nombre}</strong>
              <span> Bicis: {e.bicisDisponibles}</span>
              <span> Patinetes: {e.patinetesDisponibles}</span>
              <span> Docks libres: {e.docksLibres}</span>
              <SemaforoBadge semaforo={e.semaforo} />
              <Link to={`/estaciones/${e.id}`} aria-label={`Ver ${e.nombre}`}>
                Ver
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
