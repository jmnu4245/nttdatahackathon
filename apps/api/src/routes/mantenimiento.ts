import { Router } from "express";
import type { Database } from "better-sqlite3";
import { caducarReservas, marcarExcedidos } from "../repo/prestamos";

/** Mantenimiento periódico (sin rol): caducidad de reservas y marcado de excedidos. */
export function mantenimientoRouter(db: Database): Router {
  const router = Router();

  router.post("/mantenimiento/ejecutar", (req, res) => {
    const now: Date = req.app.locals.clock.now();

    const resultado = db.transaction(() => ({
      reservasCaducadas: caducarReservas(db, now),
      prestamosExcedidos: marcarExcedidos(db, now),
    }))();

    res.status(200).json(resultado);
  });

  return router;
}
