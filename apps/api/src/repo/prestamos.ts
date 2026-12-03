/**
 * Repositorio SQLite de reservas y préstamos (HU-200 a HU-206). Síncrono
 * (better-sqlite3). Las escrituras van en `db.transaction`: si lanzan, no
 * queda ningún efecto. Los errores son `AppError`; el repo no valida las
 * reglas R1-R6 (eso es de `validarAcceso`).
 */

import type { Database } from "better-sqlite3";
import { AppError } from "../errors";
import {
  MINUTOS_RESERVA,
  bateriaTrasViaje,
  calcularMinutos,
  esExcedido,
  generarCodigo,
  type Reserva,
} from "../domain/prestamos";
import type { EstadoVehiculo, TipoVehiculo } from "../domain/vehiculos";
import { bonoVigente, calcularCobro, type TipoBono } from "../domain/tarifas";
import { calcularBloqueo } from "../domain/penalizaciones";
import { bonosDeUsuario } from "./bonos";
import { pagadoHoyCent, excesosDeUsuario } from "./cobros";
import { guardarBloqueo } from "./bloqueos";
import { hayGravesSinResolver } from "./incidencias";

export type { Reserva };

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
  importeCent: number | null;
  recargoCent: number | null;
  bonoAplicado: TipoBono | null;
  sinCobro: boolean;
}

export interface VehiculoCargado {
  id: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  bateria: number | null;
  estacionId: string | null;
}

export interface EstacionDevolucion {
  id: string;
  activa: boolean;
  docksLibres: number;
}

/** Intentos máximos para generar un código de préstamo sin colisión. */
const MAX_INTENTOS_CODIGO = 10;

interface FilaReserva {
  id: string;
  vehiculo_id: string;
  usuario_id: string;
  creada_en: string;
  expira_en: string;
  estado: Reserva["estado"];
}

interface FilaPrestamo {
  id: string;
  codigo: string;
  vehiculo_id: string;
  usuario_id: string;
  estacion_origen_id: string;
  estacion_destino_id: string | null;
  inicio: string;
  fin: string | null;
  minutos: number | null;
  estado: Prestamo["estado"];
  excedido: number;
  importe_cent: number | null;
  recargo_cent: number | null;
  bono_aplicado: TipoBono | null;
  sin_cobro: number;
}

interface FilaVehiculo {
  id: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  bateria: number | null;
  estacion_id: string | null;
}

function aReserva(f: FilaReserva): Reserva {
  return {
    id: f.id,
    vehiculoId: f.vehiculo_id,
    usuarioId: f.usuario_id,
    creadaEn: f.creada_en,
    expiraEn: f.expira_en,
    estado: f.estado,
  };
}

function aPrestamo(f: FilaPrestamo): Prestamo {
  return {
    id: f.id,
    codigo: f.codigo,
    vehiculoId: f.vehiculo_id,
    usuarioId: f.usuario_id,
    estacionOrigenId: f.estacion_origen_id,
    estacionDestinoId: f.estacion_destino_id,
    inicio: f.inicio,
    fin: f.fin,
    minutos: f.minutos,
    estado: f.estado,
    excedido: f.excedido === 1,
    importeCent: f.importe_cent,
    recargoCent: f.recargo_cent,
    bonoAplicado: f.bono_aplicado,
    sinCobro: f.sin_cobro === 1,
  };
}

/** Lectura de un vehículo, o null si no existe. */
export function cargarVehiculo(db: Database, vehiculoId: string): VehiculoCargado | null {
  const f = db
    .prepare<[string], FilaVehiculo>(
      "SELECT id, tipo, estado, bateria, estacion_id FROM vehiculos WHERE id = ?",
    )
    .get(vehiculoId);
  if (!f) return null;
  return {
    id: f.id,
    tipo: f.tipo,
    estado: f.estado,
    bateria: f.bateria,
    estacionId: f.estacion_id,
  };
}

