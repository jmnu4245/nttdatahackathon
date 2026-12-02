import express, { type Express } from "express";
import type { Database } from "better-sqlite3";
import { systemClock, type Clock } from "./clock";
import { AppError } from "./errors";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(opts: { clock?: Clock; db?: Database } = {}): Express {
  const app = express();

  app.locals.clock = opts.clock ?? systemClock;
  if (opts.db) {
    app.locals.db = opts.db;
  }

  app.use(express.json());

  app.use("/api", (_req, _res, next) => {
    next(new AppError("RUTA_NO_ENCONTRADA", "Ruta no encontrada"));
  });

  app.use(errorHandler);

  return app;
}
