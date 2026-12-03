import { Router } from "express";
import type Database from "better-sqlite3";
import { AppError } from "../errors";
import { calcularResumen, type EstacionResumen } from "../domain/estaciones";
import { esBateriaBaja, esReservable, type EstadoVehiculo, type TipoVehiculo } from "../domain/vehiculos";

interface EstacionRow {
  id: string;
  nombre: string;
  capacidad: number;
  activa: number;
}

interface VehiculoFilaEstacion {
  id: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  bateria: number | null;
  estacion_id: string | null;
}

/** Estados que ocupan dock (R2). */
const ESTADOS_PRESENTES: ReadonlyArray<EstadoVehiculo> = ["DISPONIBLE", "RESERVADO", "AVERIADO"];

/** Orden castellano: Á como A (HU-002 CA4). */
const coleccion = new Intl.Collator("es");

export function estacionesRouter(db: Database.Database): Router {
  const router = Router();

  const estacionesActivas = db.prepare<[], EstacionRow>(
    "SELECT id, nombre, capacidad, activa FROM estaciones WHERE activa = 1",
  );
  const estacionPorId = db.prepare<[string], EstacionRow>(
    "SELECT id, nombre, capacidad, activa FROM estaciones WHERE id = ?",
  );
  const vehiculosConEstacion = db.prepare<[], VehiculoFilaEstacion>(
    "SELECT id, tipo, estado, bateria, estacion_id FROM vehiculos WHERE estacion_id IS NOT NULL ORDER BY id",
  );
  const vehiculosDeEstacion = db.prepare<[string], VehiculoFilaEstacion>(
    "SELECT id, tipo, estado, bateria, estacion_id FROM vehiculos WHERE estacion_id = ? ORDER BY id",
  );

  router.get("/estaciones", (_req, res) => {
    const porEstacion = new Map<string, VehiculoFilaEstacion[]>();
    for (const v of vehiculosConEstacion.all()) {
      const lista = porEstacion.get(v.estacion_id ?? "") ?? [];
      lista.push(v);
      porEstacion.set(v.estacion_id ?? "", lista);
    }

    const resumen: EstacionResumen[] = estacionesActivas
      .all()
      .map((e) => calcularResumen(e, porEstacion.get(e.id) ?? []))
      .sort((a, b) => coleccion.compare(a.nombre, b.nombre));

    res.json(resumen);
  });

  router.get("/estaciones/:id", (req, res) => {
    const estacion = estacionPorId.get(req.params.id);
    if (!estacion || estacion.activa !== 1) {
      throw new AppError("ESTACION_NO_ENCONTRADA", "La estación indicada no existe o no está activa");
    }

    const presentes = vehiculosDeEstacion
      .all(estacion.id)
      .filter((v) => ESTADOS_PRESENTES.includes(v.estado));

    const vehiculos = presentes.map((v) => ({
      id: v.id,
      tipo: v.tipo,
      estado: v.estado,
      bateria: v.bateria,
      reservable: esReservable(v),
      bateriaBaja: esBateriaBaja(v),
    }));

    res.json({ ...calcularResumen(estacion, presentes), vehiculos });
  });

  return router;
}