/** Reserva ACTIVA del usuario, sin filtrar por vigencia. */
export function reservaActivaDeUsuario(db: Database, usuarioId: string): Reserva | null {
  const f = db
    .prepare<[string], FilaReserva>(
      `SELECT id, vehiculo_id, usuario_id, creada_en, expira_en, estado
         FROM reservas
        WHERE usuario_id = ? AND estado = 'ACTIVA'
        ORDER BY creada_en DESC, rowid DESC
        LIMIT 1`,
    )
    .get(usuarioId);
  return f ? aReserva(f) : null;
}

/** Reserva más reciente del usuario sobre el vehículo, de cualquier estado. */
export function reservaDeVehiculo(
  db: Database,
  vehiculoId: string,
  usuarioId: string,
): Reserva | null {
  const f = db
    .prepare<[string, string], FilaReserva>(
      `SELECT id, vehiculo_id, usuario_id, creada_en, expira_en, estado
         FROM reservas
        WHERE vehiculo_id = ? AND usuario_id = ?
        ORDER BY creada_en DESC, rowid DESC
        LIMIT 1`,
    )
    .get(vehiculoId, usuarioId);
  return f ? aReserva(f) : null;
}

/** Crea una reserva ACTIVA de 10 minutos y pasa el vehículo a RESERVADO. */
export function crearReserva(
  db: Database,
  p: { id: string; vehiculoId: string; usuarioId: string; now: Date },
): Reserva {
  return db.transaction((): Reserva => {
    const creadaEn = p.now.toISOString();
    const expiraEn = new Date(p.now.getTime() + MINUTOS_RESERVA * 60000).toISOString();

    const cambio = db
      .prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = ? AND estado = 'DISPONIBLE'")
      .run(p.vehiculoId);
    if (cambio.changes === 0) {
      throw new AppError("VEHICULO_NO_DISPONIBLE", "El vehículo no está disponible.");
    }

    db.prepare(
      `INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado)
       VALUES (?, ?, ?, ?, ?, 'ACTIVA')`,
    ).run(p.id, p.vehiculoId, p.usuarioId, creadaEn, expiraEn);

    return {
      id: p.id,
      vehiculoId: p.vehiculoId,
      usuarioId: p.usuarioId,
      creadaEn,
      expiraEn,
      estado: "ACTIVA",
    };
  })();
}

/** Préstamo EN_CURSO del usuario, o null. */
export function prestamoEnCursoDeUsuario(db: Database, usuarioId: string): Prestamo | null {
  const f = db
    .prepare<[string], FilaPrestamo>(
      `SELECT * FROM prestamos WHERE usuario_id = ? AND estado = 'EN_CURSO' LIMIT 1`,
    )
    .get(usuarioId);
  return f ? aPrestamo(f) : null;
}

/** Préstamo por id interno, o null. */
export function prestamoPorId(db: Database, id: string): Prestamo | null {
  const f = db.prepare<[string], FilaPrestamo>("SELECT * FROM prestamos WHERE id = ?").get(id);
  return f ? aPrestamo(f) : null;
}

/** Préstamos FINALIZADO del usuario, más reciente primero (por `inicio`, luego rowid). */
export function prestamosFinalizadosDeUsuario(db: Database, usuarioId: string): Prestamo[] {
  return db
    .prepare<[string], FilaPrestamo>(
      `SELECT * FROM prestamos
        WHERE usuario_id = ? AND estado = 'FINALIZADO'
        ORDER BY inicio DESC, rowid DESC`,
    )
    .all(usuarioId)
    .map(aPrestamo);
}

/**
 * Crea un préstamo EN_CURSO: vehículo a EN_USO sin estación, reserva ACTIVA del
 * usuario sobre ese vehículo a CONSUMIDA (si existe). Reintenta el código ante
 * colisión UNIQUE.
 */
