import { useCallback, useEffect, useState } from "react";
import type { JSX } from "react";
import { apiJson, getUserId } from "../api/client";
import type { Estacion, Usuario } from "../api/client";
import { formatEuros } from "../lib/formatEuros";
import type { Cuenta, HistorialCuenta } from "../lib/tiposCuenta";
import { EVENTO_PRESTAMOS_CAMBIO } from "../components/AccionesVehiculo";
import { ContratarBono } from "../components/ContratarBono";
import { Alerta } from "../ui/Alerta";
import { Tarjeta } from "../ui/Tarjeta";

const ZONA = "Europe/Madrid";

const formatoFechaHora = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Formatea un instante ISO UTC como `YYYY-MM-DD HH:mm` en Europe/Madrid. */
function fechaHoraMadrid(iso: string): string {
  const partes = Object.fromEntries(
    formatoFechaHora.formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  );
  return `${partes.year}-${partes.month}-${partes.day} ${partes.hour}:${partes.minute}`;
}

/** Formatea un instante ISO UTC como `YYYY-MM-DD HH:mm` (zona Europe/Madrid). */
function fechaMadrid(iso: string): string {
  return fechaHoraMadrid(iso).slice(0, 10);
}

/** Aviso de excesos y bloqueo; `null` si no hay nada que mostrar. */
function avisoExcesos(cuenta: Cuenta): string | null {
  if (cuenta.bloqueo) {
    return `Cuenta bloqueada hasta el ${fechaHoraMadrid(cuenta.bloqueo.hasta)} por excesos de uso.`;
  }
  if (cuenta.excesos30dias === 1) {
    return "Llevas 1 exceso de uso en los últimos 30 días. Al segundo: 7 días bloqueada.";
  }
  if (cuenta.excesos30dias >= 2) {
    return `Llevas ${cuenta.excesos30dias} excesos de uso en los últimos 30 días.`;
  }
  return null;
}

function rutaDe(h: HistorialCuenta, nombres: Map<string, string>): string {
  const origen = nombres.get(h.estacionOrigenId) ?? h.estacionOrigenId;
  const destino = h.estacionDestinoId
    ? (nombres.get(h.estacionDestinoId) ?? h.estacionDestinoId)
    : "—";
  return `${origen} -> ${destino}`;
}

/** Pantalla «Mi cuenta» (HU-308): bono, tope diario, excesos, viaje en curso e historial. */
export function MiCuentaPage(): JSX.Element {
  const [cuenta, setCuenta] = useState<Cuenta | null>(null);
  const [nombre, setNombre] = useState<string>("");
  const [nombresEstaciones, setNombresEstaciones] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (): Promise<void> => {
    const id = getUserId();
    try {
      const datos = await apiJson<Cuenta>(`/api/usuarios/${encodeURIComponent(id)}/cuenta`);
      setCuenta(datos);
      setError(null);
    } catch {
      setCuenta(null);
      setError("No se pudo cargar Mi cuenta.");
    }
    try {
      const usuarios = await apiJson<Usuario[]>("/api/usuarios");
      setNombre(usuarios.find((u) => u.id === id)?.nombre ?? id);
    } catch {
      setNombre(id);
    }
    try {
      const estaciones = await apiJson<Estacion[]>("/api/estaciones");
      setNombresEstaciones(new Map(estaciones.map((e) => [e.id, e.nombre])));
    } catch {
      setNombresEstaciones(new Map());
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

  if (!cuenta) {
    return (
      <main>
        <h1>Mi cuenta</h1>
        {error ? <Alerta tipo="error">{error}</Alerta> : <p>Cargando cuenta…</p>}
      </main>
    );
  }

  const aviso = avisoExcesos(cuenta);

  return (
    <main>
      <h1>Mi cuenta · {nombre}</h1>

      <Tarjeta aria-label="Bono">
        {cuenta.bono ? (
          <p>{`Bono: ${cuenta.bono.tipo} (del ${cuenta.bono.desde} al ${cuenta.bono.hasta})`}</p>
        ) : (
          <p>Bono: ninguno</p>
        )}
        <ContratarBono onContratado={() => void cargar()} />
      </Tarjeta>

      <Tarjeta aria-label="Tope diario">
        <p>
          {`Hoy has pagado ${formatEuros(cuenta.pagadoHoyCent)} de ${formatEuros(cuenta.topeDiarioCent)} (tope diario)`}
        </p>
      </Tarjeta>

      {aviso && <Alerta tipo="error">{aviso}</Alerta>}

      <Tarjeta aria-label="Viaje en curso">
        <h2>Viaje en curso</h2>
        {cuenta.viajeEnCurso ? (
          <p>{`Código ${cuenta.viajeEnCurso.codigo} · Vehículo ${cuenta.viajeEnCurso.vehiculoId}`}</p>
        ) : (
          <p>No tienes ningún viaje en curso.</p>
        )}
      </Tarjeta>

      <Tarjeta aria-label="Historial">
        <h2>Historial de viajes</h2>
        {cuenta.historial.length === 0 ? (
          <p>Todavía no tienes viajes finalizados.</p>
        ) : (
          <ul className="ui-lista-limpia">
            {cuenta.historial.map((h) => (
              <li key={h.id}>
                <p>{`Código ${h.codigo} · Vehículo ${h.vehiculoId}`}</p>
                <p>{`Ruta: ${rutaDe(h, nombresEstaciones)}`}</p>
                <p>{`Fecha: ${fechaMadrid(h.inicio)}`}</p>
                <p>{`Duración: ${h.minutos ?? 0} min`}</p>
                <p>{`Importe: ${formatEuros(h.totalCent)}`}</p>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>
    </main>
  );
}
