import { Router } from "express";
import type Database from "better-sqlite3";
import { z } from "zod";
import { parse } from "../validate";
import { esBateriaBaja, esReservable, type EstadoVehiculo, type TipoVehiculo, type VehiculoDto } from "../domain/vehiculos";
import { filtrarVehiculos } from "../domain/filtros";

interface VehiculoFila {
  id: string;
  tipo: TipoVehiculo;
  estacion_id: string | null;
  estado: EstadoVehiculo;
  bateria: number | null;
}

const consultaSchema = z.object({
  tipo: z.enum(["BICI", "PATINETE"]).optional(),
  estacionId: z.string().optional(),
  soloDisponibles: z.enum(["true", "false"]).optional(),
  bateriaMin: z
    .string()
    .regex(/^\d+$/)
    .refine((s) => Number(s) <= 100)
    .optional(),
});

export function vehiculosRouter(db: Database.Database): Router {
  const router = Router();

  // Vehículos sin estación (EN_USO) o en estaciones activas. Los de estaciones inactivas nunca se devuelven (R5).
  const vehiculosVisibles = db.prepare<[], VehiculoFila>(
    `SELECT v.id, v.tipo, v.estacion_id, v.estado, v.bateria
       FROM vehiculos v
       LEFT JOIN estaciones e ON e.id = v.estacion_id
      WHERE v.estacion_id IS NULL OR e.activa = 1`,
  );

  router.get("/vehiculos", (req, res) => {
    const consulta = parse(consultaSchema, req.query);

    const vehiculos: VehiculoDto[] = vehiculosVisibles.all().map((v) => ({
      id: v.id,
      tipo: v.tipo,
      estacionId: v.estacion_id,
      estado: v.estado,
      bateria: v.bateria,
      reservable: esReservable(v),
      bateriaBaja: esBateriaBaja(v),
    }));

    const resultado = filtrarVehiculos(vehiculos, {
      tipo: consulta.tipo,
      estacionId: consulta.estacionId,
      soloDisponibles: consulta.soloDisponibles === "true",
      bateriaMin: consulta.bateriaMin !== undefined ? Number(consulta.bateriaMin) : undefined,
    });

    res.json(resultado);
  });

  return router;
}
