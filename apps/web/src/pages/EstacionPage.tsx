import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, apiJson } from "../api/client";
import type { EstacionDetalle } from "../api/client";
import { SemaforoBadge } from "../components/SemaforoBadge";
import { AccionesVehiculo } from "../components/AccionesVehiculo";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Tabla } from "../ui/Tabla";
import { Tarjeta } from "../ui/Tarjeta";

type Estado =
  | { fase: "cargando" }
  | { fase: "ok"; estacion: EstacionDetalle }
  | { fase: "no_encontrada" }
  | { fase: "error" };

/** Ficha de estación con sus vehículos (HU-004, HU-006). */
export function EstacionPage() {
  const { id = "" } = useParams();
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });

  const pedir = useCallback(
    (onFin: (estado: Estado) => void) => {
      apiJson<EstacionDetalle>(`/api/estaciones/${encodeURIComponent(id)}`).then(
        (estacion) => onFin({ fase: "ok", estacion }),
        (error: unknown) => {
          if (error instanceof ApiError && error.status === 404) onFin({ fase: "no_encontrada" });
          else onFin({ fase: "error" });
        },
      );
    },
    [id],
  );

  useEffect(() => {
    let cancelado = false;
    setEstado({ fase: "cargando" });
    pedir((nuevo) => {
      if (!cancelado) setEstado(nuevo);
    });
    return () => {
      cancelado = true;
    };
  }, [pedir]);

  const reintentar = () => {
    setEstado({ fase: "cargando" });
    pedir(setEstado);
  };

  return (
    <main>
      <p>
        <Link to="/">Volver al listado</Link>
      </p>

      {estado.fase === "cargando" && <p>Cargando estación...</p>}
      {estado.fase === "no_encontrada" && <p>Estación no encontrada</p>}
      {estado.fase === "error" && (
        <Alerta tipo="error">
          <p>No se ha podido cargar la estación</p>
          <Boton variante="secundario" onClick={reintentar}>
            Reintentar
          </Boton>
        </Alerta>
      )}
      {estado.fase === "ok" && (
        <Tarjeta>
          <h2>{estado.estacion.nombre}</h2>
          <SemaforoBadge semaforo={estado.estacion.semaforo} />
          <p>
            Bicis: {estado.estacion.bicisDisponibles} · Patinetes: {estado.estacion.patinetesDisponibles} · Docks
            libres: {estado.estacion.docksLibres}
          </p>
          <Tabla aria-label="Vehículos de la estación">
            <thead>
              <tr>
                <th scope="col">Id</th>
                <th scope="col">Tipo</th>
                <th scope="col">Estado</th>
                <th scope="col">Batería</th>
                <th scope="col">Reservable</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {estado.estacion.vehiculos.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{v.tipo === "BICI" ? "Bici" : "Patinete"}</td>
                  <td>{v.estado}</td>
                  <td>
                    {v.bateria === null ? "—" : `${v.bateria}%`}
                    {v.bateriaBaja && <span> Batería baja</span>}
                  </td>
                  <td>{v.reservable ? "Reservable" : "No reservable"}</td>
                  <td>
                    <AccionesVehiculo
                      vehiculo={v}
                      onCambio={() => pedir(setEstado)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabla>
        </Tarjeta>
      )}
    </main>
  );
}
