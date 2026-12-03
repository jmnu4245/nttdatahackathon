import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

const T0 = new Date("2026-12-01T10:00:00Z");

type P = {
  id: string;
  codigo: string;
  usuario: string;
  vehiculo?: string;
  inicio: string;
  fin: string | null;
  minutos?: number | null;
  estado?: "EN_CURSO" | "FINALIZADO";
  excedido?: number;
  importe?: number | null;
  recargo?: number | null;
  bono?: string | null;
  destino?: string | null;
};

describe("HU-307 Consulta de «Mi cuenta» (API)", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;

  function insertarPrestamo(p: P) {
    const estado = p.estado ?? "FINALIZADO";
    db.prepare(
      `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
        inicio, fin, minutos, estado, excedido, importe_cent, recargo_cent, bono_aplicado, sin_cobro)
       VALUES (?, ?, ?, ?, 'ST-01', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    ).run(
      p.id,
      p.codigo,
      p.vehiculo ?? "B-001",
      p.usuario,
      estado === "FINALIZADO" ? (p.destino ?? "ST-01") : null,
      p.inicio,
      p.fin,
      p.minutos ?? (estado === "FINALIZADO" ? 30 : null),
      estado,
      p.excedido ?? 0,
      p.importe ?? null,
      p.recargo ?? null,
      p.bono ?? null,
    );
  }

  function cuenta(actual: string, objetivo: string) {
    return request(app).get(`/api/usuarios/${objetivo}/cuenta`).set("X-User-Id", actual);
  }

  function setBloqueo(usuario: string, iso: string | null) {
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = ?").run(iso, usuario);
  }

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  it("[HU-307] CA1 Cuenta de usuario sin actividad", async () => {
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.bono).toBeNull();
    expect(res.body.viajeEnCurso).toBeNull();
    expect(res.body.bloqueo).toBeNull();
    expect(res.body.pagadoHoyCent).toBe(0);
    expect(res.body.topeDiarioCent).toBe(600);
    expect(res.body.historial).toEqual([]);
    expect(res.body.excesos30dias).toBe(0);
  });

  it("[HU-307] CA2 Cuenta con bono", async () => {
    const res = await cuenta("u2", "u2");
    expect(res.status).toBe(200);
    expect(res.body.bono).toEqual({ tipo: "PLUS", desde: "2026-11-15", hasta: "2026-12-14" });
  });

  it("[HU-307] CA2 [borde] bono que termina hoy sigue vigente", async () => {
    db.prepare("INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)").run(
      "t-b1",
      "u1",
      "BASICO",
      "2026-11-02",
      "2026-12-01",
    );
    const res = await cuenta("u1", "u1");
    expect(res.body.bono).toEqual({ tipo: "BASICO", desde: "2026-11-02", hasta: "2026-12-01" });
  });

  it("[HU-307] CA3 Bono caducado no se muestra como vigente", async () => {
    const res = await cuenta("u3", "u3");
    expect(res.status).toBe(200);
    expect(res.body.bono).toBeNull();
  });

  it("[HU-307] CA3 [borde] bono futuro no se muestra hasta que empiece", async () => {
    db.prepare("INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)").run(
      "t-b2",
      "u1",
      "PLUS",
      "2026-12-02",
      "2026-12-31",
    );
    const res = await cuenta("u1", "u1");
    expect(res.body.bono).toBeNull();
  });

  it("[HU-307] CA4 Bloqueo con fecha de fin", async () => {
    clock.set(new Date("2026-11-25T10:00:00Z"));
    const res = await cuenta("u3", "u3");
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).toEqual({ hasta: "2026-11-27T13:30:00.000Z" });
  });

  it("[HU-307] CA4 [borde] bloqueo que termina exactamente ahora ya no está activo", async () => {
    clock.set(new Date("2026-11-27T13:30:00.000Z"));
    const res = await cuenta("u3", "u3");
    expect(res.body.bloqueo).toBeNull();
  });

  it("[HU-307] CA5 Sin bloqueo", async () => {
    const res = await cuenta("u3", "u3");
    expect(res.status).toBe(200);
    expect(res.body.bloqueo).toBeNull();
  });

  it("[HU-307] CA6 Total pagado hoy", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-12-01T07:00:00.000Z", fin: "2026-12-01T07:40:00.000Z", importe: 300 });
    insertarPrestamo({ id: "t2", codigo: "BC-T002", usuario: "u1", inicio: "2026-12-01T08:00:00.000Z", fin: "2026-12-01T08:40:00.000Z", importe: 200 });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.pagadoHoyCent).toBe(500);
    expect(res.body.topeDiarioCent).toBe(600);
  });

  it("[HU-307] CA6 [borde] el día es el de Madrid: 00:30 Madrid (23:30Z del día anterior) cuenta hoy", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-11-30T23:00:00.000Z", fin: "2026-11-30T23:30:00.000Z", importe: 250 });
    const res = await cuenta("u1", "u1");
    expect(res.body.pagadoHoyCent).toBe(250);
  });

  it("[HU-307] CA7 Exceso de uso en los últimos 30 días", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-11-21T09:00:00.000Z", fin: "2026-11-21T13:30:00.000Z", minutos: 270, excedido: 1, importe: 0, recargo: 500 });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.excesos30dias).toBe(1);
  });

  it("[HU-307] CA7 [borde] exceso a exactamente 30 días cuenta; 1 ms antes no", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-11-01T05:00:00.000Z", fin: "2026-11-01T10:00:00.000Z", minutos: 300, excedido: 1, importe: 0, recargo: 500 });
    insertarPrestamo({ id: "t2", codigo: "BC-T002", usuario: "u2", inicio: "2026-11-01T05:00:00.000Z", fin: "2026-11-01T09:59:59.999Z", minutos: 300, excedido: 1, importe: 0, recargo: 500 });
    const a = await cuenta("u1", "u1");
    const b = await cuenta("u2", "u2");
    expect(a.body.excesos30dias).toBe(1);
    expect(b.body.excesos30dias).toBe(0);
  });

  it("[HU-307] CA8 Viaje en curso", async () => {
    insertarPrestamo({ id: "t-curso", codigo: "BC-T900", usuario: "u1", vehiculo: "B-002", inicio: "2026-12-01T09:30:00.000Z", fin: null, estado: "EN_CURSO" });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.viajeEnCurso).toEqual({
      id: "t-curso",
      codigo: "BC-T900",
      vehiculoId: "B-002",
      inicio: "2026-12-01T09:30:00.000Z",
    });
    expect(res.body.historial).toEqual([]);
  });

  it("[HU-307] CA9 Historial con campos y orden", async () => {
    insertarPrestamo({ id: "t-viejo", codigo: "BC-T001", usuario: "u1", vehiculo: "B-001", inicio: "2026-11-20T10:00:00.000Z", fin: "2026-11-20T10:45:00.000Z", minutos: 45, importe: 50, recargo: 0, bono: "BASICO" });
    insertarPrestamo({ id: "t-nuevo", codigo: "BC-T002", usuario: "u1", vehiculo: "B-002", inicio: "2026-11-23T10:00:00.000Z", fin: "2026-11-23T10:20:00.000Z", minutos: 20, importe: 0, recargo: 0 });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.historial.map((h: { id: string }) => h.id)).toEqual(["t-nuevo", "t-viejo"]);
    expect(res.body.historial[1]).toEqual({
      id: "t-viejo",
      codigo: "BC-T001",
      vehiculoId: "B-001",
      estacionOrigenId: "ST-01",
      estacionDestinoId: "ST-01",
      inicio: "2026-11-20T10:00:00.000Z",
      fin: "2026-11-20T10:45:00.000Z",
      minutos: 45,
      importeCent: 50,
      recargoCent: 0,
      totalCent: 50,
      bonoAplicado: "BASICO",
    });
    expect(res.body.historial[0].bonoAplicado).toBeNull();
  });

  it("[HU-307] CA10 Cargos de ayer no cuentan hoy", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-11-30T09:00:00.000Z", fin: "2026-11-30T10:00:00.000Z", importe: 500 });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.pagadoHoyCent).toBe(0);
  });

  it("[HU-307] CA11 Consultar la cuenta de otro", async () => {
    const res = await cuenta("u1", "u2");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
  });

  it("[HU-307] CA12 Usuario del path inexistente", async () => {
    const res = await cuenta("u1", "u99");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
    expect(res.body.historial).toBeUndefined();
    expect(res.body.bono).toBeUndefined();
  });

  it("[HU-307] CA13 Usuario de la cabecera inexistente", async () => {
    const res = await cuenta("u99", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-307] CA13 [borde] cabecera inexistente con :id de otro usuario real también es 422", async () => {
    const res = await cuenta("u99", "u1");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-307] CA14 El recargo no cuenta en el total pagado hoy", async () => {
    insertarPrestamo({ id: "t1", codigo: "BC-T001", usuario: "u1", inicio: "2026-12-01T01:00:00.000Z", fin: "2026-12-01T06:00:00.000Z", minutos: 300, excedido: 1, importe: 300, recargo: 500 });
    const res = await cuenta("u1", "u1");
    expect(res.status).toBe(200);
    expect(res.body.pagadoHoyCent).toBe(300);
    expect(res.body.historial).toHaveLength(1);
    expect(res.body.historial[0].recargoCent).toBe(500);
    expect(res.body.historial[0].totalCent).toBe(800);
  });
});
