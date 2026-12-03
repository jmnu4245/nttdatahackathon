/**
 * Reglas de reservas y préstamos (HU-200 a HU-206). Funciones puras:
 * el reloj entra como `now: Date`; sin BD ni lecturas del reloj del sistema.
 */

import { AppError } from "../errors";
import { esBateriaBaja, type EstadoVehiculo, type TipoVehiculo } from "./vehiculos";

/** Ventana de reserva: 10 minutos (HU-200). */
export const MINUTOS_RESERVA = 10;

/** Préstamo excedido: duración real estrictamente mayor que 4 h (HU-206). */
const CUATRO_HORAS_MS = 4 * 60 * 60 * 1000;

/** Horario de servicio: 07:00:00 a 22:00:00 inclusivo, hora de Madrid (HU-200). */
const APERTURA_MS = 7 * 60 * 60 * 1000;
const CIERRE_MS = 22 * 60 * 60 * 1000;

const ALFABETO_CODIGO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const formatoMadrid = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Madrid",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/**
 * Reserva tal como la usan las reglas (`expiraEn = creadaEn + 10 min`).
 * Fechas en ISO 8601 UTC (`Date.prototype.toISOString()`).
 */
export interface Reserva {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  creadaEn: string;
  expiraEn: string;
  estado: "ACTIVA" | "CONSUMIDA" | "CADUCADA";
}

/** Vehículo con los campos que necesitan las reglas de acceso. */
export interface VehiculoAcceso {
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  bateria: number | null;
}

export interface ContextoAcceso {
  now: Date;
  vehiculo: VehiculoAcceso;
  usuarioId: string;
  /** El usuario está bloqueado (E3, `usuarios.bloqueado_hasta > now`). */
  bloqueado: boolean;
  /**
   * El usuario tiene un préstamo EN_CURSO o una reserva ACTIVA vigente.
   * Quien llama no marca como activa una reserva con `now > expiraEn`.
   */
  tieneActivo: boolean;
  /** Reserva más reciente del usuario sobre este vehículo, o null. */
  reservaPropia: Reserva | null;
  accion: "reservar" | "desbloquear";
}

/** Milisegundos de día en Madrid para `now` (con precisión de ms). */
function msDelDiaMadrid(now: Date): number {
  const partes = formatoMadrid.formatToParts(now);
  const valor = (tipo: "hour" | "minute" | "second"): number =>
    Number(partes.find((p) => p.type === tipo)?.value ?? "0");
  return (
    ((valor("hour") * 60 + valor("minute")) * 60 + valor("second")) * 1000 +
    now.getUTCMilliseconds()
  );
}

/** true si `now` está entre 07:00:00 y 22:00:00 inclusive, hora de Madrid. */
export function dentroDeHorario(now: Date): boolean {
  const ms = msDelDiaMadrid(now);
  return ms >= APERTURA_MS && ms <= CIERRE_MS;
}

/** Reserva con `now > expiraEn`. Válida mientras `now <= expiraEn`. */
function reservaVencida(reserva: Reserva, now: Date): boolean {
  return now.getTime() > Date.parse(reserva.expiraEn);
}

/**
 * Valida si la acción puede seguir. Lanza `AppError` (409) con el primer fallo
 * en el orden R1 FUERA_DE_SERVICIO, R2 VEHICULO_NO_DISPONIBLE, R3 USUARIO_BLOQUEADO,
 * R4 PRESTAMO_ACTIVO, R5 BATERIA_INSUFICIENTE, R6 RESERVA_CADUCADA.
 */
export function validarAcceso(ctx: ContextoAcceso): void {
  const { now, vehiculo, bloqueado, tieneActivo, reservaPropia, accion } = ctx;

  // R1: horario de servicio.
  if (!dentroDeHorario(now)) {
    throw new AppError(
      "FUERA_DE_SERVICIO",
      "Fuera del horario de servicio (07:00 a 22:00, hora de Madrid).",
    );
  }

  // R2: disponibilidad. Reservar solo admite DISPONIBLE; desbloquear admite
  // además RESERVADO con reserva propia (ACTIVA o caducada, que falla en R6).
  const disponible = vehiculo.estado === "DISPONIBLE";
  const reservadoPorMi =
    vehiculo.estado === "RESERVADO" &&
    accion === "desbloquear" &&
    reservaPropia !== null &&
    reservaPropia.estado === "ACTIVA";
  if (!disponible && !reservadoPorMi) {
    throw new AppError("VEHICULO_NO_DISPONIBLE", "El vehículo no está disponible.");
  }

  // R3: usuario bloqueado.
  if (bloqueado) {
    throw new AppError("USUARIO_BLOQUEADO", "Tu cuenta está bloqueada temporalmente.");
  }

  // R4: un único préstamo o reserva activa por usuario.
  if (tieneActivo) {
    throw new AppError(
      "PRESTAMO_ACTIVO",
      "Ya tienes un préstamo en curso o una reserva activa.",
    );
  }

  // R5: batería mínima del patinete (bicis sin batería, no aplica).
  if (esBateriaBaja(vehiculo)) {
    throw new AppError(
      "BATERIA_INSUFICIENTE",
      "La batería del patinete es insuficiente (mínimo 20 %).",
    );
  }

  // R6: reserva propia caducada (sin procesar o ya marcada CADUCADA).
  if (accion === "desbloquear" && reservaPropia !== null) {
    const caducada =
      reservaPropia.estado === "CADUCADA" ||
      (reservaPropia.estado === "ACTIVA" && reservaVencida(reservaPropia, now));
    if (caducada) {
      throw new AppError("RESERVA_CADUCADA", "La reserva ha caducado.");
    }
  }
}

/**
 * Código de préstamo `BC-` + 4 caracteres de `A-Z0-9`. `rnd` devuelve un
 * número en [0, 1), como `Math.random`.
 */
export function generarCodigo(rnd: () => number): string {
  let sufijo = "";
  for (let i = 0; i < 4; i++) {
    const indice = Math.min(
      ALFABETO_CODIGO.length - 1,
      Math.max(0, Math.floor(rnd() * ALFABETO_CODIGO.length)),
    );
    sufijo += ALFABETO_CODIGO[indice];
  }
  return `BC-${sufijo}`;
}

/** Minutos facturables: duración real redondeada hacia arriba (HU-204 CA2-CA4). */
export function calcularMinutos(inicio: Date, fin: Date): number {
  return Math.ceil((fin.getTime() - inicio.getTime()) / 60000);
}

/** Excedido si ya lo estaba o la duración real supera 4 h (HU-206). */
export function esExcedido(inicio: Date, fin: Date, yaExcedido: boolean): boolean {
  return yaExcedido || fin.getTime() - inicio.getTime() > CUATRO_HORAS_MS;
}

/**
 * Batería tras el viaje (HU-205): `max(0, b - floor(minutos / 3))` para patinetes
 * con batería conocida; las bicis y los vehículos sin batería devuelven null.
 */
export function bateriaTrasViaje(
  tipo: TipoVehiculo,
  bateria: number | null,
  minutos: number,
): number | null {
  if (tipo !== "PATINETE" || bateria === null) {
    return null;
  }
  return Math.max(0, bateria - Math.floor(minutos / 3));
}
