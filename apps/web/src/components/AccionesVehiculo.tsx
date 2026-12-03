import { useState } from "react";
import type { JSX } from "react";
import { apiFetch } from "../api/client";
import { mensajeError } from "../lib/mensajesError";
import type { PrestamoDesbloqueo, Reserva } from "../lib/tiposPrestamos";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { FormularioIncidencia } from "./FormularioIncidencia";

/** Evento que avisa al panel de préstamo en curso de que hay un préstamo nuevo o cambiado. */
export const EVENTO_PRESTAMOS_CAMBIO = "bicicampus:prestamos-cambio";

const MENSAJE_FALLBACK = "No se pudo completar la acción.";

interface Props {
  vehiculo: {
    id: string;
    tipo?: "BICI" | "PATINETE";
    estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";
    reservable: boolean;
    bateriaBaja: boolean;
  };
  onCambio?: () => void;
}

const formatoHora = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

/** Lee el `code` del cuerpo `{ code, message }` de una respuesta fallida. */
async function codigoDe(res: Response): Promise<string> {
  try {
    const cuerpo = (await res.json()) as { code?: unknown };
    return typeof cuerpo.code === "string" ? cuerpo.code : "";
  } catch {
    return "";
  }
}

/** Acciones de reservar (10 min) y desbloquear sobre un vehículo de la ficha de estación (HU-207). */
export function AccionesVehiculo({ vehiculo, onCambio }: Props): JSX.Element {
  const [reserva, setReserva] = useState<Reserva | null>(null);
  const [desbloqueo, setDesbloqueo] = useState<PrestamoDesbloqueo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [reportando, setReportando] = useState(false);

  async function accion(
    ruta: "reservar" | "desbloquear",
    onOk: (cuerpo: unknown) => void,
  ): Promise<void> {
    setOcupado(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/vehiculos/${encodeURIComponent(vehiculo.id)}/${ruta}`, {
        method: "POST",
      });
      if (res.ok) {
        onOk((await res.json()) as unknown);
        onCambio?.();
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

  function reservar(): void {
    void accion("reservar", (cuerpo) => {
      setReserva(cuerpo as Reserva);
      setDesbloqueo(null);
    });
  }

  function desbloquear(): void {
    void accion("desbloquear", (cuerpo) => {
      setDesbloqueo(cuerpo as PrestamoDesbloqueo);
      setReserva(null);
      window.dispatchEvent(new Event(EVENTO_PRESTAMOS_CAMBIO));
    });
  }

  const reservaPropia = reserva !== null;

  return (
    <div>
      <p>Estado: {reservaPropia ? "RESERVADO" : vehiculo.estado}</p>

      {vehiculo.bateriaBaja && <Alerta tipo="error">Batería insuficiente (menos del 20 %).</Alerta>}

      <div className="ui-acciones">
        <Boton
          aria-label="Reservar 10 min"
          disabled={ocupado || !vehiculo.reservable}
          onClick={reservar}
        >
          Reservar 10 min
        </Boton>
        <Boton
          aria-label="Desbloquear"
          disabled={ocupado || (!vehiculo.reservable && !reservaPropia)}
          onClick={desbloquear}
        >
          Desbloquear
        </Boton>
        <Boton variante="secundario" onClick={() => setReportando((abierto) => !abierto)}>
          Reportar incidencia
        </Boton>
      </div>

      {reportando && (
        <FormularioIncidencia
          vehiculo={{ id: vehiculo.id, tipo: vehiculo.tipo }}
          onCerrar={() => setReportando(false)}
        />
      )}

      {reserva && (
        <Alerta tipo="exito">
          Reservado hasta las {formatoHora.format(new Date(reserva.expiraEn))}
        </Alerta>
      )}

      {desbloqueo && (
        <Alerta tipo="exito">Préstamo iniciado. Código: {desbloqueo.codigo}</Alerta>
      )}

      {error && <Alerta tipo="error">{error}</Alerta>}
    </div>
  );
}
