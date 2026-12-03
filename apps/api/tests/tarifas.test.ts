import { describe, it, expect } from "vitest";
import request from "supertest";
import type { Database } from "better-sqlite3";
import { at, crearEntorno, devolver, iniciarPrestamo, type Entorno } from "./helpers/e2";
import { tarifaBase } from "../src/domain/tarifas";
import { diaMadrid } from "../src/clock";

let seq = 0;

function bono(db: Database, uid: string, tipo: "BASICO" | "PLUS", desde: string, hasta: string) {
  db.prepare("INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)").run(
    `t-bono-${++seq}`,
    uid,
    tipo,
    desde,
    hasta,
  );
}

/** Préstamo FINALIZADO previo (cargos ya pagados) con `fin` en el instante dado. */
function previo(db: Database, uid: string, fin: Date, importe: number, recargo = 0) {
  const n = ++seq;
  const inicio = new Date(fin.getTime() - 10 * 60_000);
  db.prepare(
    `INSERT INTO prestamos (id, codigo, usuario_id, vehiculo_id, estado, inicio, fin, minutos, excedido,
       estacion_origen_id, estacion_destino_id, importe_cent, recargo_cent, bono_aplicado, sin_cobro)
     VALUES (?, ?, ?, 'B-004', 'FINALIZADO', ?, ?, 10, ?, 'ST-01', 'ST-01', ?, ?, NULL, 0)`,
  ).run(`t-prev-${n}`, `BC-T${String(n).padStart(3, "0")}`, uid, inicio.toISOString(), fin.toISOString(), recargo > 0 ? 1 : 0, importe, recargo);
}

const HOY_FIN_PREVIO = () => at(8, 0);
const PLUS_U2 = (db: Database) => bono(db, "u2", "PLUS", "2026-11-15", "2026-12-14");
const BASICO_U3 = (db: Database) => bono(db, "u3", "BASICO", "2026-11-01", "2026-12-31");

/** Inicia el préstamo (reloj actual del entorno), avanza `ms` y devuelve en ST-05. */
async function viaje(env: Entorno, vid: string, uid: string, ms: number) {
  const p = await iniciarPrestamo(env, vid, uid);
  env.clock.set(new Date(env.clock.now().getTime() + ms));
  const res = await devolver(env.app, p.id, "ST-05", uid);
  expect(res.status).toBe(200);
  return { id: p.id, body: res.body };
}
const min = (n: number) => n * 60_000;

/**
 * Como `viaje`, pero el préstamo EN_CURSO se inserta directamente en la BD con `inicio` = reloj actual
 * (para instantes fuera de 07:00-22:00, donde desbloquear daría 409). Importes y bono en NULL.
 */
async function viajeDirecto(env: Entorno, vid: string, uid: string, ms: number) {
  const n = ++seq;
  const id = `t-curso-${n}`;
  // El bono se fija al desbloquear: el vigente (inclusivo, día Madrid) en el inicio.
  const diaInicio = diaMadrid(env.clock.now());
  const b = env.db
    .prepare("SELECT tipo FROM bonos WHERE usuario_id = ? AND desde <= ? AND hasta >= ? LIMIT 1")
    .get(uid, diaInicio, diaInicio) as { tipo: string } | undefined;
  env.db
    .prepare(
      `INSERT INTO prestamos (id, codigo, usuario_id, vehiculo_id, estado, inicio, excedido, estacion_origen_id,
         importe_cent, recargo_cent, bono_aplicado, sin_cobro)
       VALUES (?, ?, ?, ?, 'EN_CURSO', ?, 0, 'ST-01', NULL, NULL, ?, 0)`,
  ).run(id, `BC-D${String(n).padStart(3, "0")}`, uid, vid, env.clock.now().toISOString(), b ? b.tipo : null);
  env.db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = ?").run(vid);
  env.clock.set(new Date(env.clock.now().getTime() + ms));
  const res = await devolver(env.app, id, "ST-05", uid);
  expect(res.status).toBe(200);
  return { id, body: res.body };
}

