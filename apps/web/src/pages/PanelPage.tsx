import { useCallback, useEffect, useState } from "react";
import type { JSX } from "react";
import { ApiError, apiFetch, apiJson, getUserId } from "../api/client";
import type { Usuario } from "../api/client";
import { formatEuros } from "../lib/formatEuros";
import { mensajeError } from "../lib/mensajesError";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Tabla } from "../ui/Tabla";
import { Tarjeta } from "../ui/Tarjeta";

/** Respuesta de `GET /api/panel` (HU-408, solo GESTOR). */
interface PanelDatos {
  disponibilidadPct: number;
  viajesHoy: number;
  ingresosHoyCent: number;
  incidenciasAbiertas: { total: number; grave: number; leve: number };
  topEstaciones: { id: string; nombre: string; salidas: number }[];
}

/** Incidencia tal como la devuelve `GET /api/incidencias` (HU-405, solo OPERARIO). */
interface Incidencia {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: "FRENOS" | "PINCHAZO" | "BATERIA" | "LUCES" | "CADENA" | "OTRO";
  gravedad: "GRAVE" | "LEVE";
  descripcion: string;
  estado: "ABIERTA" | "EN_REPARACION" | "RESUELTA";
  creadaEn: string;
  resueltaEn: string | null;
}

const TIPO_TEXTO: Readonly<Record<Incidencia["tipo"], string>> = {
  FRENOS: "Frenos",
  PINCHAZO: "Pinchazo",
  BATERIA: "Batería",
  LUCES: "Luces",
  CADENA: "Cadena",
  OTRO: "Otro",
};

/** Porcentaje con coma decimal: 98.7 -> "98,7 %". */
function formatoPorcentaje(valor: number): string {
  return `${valor.toFixed(1).replace(".", ",")} %`;
}

function esSinAcceso(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 403 || error.code === "ROL_NO_AUTORIZADO");
}

function MensajeSinAcceso(): JSX.Element {
  return (
    <Alerta tipo="error">
      Acceso no autorizado: no tienes permiso para ver esta pantalla. Solo los gestores y los operarios pueden verla.
    </Alerta>
  );
}

/** Bloque del gestor: indicadores de flota, viajes, ingresos, incidencias y top de estaciones. */
function PanelGestor(): JSX.Element {
  const [datos, setDatos] = useState<PanelDatos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sinAcceso, setSinAcceso] = useState(false);

  useEffect(() => {
    let vigente = true;
    apiJson<PanelDatos>("/api/panel")
      .then((respuesta) => {
        if (vigente) setDatos(respuesta);
      })
      .catch((e: unknown) => {
        if (!vigente) return;
        if (esSinAcceso(e)) setSinAcceso(true);
        else setError("No se pudo cargar el panel.");
      });
    return () => {
      vigente = false;
    };
  }, []);

  if (sinAcceso) return <MensajeSinAcceso />;
  if (error) return <Alerta tipo="error">{error}</Alerta>;
  if (!datos) return <p>Cargando panel…</p>;

  return (
    <Tarjeta aria-labelledby="titulo-panel-gestor">
      <h2 id="titulo-panel-gestor">Panel del gestor</h2>
      <ul>
        <li>{`Disponibilidad ${formatoPorcentaje(datos.disponibilidadPct)}`}</li>
        <li>{`Viajes hoy ${datos.viajesHoy}`}</li>
        <li>{`Ingresos ${formatEuros(datos.ingresosHoyCent)}`}</li>
        <li>
          {`Incidencias ${datos.incidenciasAbiertas.total} (${datos.incidenciasAbiertas.grave} grave)`}
        </li>
      </ul>
      <h3>Estaciones con más salidas (últimos 7 días)</h3>
      {datos.topEstaciones.length === 0 ? (
        <p>No hay salidas de estaciones en los últimos 7 días.</p>
      ) : (
        <ol>
          {datos.topEstaciones.map((e) => (
            <li key={e.id}>{`${e.nombre} (${e.id}): ${e.salidas} salidas`}</li>
          ))}
        </ol>
      )}
    </Tarjeta>
  );
}

