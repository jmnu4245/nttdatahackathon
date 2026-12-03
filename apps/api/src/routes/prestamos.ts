import { Router } from "express";
import type { Database } from "better-sqlite3";
import { z } from "zod";
import { AppError } from "../errors";
import { parse } from "../validate";
import { requireUser } from "../middleware/usuario";
import {
  estacionParaDevolucion,
  finalizarPrestamo,
  prestamoEnCursoDeUsuario,
  prestamoPorId,
  type Prestamo,
} from "../repo/prestamos";

const devolverSchema = z.object({
  estacionId: z.string().min(1),
});

/** Añade `totalCent` (importe + recargo) a la respuesta; no se persiste. */
function conTotal(p: Prestamo): Prestamo & { totalCent: number } {
  return { ...p, totalCent: (p.importeCent ?? 0) + (p.recargoCent ?? 0) };
}

export function prestamosRouter(db: Database): Router {
  const router = Router();

  // Registrada antes de cualquier ruta /:id.
  router.get("/prestamos/en-curso", requireUser, (req, res) => {
    res.status(200).json(prestamoEnCursoDeUsuario(db, req.usuario!.id));
  });

  // Consulta de un préstamo del titular (HU-301 CA9). Registrada después de /prestamos/en-curso.
  router.get("/prestamos/:id", requireUser, (req, res) => {
    const prestamo = prestamoPorId(db, req.params.id as string);
    if (!prestamo) {
      throw new AppError("PRESTAMO_NO_ENCONTRADO", "El préstamo indicado no existe.");
    }
    if (prestamo.usuarioId !== req.usuario!.id) {
      throw new AppError("NO_ES_TITULAR", "Solo el titular del préstamo puede consultarlo.");
    }
    res.status(200).json(conTotal(prestamo));
  });

  router.post("/prestamos/:id/devolver", requireUser, (req, res) => {
    const prestamo = prestamoPorId(db, req.params.id as string);
    if (!prestamo) {
      throw new AppError("PRESTAMO_NO_ENCONTRADO", "El préstamo indicado no existe.");
    }
    if (prestamo.estado === "FINALIZADO") {
      throw new AppError("PRESTAMO_YA_FINALIZADO", "El préstamo ya está finalizado.");
    }
    if (prestamo.usuarioId !== req.usuario!.id) {
      throw new AppError("NO_ES_TITULAR", "Solo el titular del préstamo puede devolverlo.");
    }

    const cuerpo = parse(devolverSchema, req.body);

    const estacion = estacionParaDevolucion(db, cuerpo.estacionId);
    if (!estacion || !estacion.activa) {
      throw new AppError("ESTACION_NO_OPERATIVA", "La estación indicada no está operativa.");
    }
    if (estacion.docksLibres === 0) {
      throw new AppError("ESTACION_LLENA", "La estación indicada no tiene docks libres.");
    }

    const now: Date = req.app.locals.clock.now();
    const finalizado = finalizarPrestamo(db, {
      prestamoId: prestamo.id,
      estacionDestinoId: estacion.id,
      now,
    });

    res.status(200).json(conTotal(finalizado));
  });

  return router;
}
