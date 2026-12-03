/** Tipos de reservas y préstamos tal como los devuelve la API (fechas ISO 8601 UTC como string). */

export interface Reserva {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  creadaEn: string;
  expiraEn: string;
  estado: "ACTIVA" | "CONSUMIDA" | "CADUCADA";
}

export interface Prestamo {
  id: string;
  codigo: string;
  vehiculoId: string;
  usuarioId: string;
  estacionOrigenId: string;
  estacionDestinoId: string | null;
  inicio: string;
  fin: string | null;
  minutos: number | null;
  estado: "EN_CURSO" | "FINALIZADO";
  excedido: boolean;
}

/** Respuesta de `POST /api/vehiculos/:id/desbloquear` (201). */
export type PrestamoDesbloqueo = Pick<
  Prestamo,
  "id" | "codigo" | "vehiculoId" | "estacionOrigenId" | "inicio" | "estado"
>;