/** Bloque del operario: cola de incidencias sin resolver, con acciones Tomar y Resolver. */
function ColaOperario(): JSX.Element {
  const [cola, setCola] = useState<Incidencia[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sinAcceso, setSinAcceso] = useState(false);
  const [enCurso, setEnCurso] = useState<string | null>(null);

  const cargar = useCallback(async (): Promise<void> => {
    try {
      const todas = await apiJson<Incidencia[]>("/api/incidencias");
      setCola(todas.filter((i) => i.estado !== "RESUELTA"));
      setError(null);
    } catch (e: unknown) {
      if (esSinAcceso(e)) setSinAcceso(true);
      else setError("No se pudo cargar la cola de incidencias.");
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function cambiarEstado(incidencia: Incidencia, estado: "EN_REPARACION" | "RESUELTA") {
    setEnCurso(incidencia.id);
    setError(null);
    try {
      const res = await apiFetch(`/api/incidencias/${encodeURIComponent(incidencia.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });
      if (!res.ok) {
        if (res.status === 403) {
          setSinAcceso(true);
          return;
        }
        const cuerpo = (await res.json().catch(() => ({}))) as { code?: unknown };
        const codigo = typeof cuerpo.code === "string" ? cuerpo.code : undefined;
        const fallback = "No se pudo actualizar la incidencia.";
        setError(codigo ? mensajeError(codigo, fallback) : fallback);
        return;
      }
      await cargar();
    } catch {
      setError("No se pudo actualizar la incidencia.");
    } finally {
      setEnCurso(null);
    }
  }

  if (sinAcceso) return <MensajeSinAcceso />;
  if (cola === null) return <p>Cargando cola…</p>;

  return (
    <Tarjeta aria-labelledby="titulo-cola-operario">
      <h2 id="titulo-cola-operario">Cola de incidencias</h2>
      {error && <Alerta tipo="error">{error}</Alerta>}
      {cola.length === 0 ? (
        <p>No hay incidencias pendientes.</p>
      ) : (
        <Tabla>
            <caption className="sr-only">Incidencias sin resolver</caption>
            <thead>
              <tr>
                <th scope="col">Vehículo</th>
                <th scope="col">Tipo</th>
                <th scope="col">Gravedad</th>
                <th scope="col">Descripción</th>
                <th scope="col">Estado</th>
                <th scope="col">Acción</th>
              </tr>
            </thead>
            <tbody>
              {cola.map((i) => (
                <tr key={i.id}>
                  <td>{i.vehiculoId}</td>
                  <td>{TIPO_TEXTO[i.tipo]}</td>
                  <td>
                    <strong>{i.gravedad}</strong>
                  </td>
                  <td>{i.descripcion}</td>
                  <td>{i.estado}</td>
                  <td>
                    {i.estado === "ABIERTA" && (
                      <Boton
                        disabled={enCurso === i.id}
                        onClick={() => void cambiarEstado(i, "EN_REPARACION")}
                      >
                        Tomar
                      </Boton>
                    )}
                    {i.estado === "EN_REPARACION" && (
                      <Boton
                        disabled={enCurso === i.id}
                        onClick={() => void cambiarEstado(i, "RESUELTA")}
                      >
                        Resolver
                      </Boton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabla>
      )}
    </Tarjeta>
  );
}

/** Pantalla «Panel» (HU-410): panel del gestor o cola del operario según el rol activo. */
export function PanelPage(): JSX.Element {
  const [rol, setRol] = useState<string | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);

  useEffect(() => {
    let vigente = true;
    apiJson<Usuario[]>("/api/usuarios")
      .then((usuarios) => {
        if (!vigente) return;
        const id = getUserId();
        setRol(usuarios.find((u) => u.id === id)?.rol ?? "");
      })
      .catch(() => {
        if (vigente) setErrorUsuario(true);
      });
    return () => {
      vigente = false;
    };
  }, []);

  let contenido: JSX.Element;
  if (errorUsuario) contenido = <Alerta tipo="error">No se pudo identificar al usuario activo.</Alerta>;
  else if (rol === null) contenido = <p>Cargando…</p>;
  else if (rol === "GESTOR") contenido = <PanelGestor />;
  else if (rol === "OPERARIO") contenido = <ColaOperario />;
  else contenido = <MensajeSinAcceso />;

  return (
    <main>
      <h1>Panel</h1>
      {contenido}
    </main>
  );
}