export function crearPrestamo(
  db: Database,
  p: { id: string; vehiculoId: string; usuarioId: string; now: Date; rnd: () => number },
): Prestamo {
  return db.transaction((): Prestamo => {
    const vehiculo = cargarVehiculo(db, p.vehiculoId);
    if (!vehiculo) {
      throw new AppError("VEHICULO_NO_ENCONTRADO", "El vehículo no existe.");
    }
    if (vehiculo.estacionId === null) {
      throw new AppError("ERROR_INTERNO", "El vehículo no tiene estación de origen.");
    }

    const inicio = p.now.toISOString();
    // Bono fijado al desbloquear (HU-302 CA9-CA11): vigencia evaluada en `p.now`.
    const bono = bonoVigente(bonosDeUsuario(db, p.usuarioId), p.now)?.tipo ?? null;
    const insertar = db.prepare(
      `INSERT INTO prestamos
         (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
          inicio, fin, minutos, estado, excedido, bono_aplicado)
       VALUES (?, ?, ?, ?, ?, NULL, ?, NULL, NULL, 'EN_CURSO', 0, ?)`,
    );

    let insertado = false;
    for (let intento = 0; intento < MAX_INTENTOS_CODIGO && !insertado; intento++) {
      const codigo = generarCodigo(p.rnd);
      try {
        insertar.run(
          p.id,
          codigo,
          p.vehiculoId,
          p.usuarioId,
          vehiculo.estacionId,
          inicio,
          bono,
        );
        insertado = true;
      } catch (err) {
        if (!(err instanceof Error) || (err as { code?: string }).code !== "SQLITE_CONSTRAINT_UNIQUE") {
          throw err;
        }
      }
    }
    if (!insertado) {
      throw new AppError("ERROR_INTERNO", "No se pudo generar un código de préstamo único.");
    }

    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(
      p.vehiculoId,
    );
    db.prepare(
      "UPDATE reservas SET estado = 'CONSUMIDA' WHERE usuario_id = ? AND vehiculo_id = ? AND estado = 'ACTIVA'",
    ).run(p.usuarioId, p.vehiculoId);

    return aPrestamo(
      db.prepare<[string], FilaPrestamo>("SELECT * FROM prestamos WHERE id = ?").get(p.id)!,
    );
  })();
}

/**
 * Finaliza un préstamo EN_CURSO: calcula minutos y excedido, deja el vehículo
 * en la estación de destino (AVERIADO si hay alguna incidencia GRAVE sin
 * resolver sobre él, DISPONIBLE si no; HU-404) y ajusta su batería (patinetes).
 */
export function finalizarPrestamo(
  db: Database,
  p: { prestamoId: string; estacionDestinoId: string; now: Date },
): Prestamo {
  return db.transaction((): Prestamo => {
    const prestamo = db
      .prepare<[string], FilaPrestamo>("SELECT * FROM prestamos WHERE id = ?")
      .get(p.prestamoId);
    if (!prestamo) {
      throw new AppError("PRESTAMO_NO_ENCONTRADO", "El préstamo no existe.");
    }
    if (prestamo.estado !== "EN_CURSO") {
      throw new AppError("PRESTAMO_YA_FINALIZADO", "El préstamo ya está finalizado.");
    }

    const vehiculo = cargarVehiculo(db, prestamo.vehiculo_id);
    if (!vehiculo) {
      throw new AppError("ERROR_INTERNO", "El vehículo del préstamo no existe.");
    }

    const inicio = new Date(prestamo.inicio);
    const minutos = calcularMinutos(inicio, p.now);
    const sinCobro = prestamo.sin_cobro === 1;
    const excedido = sinCobro ? false : esExcedido(inicio, p.now, prestamo.excedido === 1);
    // Bono fijado al desbloquear en crearPrestamo (no se recalcula al devolver).
    const bono = prestamo.bono_aplicado;
    const pagado = pagadoHoyCent(db, prestamo.usuario_id, p.now);
    const { importeCent, recargoCent } = calcularCobro({
      tipo: vehiculo.tipo,
      minutos,
      bono,
      pagadoHoyCent: pagado,
      excedido,
      sinCobro,
    });

    db.prepare(
      `UPDATE prestamos
          SET estado = 'FINALIZADO', fin = ?, minutos = ?, estacion_destino_id = ?, excedido = ?,
              importe_cent = ?, recargo_cent = ?
        WHERE id = ?`,
    ).run(
      p.now.toISOString(),
      minutos,
      p.estacionDestinoId,
      excedido ? 1 : 0,
      importeCent,
      recargoCent,
      p.prestamoId,
    );

    if (excedido) {
      const hasta = calcularBloqueo(
        excesosDeUsuario(db, prestamo.usuario_id).map((s) => new Date(s)),
      );
      if (hasta !== null) guardarBloqueo(db, prestamo.usuario_id, hasta);
    }

    // HU-404: si queda alguna incidencia GRAVE sin resolver sobre el vehículo
    // (de cualquier usuario), la devolución lo deja AVERIADO; si no, DISPONIBLE.
    const estadoTrasDevolver: EstadoVehiculo = hayGravesSinResolver(db, vehiculo.id)
      ? "AVERIADO"
      : "DISPONIBLE";
    db.prepare("UPDATE vehiculos SET estado = ?, estacion_id = ? WHERE id = ?").run(
      estadoTrasDevolver,
      p.estacionDestinoId,
      vehiculo.id,
    );
    const bateria = bateriaTrasViaje(vehiculo.tipo, vehiculo.bateria, minutos);
    if (bateria !== null) {
      db.prepare("UPDATE vehiculos SET bateria = ? WHERE id = ?").run(bateria, vehiculo.id);
    }

    return aPrestamo(
      db.prepare<[string], FilaPrestamo>("SELECT * FROM prestamos WHERE id = ?").get(p.prestamoId)!,
    );
  })();
}