function cobro(b: { importeCent: number; recargoCent: number; bonoAplicado: string | null }) {
  return { importeCent: b.importeCent, recargoCent: b.recargoCent, bonoAplicado: b.bonoAplicado };
}

describe("HU-301 Cálculo de la tarifa estándar al devolver", () => {
  it("[HU-301] CA1 Bici gratis en el umbral exacto", async () => {
    const env = crearEntorno(at(9, 0));
    const { id, body } = await viaje(env, "B-001", "u1", min(30));
    expect(cobro(body)).toEqual({ importeCent: 0, recargoCent: 0, bonoAplicado: null });
    expect(body.totalCent).toBe(0);
    const f = env.db.prepare("SELECT importe_cent a, recargo_cent b, bono_aplicado c FROM prestamos WHERE id = ?").get(id);
    expect(f).toEqual({ a: 0, b: 0, c: null });
  });

  it("[HU-301] CA2 Bici, primer bloque", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(31));
    expect(body.importeCent).toBe(50);
  });

  it("[HU-301] CA3 Bici, varios bloques", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(46));
    expect(body.importeCent).toBe(100);
  });

  it("[HU-301] CA4 Frontera de bloque", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(45));
    expect(body.importeCent).toBe(50);
  });

  it("[HU-301] CA5 Segundos se redondean a minuto", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(30) + 1000);
    expect(body.minutos).toBe(31);
    expect(body.importeCent).toBe(50);
  });

  it("[HU-301] CA6 Patinete", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-301] CA7 Patinete de 1 minuto", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "P-002", "u1", min(1));
    expect(body.importeCent).toBe(65);
  });

  it("[HU-301] CA8 Cálculo con reloj inyectable", () => {
    expect(tarifaBase("BICI", 31, null)).toBe(50);
  });

  it("[HU-301] CA9 El cargo se registra en el viaje", async () => {
    const env = crearEntorno(at(9, 0));
    const { id } = await viaje(env, "B-001", "u1", min(31));
    const res = await request(env.app).get(`/api/prestamos/${id}`).set("X-User-Id", "u1");
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.body.importeCent).toBe(50);
    expect(res.body.recargoCent).toBe(0);
    expect(res.body.totalCent).toBe(50);
  });

  it("[HU-301] CA9 [borde] otro usuario no es titular", async () => {
    const env = crearEntorno(at(9, 0));
    const { id } = await viaje(env, "B-001", "u1", min(31));
    const res = await request(env.app).get(`/api/prestamos/${id}`).set("X-User-Id", "u2");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
  });

  it("[HU-301] CA9 [borde] préstamo inexistente es 404 antes que 403", async () => {
    const env = crearEntorno(at(9, 0));
    const res = await request(env.app).get("/api/prestamos/no-existe").set("X-User-Id", "u2");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("PRESTAMO_NO_ENCONTRADO");
  });

  it("[HU-301] CA9 [borde] usuario inexistente", async () => {
    const env = crearEntorno(at(9, 0));
    const { id } = await viaje(env, "B-001", "u1", min(31));
    const res = await request(env.app).get(`/api/prestamos/${id}`).set("X-User-Id", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-301] CA9 [borde] préstamo en curso: importes nulos y total 0", async () => {
    const env = crearEntorno(at(9, 0));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    const res = await request(env.app).get(`/api/prestamos/${p.id}`).set("X-User-Id", "u1");
    expect(res.status).toBe(200);
    expect(res.body.importeCent).toBeNull();
    expect(res.body.recargoCent).toBeNull();
    expect(res.body.totalCent).toBe(0);
  });
});

