import { describe, it, expect, beforeEach } from "vitest";
import type { Database } from "better-sqlite3";
import { openDb } from "../../src/db/index";
import {
  cargarVehiculo,
  reservaActivaDeUsuario,
  reservaDeVehiculo,
  crearReserva,
  prestamoEnCursoDeUsuario,
  prestamoPorId,
  crearPrestamo,
  finalizarPrestamo,
  estacionParaDevolucion,
  caducarReservas,
  marcarExcedidos,
} from "../../src/repo/prestamos";
import { estaBloqueado } from "../../src/repo/bloqueos";

const T0 = new Date("2026-12-01T09:10:00.000Z");
const min = (d: Date, m: number) => new Date(d.getTime() + m * 60_000);

function capturar(fn: () => unknown): unknown {
  try {
    fn();
  } catch (e) {
    return e;
  }
  return undefined;
}

describe("Repositorio de reservas, préstamos y bloqueos", () => {
  let db: Database;

  const vehiculo = (id: string) =>
    db.prepare("SELECT estado, estacion_id AS estacionId, bateria FROM vehiculos WHERE id = ?").get(id) as {
      estado: string;
      estacionId: string | null;
      bateria: number | null;
    };
  const nFilas = (tabla: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;
  const estadoReserva = (id: string) =>
    (db.prepare("SELECT estado FROM reservas WHERE id = ?").get(id) as { estado: string }).estado;
  const filaPrestamo = (id: string) =>
    db.prepare("SELECT estado, excedido, fin, minutos FROM prestamos WHERE id = ?").get(id) as {
      estado: string;
      excedido: number;
      fin: string | null;
      minutos: number | null;
    };

  const insReserva = (id: string, veh: string, usu: string, creada: Date, expira: Date, estado = "ACTIVA") =>
    db
      .prepare(
        "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(id, veh, usu, creada.toISOString(), expira.toISOString(), estado);

  const insPrestamo = (id: string, codigo: string, veh: string, usu: string, inicio: Date, excedido = 0) =>
    db
      .prepare(
        "INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado, excedido) VALUES (?, ?, ?, ?, 'ST-01', ?, 'EN_CURSO', ?)",
      )
      .run(id, codigo, veh, usu, inicio.toISOString(), excedido);

  beforeEach(() => {
    db = openDb(":memory:");
    const u = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    u.run("u1", "Laia Ferrer", "USUARIO");
    u.run("u2", "Marc Soler", "USUARIO");
    u.run("u3", "Nerea Climent", "USUARIO");
    const e = db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, ?)");
    e.run("ST-01", "Estación uno", 5, 1);
    e.run("ST-02", "Estación dos", 2, 1);
    e.run("ST-03", "Estación inactiva", 4, 0);
    const v = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)");
    v.run("B-001", "BICI", "ST-01", "DISPONIBLE", null);
    v.run("B-002", "BICI", "ST-01", "DISPONIBLE", null);
    v.run("B-003", "BICI", "ST-01", "DISPONIBLE", null);
    v.run("P-001", "PATINETE", "ST-01", "DISPONIBLE", 50);
    v.run("P-002", "PATINETE", "ST-02", "DISPONIBLE", 80);
  });

  // ---------- lecturas ----------

  it("[HU-201] cargarVehiculo devuelve el vehículo mapeado o null", () => {
    expect(cargarVehiculo(db, "P-001")).toEqual({
      id: "P-001",
      tipo: "PATINETE",
      estado: "DISPONIBLE",
      bateria: 50,
      estacionId: "ST-01",
    });
    expect(cargarVehiculo(db, "B-001")!.bateria).toBeNull();
    expect(cargarVehiculo(db, "B-999")).toBeNull();
  });

  it("[HU-201] reservaActivaDeUsuario no filtra por vigencia y solo mira ACTIVA", () => {
    expect(reservaActivaDeUsuario(db, "u1")).toBeNull();
    insReserva("r0", "B-001", "u1", min(T0, -60), min(T0, -50), "CADUCADA");
    expect(reservaActivaDeUsuario(db, "u1")).toBeNull();
    insReserva("r1", "B-002", "u1", min(T0, -60), min(T0, -50), "ACTIVA");
    const r = reservaActivaDeUsuario(db, "u1")!;
    expect(r.id).toBe("r1");
    expect(r.vehiculoId).toBe("B-002");
    expect(r.usuarioId).toBe("u1");
    expect(r.estado).toBe("ACTIVA");
    expect(r.creadaEn).toBe(min(T0, -60).toISOString());
    expect(r.expiraEn).toBe(min(T0, -50).toISOString());
    expect(reservaActivaDeUsuario(db, "u2")).toBeNull();
  });

  it("[HU-201] reservaDeVehiculo devuelve la más reciente de cualquier estado, con desempate por rowid", () => {
    expect(reservaDeVehiculo(db, "B-001", "u1")).toBeNull();
    insReserva("r1", "B-001", "u1", min(T0, -30), min(T0, -20), "CADUCADA");
    insReserva("r2", "B-001", "u1", min(T0, -10), T0, "CONSUMIDA");
    insReserva("r3", "B-001", "u2", min(T0, 5), min(T0, 15), "ACTIVA");
    insReserva("r4", "B-002", "u1", min(T0, 5), min(T0, 15), "ACTIVA");
    expect(reservaDeVehiculo(db, "B-001", "u1")!.id).toBe("r2");
    // mismo creada_en: gana la insertada después
    insReserva("r5", "B-001", "u1", min(T0, -10), T0, "CADUCADA");
    expect(reservaDeVehiculo(db, "B-001", "u1")!.id).toBe("r5");
  });

  it("[HU-201] prestamoEnCursoDeUsuario y prestamoPorId mapean la fila", () => {
    expect(prestamoEnCursoDeUsuario(db, "u1")).toBeNull();
    expect(prestamoPorId(db, "p1")).toBeNull();
    insPrestamo("p1", "BC-AB12", "B-001", "u1", T0);
    const esperado = {
      id: "p1",
      codigo: "BC-AB12",
      vehiculoId: "B-001",
      usuarioId: "u1",
      estacionOrigenId: "ST-01",
      estacionDestinoId: null,
      inicio: T0.toISOString(),
      fin: null,
      minutos: null,
      estado: "EN_CURSO",
      excedido: false,
      importeCent: null,
      recargoCent: null,
      bonoAplicado: null,
      sinCobro: false,
    };
    expect(prestamoEnCursoDeUsuario(db, "u1")).toEqual(esperado);
    expect(prestamoPorId(db, "p1")).toEqual(esperado);
    expect(prestamoEnCursoDeUsuario(db, "u2")).toBeNull();
  });

  it("[HU-204] estacionParaDevolucion calcula docksLibres, activa y null si no existe", () => {
    // ST-01: capacidad 5, 4 vehículos
    expect(estacionParaDevolucion(db, "ST-01")).toEqual({ id: "ST-01", activa: true, docksLibres: 1 });
    expect(estacionParaDevolucion(db, "ST-03")).toEqual({ id: "ST-03", activa: false, docksLibres: 4 });
    expect(estacionParaDevolucion(db, "ST-99")).toBeNull();
  });

  it("[HU-204] estacionParaDevolucion [borde] llena da 0 y nunca negativo", () => {
    db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES ('B-010','BICI','ST-02','DISPONIBLE',NULL)").run();
    expect(estacionParaDevolucion(db, "ST-02")!.docksLibres).toBe(0);
    db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES ('B-011','BICI','ST-02','AVERIADO',NULL)").run();
    expect(estacionParaDevolucion(db, "ST-02")!.docksLibres).toBe(0);
  });

  // ---------- crearReserva ----------

  it("[HU-201] crearReserva fija expiraEn = creadaEn + 10 min y el vehículo pasa a RESERVADO", () => {
    const r = crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 });
    expect(r).toEqual({
      id: "r1",
      vehiculoId: "B-001",
      usuarioId: "u1",
      creadaEn: "2026-12-01T09:10:00.000Z",
      expiraEn: "2026-12-01T09:20:00.000Z",
      estado: "ACTIVA",
    });
    expect(vehiculo("B-001").estado).toBe("RESERVADO");
    expect(vehiculo("B-001").estacionId).toBe("ST-01");
    expect(reservaActivaDeUsuario(db, "u1")!.id).toBe("r1");
  });

  it("[HU-201] crearReserva [borde] vehículo no DISPONIBLE lanza VEHICULO_NO_DISPONIBLE sin efectos", () => {
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    const err = capturar(() => crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 }));
    expect(err).toMatchObject({ code: "VEHICULO_NO_DISPONIBLE" });
    expect(nFilas("reservas")).toBe(0);
    expect(vehiculo("B-001").estado).toBe("RESERVADO");
  });

  // ---------- crearPrestamo ----------

  it("[HU-201] crearPrestamo deja EN_CURSO, vehículo EN_USO sin estación y consume la reserva propia", () => {
    crearReserva(db, { id: "r1", vehiculoId: "P-002", usuarioId: "u1", now: T0 });
    const ahora = min(T0, 5);
    const p = crearPrestamo(db, { id: "p1", vehiculoId: "P-002", usuarioId: "u1", now: ahora, rnd: () => 0.5 });
    expect(p.id).toBe("p1");
    expect(p.codigo).toMatch(/^BC-[A-Z0-9]{4}$/);
    expect(p.vehiculoId).toBe("P-002");
    expect(p.usuarioId).toBe("u1");
    expect(p.estacionOrigenId).toBe("ST-02");
    expect(p.estacionDestinoId).toBeNull();
    expect(p.inicio).toBe(ahora.toISOString());
    expect(p.fin).toBeNull();
    expect(p.minutos).toBeNull();
    expect(p.estado).toBe("EN_CURSO");
    expect(p.excedido).toBe(false);
    expect(vehiculo("P-002")).toMatchObject({ estado: "EN_USO", estacionId: null });
    expect(estadoReserva("r1")).toBe("CONSUMIDA");
    expect(prestamoEnCursoDeUsuario(db, "u1")!.id).toBe("p1");
  });

  it("[HU-201] crearPrestamo desde DISPONIBLE sin reserva no toca otras reservas", () => {
    insReserva("r9", "B-002", "u2", T0, min(T0, 10), "ACTIVA");
    const p = crearPrestamo(db, { id: "p1", vehiculoId: "B-001", usuarioId: "u1", now: T0, rnd: Math.random });
    expect(p.estacionOrigenId).toBe("ST-01");
    expect(vehiculo("B-001")).toMatchObject({ estado: "EN_USO", estacionId: null });
    expect(estadoReserva("r9")).toBe("ACTIVA");
  });

  it("[HU-201] crearPrestamo [borde] vehículo inexistente lanza VEHICULO_NO_ENCONTRADO sin efectos", () => {
    const err = capturar(() =>
      crearPrestamo(db, { id: "p1", vehiculoId: "B-999", usuarioId: "u1", now: T0, rnd: Math.random }),
    );
    expect(err).toMatchObject({ code: "VEHICULO_NO_ENCONTRADO" });
    expect(nFilas("prestamos")).toBe(0);
  });

  it("[HU-201] crearPrestamo [borde] códigos siempre colisionantes agotan 10 intentos con ERROR_INTERNO sin efectos", () => {
    crearPrestamo(db, { id: "p1", vehiculoId: "B-001", usuarioId: "u1", now: T0, rnd: () => 0 });
    const err = capturar(() =>
      crearPrestamo(db, { id: "p2", vehiculoId: "B-002", usuarioId: "u2", now: T0, rnd: () => 0 }),
    );
    expect(err).toMatchObject({ code: "ERROR_INTERNO" });
    expect(nFilas("prestamos")).toBe(1);
    expect(vehiculo("B-002")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-01" });
  });

  // ---------- finalizarPrestamo ----------

  const prestamoDe = (veh: string, usu = "u1", inicio = T0) =>
    crearPrestamo(db, { id: `p-${veh}`, vehiculoId: veh, usuarioId: usu, now: inicio, rnd: Math.random });

  it("[HU-206] finalizarPrestamo aplica minutos, excedido y devuelve el vehículo a la estación destino", () => {
    const p = prestamoDe("B-001");
    const fin = min(T0, 260);
    const r = finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: fin });
    expect(r).toMatchObject({
      id: p.id,
      codigo: p.codigo,
      estado: "FINALIZADO",
      fin: fin.toISOString(),
      minutos: 260,
      excedido: true,
      estacionDestinoId: "ST-02",
      estacionOrigenId: "ST-01",
    });
    expect(prestamoPorId(db, p.id)).toEqual(r);
    expect(prestamoEnCursoDeUsuario(db, "u1")).toBeNull();
    expect(vehiculo("B-001")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-02", bateria: null });
  });

  it("[HU-206] finalizarPrestamo [borde] 240 minutos exactos no excede", () => {
    const p = prestamoDe("B-001");
    const r = finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 240) });
    expect(r.minutos).toBe(240);
    expect(r.excedido).toBe(false);
  });

  it("[HU-206] finalizarPrestamo [borde] 4 h y 1 s excede y los minutos se redondean hacia arriba", () => {
    const p = prestamoDe("B-001");
    const r = finalizarPrestamo(db, {
      prestamoId: p.id,
      estacionDestinoId: "ST-02",
      now: new Date(T0.getTime() + 240 * 60_000 + 1000),
    });
    expect(r.minutos).toBe(241);
    expect(r.excedido).toBe(true);
  });

  it("[HU-206] finalizarPrestamo [borde] conserva excedido = true marcado antes", () => {
    insPrestamo("p1", "BC-ZZ99", "B-001", "u1", T0, 1);
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const r = finalizarPrestamo(db, { prestamoId: "p1", estacionDestinoId: "ST-02", now: min(T0, 30) });
    expect(r.minutos).toBe(30);
    expect(r.excedido).toBe(true);
  });

  it("[HU-205] finalizarPrestamo descuenta batería del patinete con floor(minutos/3)", () => {
    const p = prestamoDe("P-001");
    finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 10) });
    expect(vehiculo("P-001").bateria).toBe(47); // 50 - floor(10/3)
    expect(vehiculo("P-001")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-02" });
  });

  it("[HU-205] finalizarPrestamo [borde] la batería no baja de 0", () => {
    db.prepare("UPDATE vehiculos SET bateria = 2 WHERE id = 'P-001'").run();
    const p = prestamoDe("P-001");
    finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 100) });
    expect(vehiculo("P-001").bateria).toBe(0);
  });

  it("[HU-205] finalizarPrestamo [borde] usa los minutos redondeados hacia arriba para la batería", () => {
    const p = prestamoDe("P-001");
    // 8 min 1 s -> 9 min redondeados -> floor(9/3) = 3 (sin redondear saldría 2)
    finalizarPrestamo(db, {
      prestamoId: p.id,
      estacionDestinoId: "ST-02",
      now: new Date(T0.getTime() + 8 * 60_000 + 1000),
    });
    expect(vehiculo("P-001").bateria).toBe(47);
  });

  it("[HU-205] finalizarPrestamo [borde] bici deja la batería en NULL", () => {
    const p = prestamoDe("B-002");
    finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 30) });
    expect(vehiculo("B-002").bateria).toBeNull();
  });

  it("[HU-204] finalizarPrestamo [borde] préstamo inexistente lanza PRESTAMO_NO_ENCONTRADO", () => {
    const err = capturar(() => finalizarPrestamo(db, { prestamoId: "nope", estacionDestinoId: "ST-02", now: T0 }));
    expect(err).toMatchObject({ code: "PRESTAMO_NO_ENCONTRADO" });
  });

  it("[HU-204] finalizarPrestamo [borde] segundo intento lanza PRESTAMO_YA_FINALIZADO sin cambiar nada", () => {
    const p = prestamoDe("P-001");
    const primero = finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 10) });
    const bateria = vehiculo("P-001").bateria;
    const err = capturar(() =>
      finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-01", now: min(T0, 300) }),
    );
    expect(err).toMatchObject({ code: "PRESTAMO_YA_FINALIZADO" });
    expect(prestamoPorId(db, p.id)).toEqual(primero);
    expect(vehiculo("P-001").bateria).toBe(bateria);
    expect(vehiculo("P-001").estacionId).toBe("ST-02");
  });

  // ---------- caducarReservas ----------

  it("[HU-203] CA8 caducarReservas devuelve el conteo y es idempotente con el mismo reloj", () => {
    crearReserva(db, { id: "r1", vehiculoId: "P-002", usuarioId: "u1", now: T0 });
    const tarde = min(T0, 11);
    expect(caducarReservas(db, tarde)).toBe(1);
    expect(estadoReserva("r1")).toBe("CADUCADA");
    expect(vehiculo("P-002").estado).toBe("DISPONIBLE");
    expect(caducarReservas(db, tarde)).toBe(0);
    expect(estadoReserva("r1")).toBe("CADUCADA");
    expect(vehiculo("P-002").estado).toBe("DISPONIBLE");
  });

  it("[HU-203] CA9 caducarReservas solo caduca las vencidas entre varias", () => {
    crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 });
    crearReserva(db, { id: "r2", vehiculoId: "B-002", usuarioId: "u2", now: min(T0, 1) });
    crearReserva(db, { id: "r3", vehiculoId: "B-003", usuarioId: "u3", now: min(T0, 8) });
    // r1 expira 09:20, r2 09:21, r3 09:28; ahora 09:22
    expect(caducarReservas(db, min(T0, 12))).toBe(2);
    expect(estadoReserva("r1")).toBe("CADUCADA");
    expect(estadoReserva("r2")).toBe("CADUCADA");
    expect(estadoReserva("r3")).toBe("ACTIVA");
    expect(vehiculo("B-001").estado).toBe("DISPONIBLE");
    expect(vehiculo("B-002").estado).toBe("DISPONIBLE");
    expect(vehiculo("B-003").estado).toBe("RESERVADO");
  });

  it("[HU-203] CA9 [borde] en el instante exacto de expiración la reserva sigue ACTIVA", () => {
    crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 });
    expect(caducarReservas(db, min(T0, 10))).toBe(0);
    expect(estadoReserva("r1")).toBe("ACTIVA");
    expect(vehiculo("B-001").estado).toBe("RESERVADO");
  });

  it("[HU-203] CA9 [borde] 1 ms después de expirar la reserva caduca", () => {
    crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 });
    expect(caducarReservas(db, new Date(min(T0, 10).getTime() + 1))).toBe(1);
    expect(estadoReserva("r1")).toBe("CADUCADA");
  });

  it("[HU-203] CA9 [borde] una reserva CONSUMIDA no caduca y el vehículo sigue EN_USO", () => {
    crearReserva(db, { id: "r1", vehiculoId: "B-001", usuarioId: "u1", now: T0 });
    crearPrestamo(db, { id: "p1", vehiculoId: "B-001", usuarioId: "u1", now: min(T0, 2), rnd: Math.random });
    expect(caducarReservas(db, min(T0, 60))).toBe(0);
    expect(estadoReserva("r1")).toBe("CONSUMIDA");
    expect(vehiculo("B-001").estado).toBe("EN_USO");
  });

  it("[HU-203] CA9 [borde] sin reservas devuelve 0", () => {
    expect(caducarReservas(db, T0)).toBe(0);
  });

  // ---------- marcarExcedidos ----------

  it("[HU-206] CA8 marcarExcedidos devuelve el conteo y es idempotente", () => {
    insPrestamo("p1", "BC-AA11", "B-001", "u1", T0);
    const tarde = min(T0, 260);
    expect(marcarExcedidos(db, tarde)).toBe(1);
    expect(filaPrestamo("p1")).toMatchObject({ estado: "EN_CURSO", excedido: 1 });
    expect(marcarExcedidos(db, tarde)).toBe(0);
    expect(filaPrestamo("p1")).toMatchObject({ estado: "EN_CURSO", excedido: 1 });
  });

  it("[HU-206] CA8 [borde] 240 minutos exactos no marca", () => {
    insPrestamo("p1", "BC-AA11", "B-001", "u1", T0);
    expect(marcarExcedidos(db, min(T0, 240))).toBe(0);
    expect(filaPrestamo("p1").excedido).toBe(0);
  });

  it("[HU-206] CA8 [borde] 4 h y 1 s marca", () => {
    insPrestamo("p1", "BC-AA11", "B-001", "u1", T0);
    expect(marcarExcedidos(db, new Date(T0.getTime() + 240 * 60_000 + 1000))).toBe(1);
    expect(filaPrestamo("p1").excedido).toBe(1);
  });

  it("[HU-206] CA8 [borde] solo cuenta los nuevos: ya excedidos y recientes no suman", () => {
    insPrestamo("p1", "BC-AA11", "B-001", "u1", T0, 1);
    insPrestamo("p2", "BC-AA22", "B-002", "u2", T0);
    insPrestamo("p3", "BC-AA33", "B-003", "u3", min(T0, 200));
    expect(marcarExcedidos(db, min(T0, 250))).toBe(1);
    expect(filaPrestamo("p1").excedido).toBe(1);
    expect(filaPrestamo("p2").excedido).toBe(1);
    expect(filaPrestamo("p3").excedido).toBe(0);
  });

  it("[HU-206] CA8 [borde] los préstamos FINALIZADOS no se modifican", () => {
    const p = prestamoDe("B-001");
    finalizarPrestamo(db, { prestamoId: p.id, estacionDestinoId: "ST-02", now: min(T0, 30) });
    expect(marcarExcedidos(db, min(T0, 24 * 60))).toBe(0);
    expect(filaPrestamo(p.id)).toMatchObject({ estado: "FINALIZADO", excedido: 0 });
  });

  // ---------- estaBloqueado ----------

  it("[HU-201] CA14 Usuario bloqueado: bloqueado_hasta futuro devuelve true", () => {
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = 'u3'").run(min(T0, 1).toISOString());
    expect(estaBloqueado(db, "u3", T0)).toBe(true);
  });

  it("[HU-201] CA14 [borde] bloqueado_hasta igual a now ya no bloquea", () => {
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = 'u3'").run(T0.toISOString());
    expect(estaBloqueado(db, "u3", T0)).toBe(false);
  });

  it("[HU-201] CA14 [borde] 1 ms antes del fin sigue bloqueado y pasado el fin no", () => {
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = 'u3'").run(T0.toISOString());
    expect(estaBloqueado(db, "u3", new Date(T0.getTime() - 1))).toBe(true);
    expect(estaBloqueado(db, "u3", new Date(T0.getTime() + 1))).toBe(false);
  });

  it("[HU-201] CA14 [borde] bloqueado_hasta NULL o usuario inexistente devuelve false", () => {
    expect(estaBloqueado(db, "u1", T0)).toBe(false);
    expect(estaBloqueado(db, "u99", T0)).toBe(false);
  });

  it("[HU-201] CA14 [borde] el bloqueo de un usuario no afecta a otro", () => {
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = 'u3'").run(min(T0, 60).toISOString());
    expect(estaBloqueado(db, "u1", T0)).toBe(false);
  });
});
