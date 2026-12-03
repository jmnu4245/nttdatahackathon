/** Tipos de la cuenta de usuario tal como los devuelve `GET /api/usuarios/:id/cuenta` (HU-307). */

/** Bono vigente: `desde` y `hasta` son días de calendario `YYYY-MM-DD`, no instantes. */
export interface BonoCuenta {
  tipo: "BASICO" | "PLUS";
  desde: string;
  hasta: string;
}

/** Préstamo en curso dentro de la cuenta. `inicio` es ISO 8601 UTC. */
export interface ViajeEnCursoCuenta {
  id: string;
  codigo: string;
  vehiculoId: string;
  inicio: string;
}

/** Entrada del historial de la cuenta (solo préstamos FINALIZADO, más reciente primero). */
export interface HistorialCuenta {
  id: string;
  codigo: string;
  vehiculoId: string;
  estacionOrigenId: string;
  estacionDestinoId: string | null;
  inicio: string;
  fin: string | null;
  minutos: number | null;
  importeCent: number;
  recargoCent: number;
  totalCent: number;
  bonoAplicado: "BASICO" | "PLUS" | null;
}

/** Cuerpo de `GET /api/usuarios/:id/cuenta`. La cuenta no incluye el nombre del usuario. */
export interface Cuenta {
  bono: BonoCuenta | null;
  viajeEnCurso: ViajeEnCursoCuenta | null;
  bloqueo: { hasta: string } | null;
  pagadoHoyCent: number;
  topeDiarioCent: number;
  excesos30dias: number;
  historial: HistorialCuenta[];
}