describe("HU-302 Ventajas de tarifa por bono", () => {
  it("[HU-302] CA1 Bono Plus en bici", async () => {
    const env = crearEntorno(at(9, 0));
    PLUS_U2(env.db);
    const { body } = await viaje(env, "B-001", "u2", min(90));
    expect(cobro(body)).toEqual({ importeCent: 100, recargoCent: 0, bonoAplicado: "PLUS" });
  });

  it("[HU-302] CA2 Bono Plus en patinete", async () => {
    const env = crearEntorno(at(9, 0));
    PLUS_U2(env.db);
    const { body } = await viaje(env, "P-002", "u2", min(10));
    expect(body.importeCent).toBe(100);
    expect(body.bonoAplicado).toBe("PLUS");
  });

  it("[HU-302] CA3 Descuento con .5 hacia arriba", async () => {
    const env = crearEntorno(at(9, 0));
    PLUS_U2(env.db);
    const { body } = await viaje(env, "P-002", "u2", min(3));
    expect(body.importeCent).toBe(48);
  });

  it("[HU-302] CA4 Bono Básico en bici", async () => {
    const env = crearEntorno(at(9, 0));
    BASICO_U3(env.db);
    const { body } = await viaje(env, "B-001", "u3", min(60));
    expect(body.importeCent).toBe(0);
    expect(body.bonoAplicado).toBe("BASICO");
  });

  it("[HU-302] CA5 Bono Básico, bici justo por encima del umbral", async () => {
    const env = crearEntorno(at(9, 0));
    BASICO_U3(env.db);
    const { body } = await viaje(env, "B-001", "u3", min(61));
    expect(body.importeCent).toBe(50);
  });

  it("[HU-302] CA6 Bono Básico no cambia el patinete", async () => {
    const env = crearEntorno(at(9, 0));
    BASICO_U3(env.db);
    const { body } = await viaje(env, "P-002", "u3", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-302] CA7 Bono caducado", async () => {
    const env = crearEntorno(at(9, 0));
    bono(env.db, "u3", "BASICO", "2026-11-01", "2026-11-30");
    const { body } = await viaje(env, "B-001", "u3", min(60));
    expect(cobro(body)).toEqual({ importeCent: 100, recargoCent: 0, bonoAplicado: null });
  });

  it("[HU-302] CA8 Sin bono", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(60));
    expect(cobro(body)).toEqual({ importeCent: 100, recargoCent: 0, bonoAplicado: null });
  });

  it("[HU-302] CA9 Cuenta el bono del inicio, no el de la devolución (caduca durante el viaje)", async () => {
    const env = crearEntorno(at(23, 50, 0, "2026-11-30"));
    bono(env.db, "u3", "BASICO", "2026-11-01", "2026-11-30");
    const { body } = await viajeDirecto(env, "B-001", "u3", min(30));
    expect(body.fin).toBe(at(0, 20, 0, "2026-12-01").toISOString());
    expect(body.bonoAplicado).toBe("BASICO");
  });

  it("[HU-302] CA10 Cuenta el bono del inicio (se contrata durante el viaje)", async () => {
    const env = crearEntorno(at(9, 0));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    const fijado = env.db.prepare("SELECT bono_aplicado b FROM prestamos WHERE id = ?").get(p.id);
    expect(fijado).toEqual({ b: null });
    bono(env.db, "u1", "PLUS", "2026-12-01", "2026-12-30");
    env.clock.set(at(10, 30));
    const res = await devolver(env.app, p.id, "ST-05", "u1");
    expect(res.status).toBe(200);
    expect(res.body.bonoAplicado).toBeNull();
    // 90 min en bici sin bono: 30 gratis + 4 tramos de 15 min a 50 c
    expect(res.body.importeCent).toBe(200);
  });

  const inicios: Array<[string, Date, string | null]> = [
    ["inicio el primer día 00:00", at(0, 0, 0, "2026-11-15"), "PLUS"],
    ["inicio el último día 23:59", at(23, 59, 0, "2026-12-14"), "PLUS"],
    ["inicio el día anterior 23:59", at(23, 59, 0, "2026-11-14"), null],
    ["inicio el día posterior 00:00", at(0, 0, 0, "2026-12-15"), null],
  ];
  for (const [titulo, inicio, esperado] of inicios) {
    it(`[HU-302] CA11 Límites de vigencia inclusivos (${titulo})`, async () => {
      const env = crearEntorno(inicio);
      bono(env.db, "u2", "PLUS", "2026-11-15", "2026-12-14");
      const { body } = await viajeDirecto(env, "B-001", "u2", min(10));
      expect(body.bonoAplicado).toBe(esperado);
    });
  }
});

