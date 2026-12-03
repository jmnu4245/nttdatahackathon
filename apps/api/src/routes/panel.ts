import { Router } from "express";
import type { Database } from "better-sqlite3";
import { requireRole } from "../middleware/usuario";
import { calcularDisponibilidad, ventana7d } from "../domain/incidencias";
import {
  contarAbiertas,
  contarVehiculos,
  ingresosDelDia,
  topSalidas,
  viajesDelDia,
} from "../repo/panel";

export function panelRouter(db: Database): Router {
  const router = Router();

  router.get("/panel", requireRole("GESTOR"), (req, res) => {
    const now: Date = req.app.locals.clock.now();

    const vehiculos = contarVehiculos(db);
    const { desde, hasta } = ventana7d(now);

    res.json({
      disponibilidadPct: calcularDisponibilidad(
        vehiculos.disponibles,
        vehiculos.total,
        vehiculos.averiados,
      ),
      viajesHoy: viajesDelDia(db, now),
      ingresosHoyCent: ingresosDelDia(db, now),
      incidenciasAbiertas: contarAbiertas(db),
      topEstaciones: topSalidas(db, desde, hasta, 3),
    });
  });

  return router;
}
