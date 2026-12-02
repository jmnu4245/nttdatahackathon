import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { AppError } from "../src/errors";
import { errorHandler } from "../src/middleware/errorHandler";
import { parse } from "../src/validate";

const CATALOGO: Array<[string, number]> = [
  ["ESTACION_NO_ENCONTRADA", 404],
  ["VEHICULO_NO_ENCONTRADO", 404],
  ["PRESTAMO_NO_ENCONTRADO", 404],
  ["INCIDENCIA_NO_ENCONTRADA", 404],
  ["RUTA_NO_ENCONTRADA", 404],
  ["PARAMETRO_INVALIDO", 422],
  ["USUARIO_NO_ENCONTRADO", 422],
  ["FECHA_NO_PERMITIDA", 422],
  ["DESCRIPCION_INVALIDA", 422],
  ["TIPO_NO_APLICABLE", 422],
  ["VEHICULO_NO_DISPONIBLE", 409],
  ["PRESTAMO_ACTIVO", 409],
  ["BATERIA_INSUFICIENTE", 409],
  ["RESERVA_CADUCADA", 409],
  ["FUERA_DE_SERVICIO", 409],
  ["USUARIO_BLOQUEADO", 409],
  ["ESTACION_LLENA", 409],
  ["ESTACION_NO_OPERATIVA", 409],
  ["BONO_YA_ACTIVO", 409],
  ["INCIDENCIA_DUPLICADA", 409],
  ["LIMITE_INCIDENCIAS", 409],
  ["TRANSICION_INVALIDA", 409],
  ["NO_ES_TITULAR", 403],
  ["ROL_NO_AUTORIZADO", 403],
  ["ERROR_INTERNO", 500],
];

function appCon(codigo: string) {
  const app = express();
  app.use(express.json());
  app.get("/api/prueba", () => {
    throw new AppError(codigo as never, "Mensaje de prueba");
  });
  app.use(errorHandler);
  return app;
}

function appValidacion() {
  const app = express();
  app.use(express.json());
  const store: string[] = [];
  app.post("/api/items", (req, _res) => {
    const body = parse(z.object({ nombre: z.string().min(1) }), req.body);
    store.push(body.nombre);
    _res.status(201).json({ total: store.length });
  });
  app.get("/api/items", (_req, res) => {
    res.json(store);
  });
  app.get("/api/estaciones/:id", () => {
    throw new AppError("ESTACION_NO_ENCONTRADA", "La estación no existe");
  });
  app.get("/api/zod", () => {
    z.number().parse("x");
  });
  app.get("/api/boom", () => {
    throw new Error("fallo inesperado");
  });
  app.use(errorHandler);
  return app;
}

describe("HU-102 Contrato de errores de negocio y validación", () => {
  it("[HU-102] CA1 Formato de error de negocio", async () => {
    for (const [code, status] of [
      ["PRESTAMO_ACTIVO", 409],
      ["PARAMETRO_INVALIDO", 422],
      ["PRESTAMO_NO_ENCONTRADO", 404],
      ["NO_ES_TITULAR", 403],
    ] as const) {
      const res = await request(appCon(code)).get("/api/prueba");
      expect(res.status).toBe(status);
      expect(res.headers["content-type"]).toMatch(/json/);
      expect(res.body.code).toBe(code);
      expect(typeof res.body.message).toBe("string");
      expect(res.body.message.length).toBeGreaterThan(0);
    }
  });

  it("[HU-102] CA2 Códigos de la épica tal cual", async () => {
    const res = await request(appCon("VEHICULO_NO_DISPONIBLE")).get("/api/prueba");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-102] CA2 [borde] todo el catálogo mapea a su estado HTTP y conserva el código", () => {
    for (const [code, status] of CATALOGO) {
      const e = new AppError(code as never, "x");
      expect(e.code).toBe(code);
      expect(e.status).toBe(status);
    }
  });

  it("[HU-102] CA3 Entrada inválida", async () => {
    const app = appValidacion();
    const res = await request(app).post("/api/items").send({ nombre: 123 });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    expect(typeof res.body.message).toBe("string");
    const lista = await request(app).get("/api/items");
    expect(lista.body).toEqual([]);
  });

  it("[HU-102] CA3 [borde] parse devuelve el dato válido y lanza AppError PARAMETRO_INVALIDO si no", () => {
    const schema = z.object({ n: z.number() });
    expect(parse(schema, { n: 1 })).toEqual({ n: 1 });
    try {
      parse(schema, { n: "1" });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(AppError);
      expect((e as AppError).code).toBe("PARAMETRO_INVALIDO");
      expect((e as AppError).status).toBe(422);
    }
  });

  it("[HU-102] CA3 [borde] un ZodError sin envolver llega como 422 PARAMETRO_INVALIDO", async () => {
    const res = await request(appValidacion()).get("/api/zod");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-102] CA3 [borde] error inesperado es 500 ERROR_INTERNO con { code, message }", async () => {
    const res = await request(appValidacion()).get("/api/boom");
    expect(res.status).toBe(500);
    expect(res.body.code).toBe("ERROR_INTERNO");
    expect(typeof res.body.message).toBe("string");
  });

  it("[HU-102] CA4 Mensajes en castellano", async () => {
    const res = await request(appValidacion()).post("/api/items").send({});
    expect(res.status).toBe(422);
    expect(typeof res.body.message).toBe("string");
    expect(res.body.message.length).toBeGreaterThan(0);
    // el mensaje no debe ser el texto por defecto en inglés de zod
    expect(res.body.message).not.toMatch(/Invalid input|expected string|Required/i);
    const interno = await request(appValidacion()).get("/api/boom");
    expect(interno.body.message).not.toMatch(/fallo inesperado/);
    expect(interno.body.message).not.toMatch(/\b(internal|unexpected|server)\b/i);
  });

  it("[HU-102] CA5 Recurso inexistente", async () => {
    const res = await request(appValidacion()).get("/api/estaciones/ST-99");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("ESTACION_NO_ENCONTRADA");
    expect(typeof res.body.message).toBe("string");
  });

  it("[HU-102] CA5 [borde] VEHICULO, PRESTAMO e INCIDENCIA no encontrados son 404", async () => {
    for (const code of [
      "VEHICULO_NO_ENCONTRADO",
      "PRESTAMO_NO_ENCONTRADO",
      "INCIDENCIA_NO_ENCONTRADA",
    ]) {
      const res = await request(appCon(code)).get("/api/prueba");
      expect(res.status).toBe(404);
      expect(res.body.code).toBe(code);
    }
  });

  it("[HU-102] CA5 [borde] USUARIO_NO_ENCONTRADO es 422 y no 404", async () => {
    const res = await request(appCon("USUARIO_NO_ENCONTRADO")).get("/api/prueba");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-102] CA6 Permisos", async () => {
    for (const code of ["NO_ES_TITULAR", "ROL_NO_AUTORIZADO"]) {
      const res = await request(appCon(code)).get("/api/prueba");
      expect(res.status).toBe(403);
      expect(res.body.code).toBe(code);
      expect(typeof res.body.message).toBe("string");
    }
  });
});
