import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors";

const MSG_PARAMETRO_INVALIDO = "Los parámetros indicados no son válidos";
const MSG_ERROR_INTERNO = "Error interno del servidor";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json({ code: err.code, message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(422).json({ code: "PARAMETRO_INVALIDO", message: MSG_PARAMETRO_INVALIDO });
    return;
  }

  res.status(500).json({ code: "ERROR_INTERNO", message: MSG_ERROR_INTERNO });
};
