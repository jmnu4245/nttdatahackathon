import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

// Martes 1-dic-2026 09:10 Europe/Madrid (UTC+1)
const T0 = new Date("2026-12-01T08:10:00Z");
const DESC = "Descripcion valida";

describe("Reportar incidencias (HU-401 y HU-402)", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  const post = (
    vehiculo: string,
    body: Record<string, unknown>,
    user: string | null = "u1",
  ) => {
    const r = request(app).post(`/api/vehiculos/${vehiculo}/incidencias`);
    if (user !== null) r.set("X-User-Id", user);
    return r.send(body);
  };

  const nuevas = () =>
    (db.prepare("SELECT COUNT(*) AS n FROM incidencias WHERE id != 'INC-001'").get() as { n: number }).n;

  let seq = 0;
  const insertar = (
    usuario: string,
    vehiculo: string,
    tipo: string,
    estado: string,
    creadaEn: string,
  ) => {
    seq += 1;
    const gravedad = tipo === "FRENOS" || tipo === "PINCHAZO" ? "GRAVE" : "LEVE";
    db.prepare(
      "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)",
    ).run(`T-${seq}`, vehiculo, usuario, tipo, gravedad, "Descripcion previa", estado, creadaEn);
  };

  const rellenarHoy = (usuario: string, n: number, creadaEn = "2026-12-01T07:00:00.000Z") => {
    for (let i = 0; i < n; i++) {
      insertar(usuario, `B-0${30 + i}`, "OTRO", "ABIERTA", creadaEn);
    }
  };

  describe("HU-401 Reportar una incidencia", () => {
    it("[HU-401] CA1 Reporte válido leve", async () => {
      db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = 'B-004'").run();
      const res = await post("B-004", { tipo: "LUCES", descripcion: "Luz trasera no enciende" });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        vehiculoId: "B-004",
        tipo: "LUCES",
        gravedad: "LEVE",
        estado: "ABIERTA",
        usuarioId: "u1",
        descripcion: "Luz trasera no enciende",
        creadaEn: "2026-12-01T08:10:00.000Z",
        resueltaEn: null,
      });
      expect(typeof res.body.id).toBe("string");
      const fila = db.prepare("SELECT * FROM incidencias WHERE id = ?").get(res.body.id);
      expect(fila).toMatchObject({ vehiculo_id: "B-004", usuario_id: "u1", estado: "ABIERTA" });
    });

    it("[HU-401] CA2 Reporte válido grave", async () => {
      db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = 'B-003'").run();
      const res = await post("B-003", { tipo: "PINCHAZO", descripcion: "Rueda delantera pinchada" });
      expect(res.status).toBe(201);
      expect(res.body.gravedad).toBe("GRAVE");
      expect(res.body.estado).toBe("ABIERTA");
    });

    const casos: [string, string, string][] = [
      ["FRENOS", "GRAVE", "B-010"],
      ["PINCHAZO", "GRAVE", "B-011"],
      ["BATERIA", "LEVE", "P-001"],
      ["LUCES", "LEVE", "B-012"],
      ["CADENA", "LEVE", "B-013"],
      ["OTRO", "LEVE", "B-014"],
    ];
    for (const [tipo, gravedad, veh] of casos) {
      it(`[HU-401] CA3 Gravedad derivada del tipo (${tipo} -> ${gravedad})`, async () => {
        const res = await post(veh, { tipo, descripcion: DESC });
        expect(res.status).toBe(201);
        expect(res.body.gravedad).toBe(gravedad);
      });
    }

    it("[HU-401] CA4 Descripción demasiado corta", async () => {
      const res = await post("B-005", { tipo: "OTRO", descripcion: "mal" });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("DESCRIPCION_INVALIDA");
      expect(nuevas()).toBe(0);
    });

    for (const [n, esperado] of [
      [4, 422],
      [5, 201],
      [200, 201],
      [201, 422],
    ] as const) {
      it(`[HU-401] CA5 Valores frontera de la descripción (${n} caracteres -> ${esperado})`, async () => {
        const res = await post("B-015", { tipo: "OTRO", descripcion: "a".repeat(n) });
        expect(res.status).toBe(esperado);
        if (esperado === 422) expect(res.body.code).toBe("DESCRIPCION_INVALIDA");
      });
    }

    it("[HU-401] CA5 [borde] la longitud se mide tras recortar y se guarda recortada", async () => {
      const ok = await post("B-015", { tipo: "OTRO", descripcion: "  abcde  " });
      expect(ok.status).toBe(201);
      expect(ok.body.descripcion).toBe("abcde");
      const corta = await post("B-016", { tipo: "OTRO", descripcion: "  abcd  " });
      expect(corta.status).toBe(422);
      expect(corta.body.code).toBe("DESCRIPCION_INVALIDA");
    });

    it("[HU-401] CA6 Descripción ausente o vacía", async () => {
      const sin = await post("B-016", { tipo: "OTRO" });
      expect(sin.status).toBe(422);
      expect(sin.body.code).toBe("DESCRIPCION_INVALIDA");
      const vacia = await post("B-016", { tipo: "OTRO", descripcion: "" });
      expect(vacia.status).toBe(422);
      expect(vacia.body.code).toBe("DESCRIPCION_INVALIDA");
      expect(nuevas()).toBe(0);
    });

    it("[HU-401] CA6 [borde] descripcion que no es texto", async () => {
      const res = await post("B-016", { tipo: "OTRO", descripcion: 12345 });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("DESCRIPCION_INVALIDA");
    });

    it("[HU-401] CA7 Descripción solo con espacios", async () => {
      const res = await post("B-016", { tipo: "OTRO", descripcion: "      " });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("DESCRIPCION_INVALIDA");
      expect(nuevas()).toBe(0);
    });

    it("[HU-401] CA8 BATERIA sobre una bici", async () => {
      const res = await post("B-005", { tipo: "BATERIA", descripcion: DESC });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("TIPO_NO_APLICABLE");
      expect(nuevas()).toBe(0);
    });

    it("[HU-401] CA9 BATERIA sobre un patinete", async () => {
      const res = await post("P-002", { tipo: "BATERIA", descripcion: "No carga la batería" });
      expect(res.status).toBe(201);
      expect(res.body.gravedad).toBe("LEVE");
    });

    it("[HU-401] CA10 Tipo fuera del enum", async () => {
      const res = await post("B-005", { tipo: "RUIDO", descripcion: DESC });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("PARAMETRO_INVALIDO");
      expect(typeof res.body.message).toBe("string");
      expect(nuevas()).toBe(0);
    });

    it("[HU-401] CA10 [borde] tipo ausente", async () => {
      const res = await post("B-005", { descripcion: DESC });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    });

    it("[HU-401] CA11 Vehículo inexistente", async () => {
      const res = await post("X-999", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(404);
      expect(res.body.code).toBe("VEHICULO_NO_ENCONTRADO");
    });

    it("[HU-401] CA11 [borde] vehículo inexistente precede a tipo y descripción inválidos", async () => {
      const res = await post("X-999", { tipo: "RUIDO", descripcion: "x" });
      expect(res.status).toBe(404);
      expect(res.body.code).toBe("VEHICULO_NO_ENCONTRADO");
    });

    it("[HU-401] CA12 Usuario inexistente", async () => {
      const res = await post("B-005", { tipo: "LUCES", descripcion: DESC }, "u99");
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
      expect(nuevas()).toBe(0);
    });

    it("[HU-401] CA12 [borde] usuario inexistente precede a vehículo inexistente", async () => {
      const res = await post("X-999", { tipo: "LUCES", descripcion: DESC }, "u99");
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
    });

    it("[HU-401] CA12 [borde] sin cabecera X-User-Id", async () => {
      const res = await post("B-005", { tipo: "LUCES", descripcion: DESC }, null);
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    });

    it("[HU-401] CA13 Precedencia de validación R1 → R2 → R3 → R4", async () => {
      const res = await post("B-005", { tipo: "BATERIA", descripcion: "abc" });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("DESCRIPCION_INVALIDA");
    });

    it("[HU-401] CA13 [borde] R2 precede a R3 (BATERIA sobre bici ya duplicada)", async () => {
      insertar("u1", "B-005", "BATERIA", "ABIERTA", "2026-12-01T07:00:00.000Z");
      const res = await post("B-005", { tipo: "BATERIA", descripcion: DESC });
      expect(res.status).toBe(422);
      expect(res.body.code).toBe("TIPO_NO_APLICABLE");
    });

    it("[HU-401] CA14 Reportar sobre vehículo AVERIADO", async () => {
      db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'B-006'").run();
      const res = await post("B-006", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-401] CA14 [borde] sobre B-060 (AVERIADO de la semilla)", async () => {
      const res = await post("B-060", { tipo: "CADENA", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it.todo(
      "[HU-401] CA14 [borde] vehículo en estación inactiva permite reportar (columna de inactividad de estaciones no definida en la spec leída)",
    );
  });

  describe("HU-402 Control de duplicados y límite diario", () => {
    it("[HU-402] CA1 Duplicada sin resolver", async () => {
      const a = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(a.status).toBe(201);
      const b = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(b.status).toBe(409);
      expect(b.body.code).toBe("INCIDENCIA_DUPLICADA");
      expect(nuevas()).toBe(1);
    });

    it("[HU-402] CA2 Duplicada con la anterior en reparación", async () => {
      insertar("u1", "B-004", "LUCES", "EN_REPARACION", "2026-12-01T07:00:00.000Z");
      const res = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe("INCIDENCIA_DUPLICADA");
    });

    it("[HU-402] CA3 Misma incidencia ya resuelta", async () => {
      insertar("u1", "B-004", "LUCES", "RESUELTA", "2026-11-30T07:00:00.000Z");
      const res = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA4 Mismo vehículo, tipo distinto", async () => {
      insertar("u1", "B-004", "LUCES", "ABIERTA", "2026-12-01T07:00:00.000Z");
      const res = await post("B-004", { tipo: "CADENA", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA5 Mismo tipo, otro vehículo", async () => {
      insertar("u1", "B-004", "LUCES", "ABIERTA", "2026-12-01T07:00:00.000Z");
      const res = await post("B-007", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA6 Mismo tipo y vehículo, otro usuario", async () => {
      insertar("u1", "B-004", "LUCES", "ABIERTA", "2026-12-01T07:00:00.000Z");
      const res = await post("B-004", { tipo: "LUCES", descripcion: DESC }, "u2");
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA7 Duplicada respecto de la incidencia semilla", async () => {
      const dup = await post("B-060", { tipo: "FRENOS", descripcion: DESC }, "u2");
      expect(dup.status).toBe(409);
      expect(dup.body.code).toBe("INCIDENCIA_DUPLICADA");
      const otro = await post("B-060", { tipo: "FRENOS", descripcion: DESC }, "u1");
      expect(otro.status).toBe(201);
    });

    for (const [previas, esperado] of [
      [4, 201],
      [5, 409],
    ] as const) {
      it(`[HU-402] CA8 Límite de 5 incidencias por usuario y día (${previas} previas -> ${esperado})`, async () => {
        rellenarHoy("u1", previas);
        const res = await post("B-015", { tipo: "OTRO", descripcion: DESC });
        expect(res.status).toBe(esperado);
        if (esperado === 409) expect(res.body.code).toBe("LIMITE_INCIDENCIAS");
      });
    }

    it("[HU-402] CA9 El límite es por usuario", async () => {
      rellenarHoy("u1", 5);
      const res = await post("B-015", { tipo: "OTRO", descripcion: DESC }, "u2");
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA10 El límite se reinicia al día siguiente", async () => {
      rellenarHoy("u1", 5);
      clock.set(new Date("2026-12-01T23:00:00Z")); // 2-dic 00:00 Madrid
      const res = await post("B-015", { tipo: "OTRO", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA10 [borde] 23:59:59 Madrid sigue en el mismo día", async () => {
      rellenarHoy("u1", 5);
      clock.set(new Date("2026-12-01T22:59:59Z"));
      const res = await post("B-015", { tipo: "OTRO", descripcion: DESC });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe("LIMITE_INCIDENCIAS");
    });

    it("[HU-402] CA10 [borde] las creadas a 23:59:59 del día anterior no cuentan", async () => {
      rellenarHoy("u1", 5, "2026-11-30T22:59:59.000Z");
      const res = await post("B-015", { tipo: "OTRO", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA11 Frontera de medianoche", async () => {
      // 5 incidencias desde las 00:00 Madrid hasta las 23:59 del 1-dic
      const horas = [
        "2026-11-30T23:00:00.000Z",
        "2026-12-01T05:00:00.000Z",
        "2026-12-01T10:00:00.000Z",
        "2026-12-01T18:00:00.000Z",
        "2026-12-01T22:59:00.000Z",
      ];
      horas.forEach((h, i) => insertar("u1", `B-0${30 + i}`, "OTRO", "ABIERTA", h));
      clock.set(new Date("2026-12-01T22:59:00Z")); // 23:59 Madrid
      const res = await post("B-015", { tipo: "OTRO", descripcion: DESC });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe("LIMITE_INCIDENCIAS");
    });

    it("[HU-402] CA12 Los reportes rechazados no consumen cupo", async () => {
      rellenarHoy("u1", 4);
      const corta = await post("B-015", { tipo: "OTRO", descripcion: "mal" });
      expect(corta.status).toBe(422);
      const primero = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(primero.status).toBe(201); // quinta del día
      const dup = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(dup.status).toBe(409);
      expect(dup.body.code).toBe("INCIDENCIA_DUPLICADA");
      // el cupo consumido es 5: el siguiente válido ya excede
      const exceso = await post("B-016", { tipo: "OTRO", descripcion: DESC });
      expect(exceso.status).toBe(409);
      expect(exceso.body.code).toBe("LIMITE_INCIDENCIAS");
    });

    it("[HU-402] CA12 [borde] con 4 previas y dos rechazos, el siguiente válido da 201", async () => {
      rellenarHoy("u1", 4);
      insertar("u1", "B-004", "LUCES", "RESUELTA", "2026-11-30T07:00:00.000Z");
      await post("B-015", { tipo: "OTRO", descripcion: "mal" });
      await post("B-015", { tipo: "BATERIA", descripcion: DESC });
      const res = await post("B-016", { tipo: "OTRO", descripcion: DESC });
      expect(res.status).toBe(201);
    });

    it("[HU-402] CA13 Precedencia duplicada frente a límite", async () => {
      rellenarHoy("u1", 4);
      insertar("u1", "B-004", "LUCES", "ABIERTA", "2026-12-01T07:00:00.000Z");
      const res = await post("B-004", { tipo: "LUCES", descripcion: DESC });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe("INCIDENCIA_DUPLICADA");
    });
  });
});
