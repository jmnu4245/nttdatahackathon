import { Router } from "express";
import type Database from "better-sqlite3";

export function usuariosRouter(db: Database.Database): Router {
  const router = Router();
  const listar = db.prepare("SELECT id, nombre, rol FROM usuarios ORDER BY id");

  router.get("/usuarios", (_req, res) => {
    res.json(listar.all());
  });

  return router;
}
