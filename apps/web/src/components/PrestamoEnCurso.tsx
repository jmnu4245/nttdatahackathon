import { useCallback, useEffect, useState } from "react";
import type { JSX } from "react";
import { apiFetch, apiJson } from "../api/client";
import type { Estacion, Vehiculo } from "../api/client";
import { mensajeError } from "../lib/mensajesError";
import type { Prestamo } from "../lib/tiposPrestamos";
import { EVENTO_PRESTAMOS_CAMBIO } from "./AccionesVehiculo";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Campo } from "../ui/Campo";
import { Tarjeta } from "../ui/Tarjeta";
import { FormularioIncidencia } from "./FormularioIncidencia";

const MENSAJE_FALLBACK = "No se pudo completar la acción.";
const CUATRO_HORAS_MS = 4 * 60 * 60 * 1000;

/** Estación del selector; `activa` solo llega si la API lo envía. */
type EstacionOpcion = Estacion & { activa?: boolean };

/** Formatea una duración en milisegundos como HH:MM:SS. */
function formatoDuracion(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const segundos = total % 60;
  const dos = (n: number) => n.toString().padStart(2, "0");
  return `${dos(horas)}:${dos(minutos)}:${dos(segundos)}`;
}

/** Lee el `code` del cuerpo `{ code, message }` de una respuesta fallida. */
async function codigoDe(res: Response): Promise<string> {
  try {
    const cuerpo = (await res.json()) as { code?: unknown };
    return typeof cuerpo.code === "string" ? cuerpo.code : "";
  } catch {
    return "";
  }
}

function etiquetaEstacion(e: EstacionOpcion): string {
  const marcas: string[] = [];
  if (e.docksLibres === 0) marcas.push("llena");
  if (e.activa === false) marcas.push("inactiva");
  return marcas.length > 0 ? `${e.nombre} (${marcas.join(", ")})` : e.nombre;
}

/** Panel del préstamo EN_CURSO del usuario activo con devolución (HU-208). */
export function PrestamoEnCurso(): JSX.Element | null {
  const [prestamo, setPrestamo] = useState<Prestamo | null>(null);
  const [estaciones, setEstaciones] = useState<EstacionOpcion[]>([]);
  const [estacionId, setEstacionId] = useState<string>("");
  const [ahora, setAhora] = useState<number>(() => Date.now());
  const [finalizado, setFinalizado] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [incidencia, setIncidencia] = useState<{ id: string; tipo?: "BICI" | "PATINETE" } | null>(null);
  const [abriendoIncidencia, setAbriendoIncidencia] = useState(false);

  const cargar =useCallback(async (): Promise<void> => {
    try {
      const actual = await apiJson<Prestamo | null>("/api/prestamos/en-curso");
      setPrestamo(actual);
      setAhora(Date.now());
      if (actual) {
        setFinalizado(null);
        const lista = await apiJson<EstacionOpcion[]>("/api/estaciones");
        setEstaciones(lista);
        setEstacionId((previo) => previo || lista[0]?.id || "");
      }
    } catch {
      setPrestamo(null);
      setError("No se pudo cargar el préstamo en curso.");
    }
  }, []);

  useEffect(() => {
    void cargar();
    const alCambiar = () => void cargar();
    window.addEventListener(EVENTO_PRESTAMOS_CAMBIO, alCambiar);
    window.addEventListener("storage", alCambiar);
    return () => {
      window.removeEventListener(EVENTO_PRESTAMOS_CAMBIO, alCambiar);
      window.removeEventListener("storage", alCambiar);
    };
  }, [cargar]);

  const enCurso = prestamo !== null && prestamo.estado === "EN_CURSO";

  useEffect(() => {
    if (!enCurso) return;
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [enCurso]);

  async function devolver(): Promise<void> {
    if (!prestamo) return;
    setOcupado(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/prestamos/${encodeURIComponent(prestamo.id)}/devolver`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estacionId }),
      });
      if (res.ok) {
        const devuelto = (await res.json()) as Prestamo;
        setFinalizado(devuelto.minutos ?? 0);
        setPrestamo(null);
      } else {
        const code = await codigoDe(res);
        setError(mensajeError(code, MENSAJE_FALLBACK));
      }
    } catch {
      setError(mensajeError("", MENSAJE_FALLBACK));
    } finally {
      setOcupado(false);
    }
  }

  /** Abre el formulario de incidencia; el tipo del vehículo solo se consulta aquí (no en la carga). */
  async function abrirIncidencia(vehiculoId: string): Promise<void> {
    setAbriendoIncidencia(true);
    let tipo: "BICI" | "PATINETE" | undefined;
    try {
      const lista = await apiJson<Vehiculo[]>("/api/vehiculos");
      tipo = lista.find((v) => v.id === vehiculoId)?.tipo;
    } catch {
      tipo = undefined;
    } finally {
      setAbriendoIncidencia(false);
    }
    setIncidencia({ id: vehiculoId, tipo });
  }

  if (finalizado !== null) {
    return (
      <Tarjeta aria-label="Devolución">
        <Alerta tipo="exito">Préstamo finalizado. Minutos usados: {finalizado}</Alerta>
      </Tarjeta>
    );
  }

  if (!prestamo) {
    return error ? (
      <Tarjeta aria-label="Préstamo en curso">
        <Alerta tipo="error">{error}</Alerta>
      </Tarjeta>
    ) : (
      <></>
    );
  }

  const duracionMs = ahora - Date.parse(prestamo.inicio);
  const excedido = prestamo.excedido || duracionMs > CUATRO_HORAS_MS;
  const nombreOrigen = estaciones.find((e) => e.id === prestamo.estacionOrigenId)?.nombre ?? prestamo.estacionOrigenId;

  return (
    <Tarjeta aria-label="Préstamo en curso">
      <h2>Préstamo en curso</h2>
      <p>Código: {prestamo.codigo}</p>
      <p>Vehículo: {prestamo.vehiculoId}</p>
      <p>Estación de origen: {nombreOrigen}</p>
      <p>Tiempo transcurrido: {formatoDuracion(duracionMs)}</p>
      {excedido && <Alerta tipo="error">Préstamo excedido: más de 4 horas de uso.</Alerta>}

      <div>
        <Campo etiqueta="Estación de devolución" id="estacion-devolucion">
          {(p) => (
            <select {...p} value={estacionId} onChange={(e) => setEstacionId(e.target.value)}>
              {estaciones.map((e) => (
                <option key={e.id} value={e.id}>
                  {etiquetaEstacion(e)}
                </option>
              ))}
            </select>
          )}
        </Campo>
        <Boton disabled={ocupado} onClick={() => void devolver()}>
          Devolver
        </Boton>
        <Boton
          variante="secundario"
          disabled={abriendoIncidencia}
          onClick={() => void abrirIncidencia(prestamo.vehiculoId)}
        >
          Reportar incidencia
        </Boton>
      </div>

      {incidencia && (
        <FormularioIncidencia
          vehiculo={incidencia}
          onCerrar={() => setIncidencia(null)}
        />
      )}

      {error && <Alerta tipo="error">{error}</Alerta>}
    </Tarjeta>
  );
}