describe("HU-303 Tope diario de tarifas", () => {
  it("[HU-303] CA1 Viaje limitado a lo que falta", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 500);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(100);
  });

  it("[HU-303] CA2 Tope ya alcanzado", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 600);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(0);
  });

  it("[HU-303] CA3 Justo hasta el tope (valor frontera)", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 400);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-303] CA4 Un céntimo por debajo del tope", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 599);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(1);
  });

  it("[HU-303] CA5 El día es el de la devolución", async () => {
    const env = crearEntorno(at(23, 50, 0, "2026-11-30"));
    previo(env.db, "u1", at(20, 0, 0, "2026-11-30"), 500);
    const { body } = await viajeDirecto(env, "P-002", "u1", min(30));
    expect(body.fin).toBe(at(0, 20, 0, "2026-12-01").toISOString());
    expect(body.importeCent).toBe(500);
  });

  it("[HU-303] CA6 El tope es por usuario", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u2", HOY_FIN_PREVIO(), 600);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-303] CA7 El recargo no cuenta para el tope", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 300, 500);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-303] CA8 Tope aplicado después del bono", async () => {
    const env = crearEntorno(at(9, 0));
    PLUS_U2(env.db);
    previo(env.db, "u2", HOY_FIN_PREVIO(), 550);
    const { body } = await viaje(env, "P-002", "u2", min(10));
    expect(body.importeCent).toBe(50);
  });

  it("[HU-303] CA5 [borde] cargos del día anterior no cuentan", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", at(23, 59, 0, "2026-11-30"), 600);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });
});

describe("HU-304 Recargo por exceso de uso (más de 4 h)", () => {
  it("[HU-304] CA1 Recargo con tope diario", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(260));
    expect(body.excedido).toBe(true);
    expect(body.importeCent).toBe(600);
    expect(body.recargoCent).toBe(500);
    expect(body.totalCent).toBe(1100);
  });

  it("[HU-304] CA2 Exactamente 4 h no es exceso", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(240));
    expect(body.excedido).toBe(false);
    expect(body.recargoCent).toBe(0);
    expect(body.importeCent).toBe(600);
  });

  it("[HU-304] CA3 Un segundo por encima de 4 h", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(240) + 1000);
    expect(body.excedido).toBe(true);
    expect(body.recargoCent).toBe(500);
  });

  it("[HU-304] CA4 El recargo no cuenta para el tope", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 0, 500);
    const { body } = await viaje(env, "P-002", "u1", min(10));
    expect(body.importeCent).toBe(200);
  });

  it("[HU-304] CA5 El recargo se aplica con tope ya alcanzado", async () => {
    const env = crearEntorno(at(9, 0));
    previo(env.db, "u1", HOY_FIN_PREVIO(), 600);
    const { body } = await viaje(env, "B-001", "u1", min(300));
    expect(body.importeCent).toBe(0);
    expect(body.recargoCent).toBe(500);
    expect(body.totalCent).toBe(500);
  });

  it("[HU-304] CA6 Préstamo no excedido", async () => {
    const env = crearEntorno(at(9, 0));
    const { body } = await viaje(env, "B-001", "u1", min(31));
    expect(body.recargoCent).toBe(0);
  });

  it("[HU-304] CA7 El bono no elimina el recargo", async () => {
    const env = crearEntorno(at(9, 0));
    PLUS_U2(env.db);
    const { body } = await viaje(env, "P-002", "u2", min(250));
    expect(body.recargoCent).toBe(500);
  });

  it("[HU-304] CA8 Incidencia GRAVE en el viaje en curso (E4 R7)", async () => {
    const env = crearEntorno(at(9, 0));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.db.prepare("UPDATE prestamos SET sin_cobro = 1 WHERE id = ?").run(p.id);
    env.clock.set(new Date(at(9, 0).getTime() + min(300)));
    const res = await devolver(env.app, p.id, "ST-05", "u1");
    expect(res.status).toBe(200);
    expect(res.body.importeCent).toBe(0);
    expect(res.body.recargoCent).toBe(0);
    expect(res.body.excedido).toBe(false);
  });
});
