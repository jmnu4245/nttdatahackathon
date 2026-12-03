import express, { type Express } from "express";
import type { Database } from "better-sqlite3";
import { systemClock, type Clock } from "./clock";
import { AppError } from "./errors";
import { errorHandler } from "./middleware/errorHandler";
import { identificarUsuario } from "./middleware/usuario";
import { openDb } from "./db/index";
import { usuariosRouter } from "./routes/usuarios";
import { estacionesRouter } from "./routes/estaciones";
import { vehiculosRouter } from "./routes/vehiculos";
import { vehiculosAccionesRouter } from "./routes/vehiculos-acciones";
import { prestamosRouter } from "./routes/prestamos";
import { mantenimientoRouter } from "./routes/mantenimiento";
import { bonosRouter } from "./routes/bonos";
import { cuentaRouter } from "./routes/cuenta";
import { incidenciasRouter } from "./routes/incidencias";
import { panelRouter } from "./routes/panel";

export function createApp(opts: { clock?: Clock; db?: Database } = {}): Express {
  const app = express();

  const db = opts.db ?? openDb(":memory:");
  app.locals.clock = opts.clock ?? systemClock;
  app.locals.db = db;

  app.use(express.json());
  app.use(identificarUsuario(db));
  app.use("/api", usuariosRouter(db));
  app.use("/api", estacionesRouter(db));
  app.use("/api", vehiculosRouter(db));
  app.use("/api", vehiculosAccionesRouter(db));
  app.use("/api", prestamosRouter(db));
  app.use("/api", bonosRouter(db));
  app.use("/api", cuentaRouter(db));
  app.use("/api", mantenimientoRouter(db));
  app.use("/api", incidenciasRouter(db));
  app.use("/api", panelRouter(db));

  app.use("/api", (_req, _res, next) => {
    next(new AppError("RUTA_NO_ENCONTRADA", "Ruta no encontrada"));
  });

  app.use(errorHandler);

  return app;
}
