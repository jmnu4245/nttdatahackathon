import type { ZodType } from "zod";
import { AppError } from "./errors";

export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError("PARAMETRO_INVALIDO", "Los parámetros indicados no son válidos");
  }
  return result.data;
}
