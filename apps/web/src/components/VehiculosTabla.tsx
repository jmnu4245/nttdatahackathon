import { useEffect, useState } from "react";
import { ApiError, apiJson } from "../api/client";
import type { Vehiculo } from "../api/client";
import { Alerta } from "../ui/Alerta";
import { Tabla } from "../ui/Tabla";
import type { Filtros } from "./FiltrosVehiculos";

type Estado =
  | { fase: "cargando" }
  | { fase: "ok"; vehiculos: Vehiculo[] }
  | { fase: "error"; mensaje: string };

const TIPO_TEXTO: Record<Vehiculo["tipo"], string> = { BICI: "Bici", PATINETE: "Patinete" };

/** Construye la query solo con los filtros presentes. Null si no hay ninguno. */
export function queryDeFiltros(filtros: Filtros): string | null {
  const params = new URLSearchParams();
  if (filtros.tipo !== "") params.set("tipo", filtros.tipo);
  if (filtros.estacionId !== "") params.set("estacionId", filtros.estacionId);
  if (filtros.bateriaMin !== "") params.set("bateriaMin", filtros.bateriaMin);
  if (filtros.soloDisponibles) params.set("soloDisponibles", "true");
  const texto = params.toString();
  return texto === "" ? null : texto;
}

/** Tabla "Vehículos" de la búsqueda con filtros (HU-005, HU-006). */
export function VehiculosTabla({ filtros }: { filtros: Filtros }) {
  const query = queryDeFiltros(filtros);
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });

  useEffect(() => {
    if (query === null) return;
    let cancelado = false;
    setEstado({ fase: "cargando" });
    apiJson<Vehiculo[]>(`/api/vehiculos?${query}`)
      .then((vehiculos) => {
        if (!cancelado) setEstado({ fase: "ok", vehiculos });
      })
      .catch((error: unknown) => {
        if (cancelado) return;
        const mensaje =
          error instanceof ApiError && error.code !== undefined
            ? error.message
            : "No se ha podido realizar la búsqueda";
        setEstado({ fase: "error", mensaje });
      });
    return () => {
      cancelado = true;
    };
  }, [query]);

  if (query === null) return null;

  if (estado.fase === "cargando") return <p>Buscando vehículos...</p>;
  if (estado.fase === "error") return <Alerta tipo="error">{estado.mensaje}</Alerta>;
  if (estado.vehiculos.length === 0) return <p>No hay vehículos que cumplan los filtros</p>;

  return (
    <Tabla aria-label="Vehículos">
      <thead>
        <tr>
          <th scope="col">Id</th>
          <th scope="col">Tipo</th>
          <th scope="col">Estación</th>
          <th scope="col">Estado</th>
          <th scope="col">Batería</th>
        </tr>
      </thead>
      <tbody>
        {estado.vehiculos.map((v) => (
          <tr key={v.id}>
            <td>{v.id}</td>
            <td>{TIPO_TEXTO[v.tipo]}</td>
            <td>{v.estacionId ?? "—"}</td>
            <td>{v.estado}</td>
            <td>
              {v.bateria === null ? "—" : `${v.bateria}%`}
              {v.bateriaBaja && <span> Batería baja</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </Tabla>
  );
}
