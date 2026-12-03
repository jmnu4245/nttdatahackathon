import { Router } from "express";
import type { Database } from "better-sqlite3";
import { AppError } from "../errors";
import { requireUser } from "../middleware/usuario";
import { contarExcesos30d } from "../domain/penalizaciones";
import { bonoVigente } from "../domain/tarifas";
import { bonosDeUsuario } from "../repo/bonos";
import { bloqueadoHasta } from "../repo/bloqueos";
import { excesosDeUsuario, pagadoHoyCent } from "../repo/cobros";
import {
  prestamoEnCursoDeUsuario,
  prestamosFinalizadosDeUsuario,
} from "../repo/prestamos";

const TOPE_DIARIO_CENT = 600;

/** Mi cuenta (HU-307). Orden: USUARIO_NO_ENCONTRADO (middleware) -> NO_ES_TITULAR. */
export function cuentaRouter(db: Database): Router {
  const router = Router();

  router.get("/usuarios/:id/cuenta", requireUser, (req, res) => {
    const id = req.params.id as string;
    if (req.usuario!.id !== id) {
      throw new AppError("NO_ES_TITULAR", "Solo el titular puede consultar esta cuenta.");
    }

    const now: Date = req.app.locals.clock.now();

    const bono = bonoVigente(bonosDeUsuario(db, id), now);

    const enCurso = prestamoEnCursoDeUsuario(db, id);

    const hasta = bloqueadoHasta(db, id);
    const bloqueo =
      hasta !== null && Date.parse(hasta) > now.getTime() ? { hasta } : null;

    const excesos = excesosDeUsuario(db, id).map((s) => new Date(s));

    const historial = prestamosFinalizadosDeUsuario(db, id).map((p) => ({
      id: p.id,
      codigo: p.codigo,
      vehiculoId: p.vehiculoId,
      estacionOrigenId: p.estacionOrigenId,
      estacionDestinoId: p.estacionDestinoId,
      inicio: p.inicio,
      fin: p.fin,
      minutos: p.minutos,
      importeCent: p.importeCent,
      recargoCent: p.recargoCent,
      totalCent: (p.importeCent ?? 0) + (p.recargoCent ?? 0),
      bonoAplicado: p.bonoAplicado,
    }));

    res.status(200).json({
      bono: bono ? { tipo: bono.tipo, desde: bono.desde, hasta: bono.hasta } : null,
      viajeEnCurso: enCurso
        ? {
            id: enCurso.id,
            codigo: enCurso.codigo,
            vehiculoId: enCurso.vehiculoId,
            inicio: enCurso.inicio,
          }
        : null,
      bloqueo,
      pagadoHoyCent: pagadoHoyCent(db, id, now),
      topeDiarioCent: TOPE_DIARIO_CENT,
      excesos30dias: contarExcesos30d(excesos, now),
      historial,
    });
  });

  return router;
}
