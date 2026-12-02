import type { NextFunction, Request, RequestHandler, Response } from "express";
import type Database from "better-sqlite3";
import { AppError } from "../errors";

export type Rol = "USUARIO" | "OPERARIO" | "GESTOR";

export type Usuario = { id: string; nombre: string; rol: Rol };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      usuario?: Usuario | null;
    }
  }
}

/**
 * Identifica al usuario por la cabecera `X-User-Id` (sin contraseña ni token).
 * - Cabecera presente y usuario inexistente → 422 USUARIO_NO_ENCONTRADO.
 * - Cabecera presente y usuario existente → req.usuario = { id, nombre, rol }.
 * - Cabecera ausente → req.usuario = null (endpoints públicos).
 */
export function identificarUsuario(db: Database.Database): RequestHandler {
  const buscar = db.prepare("SELECT id, nombre, rol FROM usuarios WHERE id = ?");

  return (req: Request, _res: Response, next: NextFunction): void => {
    const cabecera = req.get("X-User-Id");
    if (!cabecera) {
      req.usuario = null;
      next();
      return;
    }

    const fila = buscar.get(cabecera) as Usuario | undefined;
    if (!fila) {
      throw new AppError("USUARIO_NO_ENCONTRADO", "El usuario indicado no existe");
    }

    req.usuario = { id: fila.id, nombre: fila.nombre, rol: fila.rol };
    next();
  };
}

/** Exige un usuario identificado; si no lo hay → 422 PARAMETRO_INVALIDO. */
export const requireUser: RequestHandler = (req, _res, next) => {
  if (!req.usuario) {
    throw new AppError("PARAMETRO_INVALIDO", "Se requiere identificar al usuario con la cabecera X-User-Id");
  }
  next();
};

/** Exige que el usuario identificado tenga uno de los roles indicados; si no → 403 ROL_NO_AUTORIZADO. */
export function requireRole(...roles: Rol[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      throw new AppError("ROL_NO_AUTORIZADO", "El rol del usuario no permite esta operación");
    }
    next();
  };
}