/** Estación para devolver, o null si no existe. `docksLibres` nunca es negativo. */
export function estacionParaDevolucion(
  db: Database,
  estacionId: string,
): EstacionDevolucion | null {
  const estacion = db
    .prepare<[string], { id: string; capacidad: number; activa: number }>(
      "SELECT id, capacidad, activa FROM estaciones WHERE id = ?",
    )
    .get(estacionId);
  if (!estacion) return null;
  const ocupados = db
    .prepare<[string], { n: number }>("SELECT COUNT(*) AS n FROM vehiculos WHERE estacion_id = ?")
    .get(estacionId)!.n;
  return {
    id: estacion.id,
    activa: estacion.activa === 1,
    docksLibres: Math.max(0, estacion.capacidad - ocupados),
  };
}

/**
 * Caduca las reservas ACTIVA con `now > expiraEn`: reserva a CADUCADA y vehículo
 * RESERVADO a DISPONIBLE. Devuelve el número de reservas cambiadas.
 */
export function caducarReservas(db: Database, now: Date): number {
  return db.transaction((): number => {
    const activas = db
      .prepare<[], FilaReserva>(
        "SELECT id, vehiculo_id, usuario_id, creada_en, expira_en, estado FROM reservas WHERE estado = 'ACTIVA'",
      )
      .all();
    let cambiadas = 0;
    for (const reserva of activas) {
      if (!(Date.parse(reserva.expira_en) < now.getTime())) continue;
      db.prepare("UPDATE reservas SET estado = 'CADUCADA' WHERE id = ?").run(reserva.id);
      db.prepare(
        "UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = ? AND estado = 'RESERVADO'",
      ).run(reserva.vehiculo_id);
      cambiadas++;
    }
    return cambiadas;
  })();
}

/**
 * Marca `excedido = 1` en los préstamos EN_CURSO cuya duración hasta `now`
 * supera 4 h. Devuelve el número de préstamos cambiados.
 */
export function marcarExcedidos(db: Database, now: Date): number {
  return db.transaction((): number => {
    const enCurso = db
      .prepare<[], { id: string; inicio: string; usuario_id: string }>(
        "SELECT id, inicio, usuario_id FROM prestamos WHERE estado = 'EN_CURSO' AND excedido = 0 AND sin_cobro = 0",
      )
      .all();
    let cambiados = 0;
    for (const prestamo of enCurso) {
      if (!esExcedido(new Date(prestamo.inicio), now, false)) continue;
      const cambio = db
        .prepare("UPDATE prestamos SET excedido = 1 WHERE id = ?")
        .run(prestamo.id);
      cambiados += cambio.changes;
      const hasta = calcularBloqueo([
        ...excesosDeUsuario(db, prestamo.usuario_id).map((s) => new Date(s)),
        now,
      ]);
      if (hasta !== null) guardarBloqueo(db, prestamo.usuario_id, hasta);
    }
    return cambiados;
  })();
}
