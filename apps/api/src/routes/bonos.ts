import { randomUUID } from "node:crypto";
import { Router } from "express";
import type { Database } from "better-sqlite3";
import { AppError } from "../errors";
import { requireUser } from "../middleware/usuario";
import { validarContratacion } from "../domain/bonos";
import { diaMadrid } from "../domain/tarifas";
import { bonosDeUsuario, crearBono } from "../repo/bonos";

export function bonosRouter(db: Database): Router {
  const router = Router();

  // Contratar un bono (HU-306). Orden: USUARIO_NO_ENCONTRADO (middleware) -> NO_ES_TITULAR -> validación.
  router.post("/usuarios/:id/bonos", requireUser, (req, res) => {
    const id = req.params.id as string;
    if (req.usuario!.id !== id) {
      throw new AppError("NO_ES_TITULAR", "Solo el titular puede contratar bonos para esta cuenta.");
    }

    const cuerpo = (req.body ?? {}) as { tipo?: unknown; desde?: unknown };
    const now: Date = req.app.locals.clock.now();
    const datos = validarContratacion({
      hoy: diaMadrid(now),
      tipo: cuerpo.tipo,
      desde: cuerpo.desde,
      existentes: bonosDeUsuario(db, id),
    });

    const bono = crearBono(db, {
      id: randomUUID(),
      usuarioId: id,
      tipo: datos.tipo,
      desde: datos.desde,
      hasta: datos.hasta,
    });

    res.status(201).json({
      id: bono.id,
      usuarioId: bono.usuarioId,
      tipo: bono.tipo,
      desde: bono.desde,
      hasta: bono.hasta,
    });
  });

  return router;
}
