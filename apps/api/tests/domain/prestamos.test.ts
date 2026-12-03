import { describe, it, expect } from "vitest";
import {
  dentroDeHorario,
  validarAcceso,
  generarCodigo,
  calcularMinutos,
  esExcedido,
  bateriaTrasViaje,
} from "../../src/domain/prestamos";

// Madrid en diciembre = UTC+1 (CET); en julio = UTC+2 (CEST).
// m(h, mi, s, dia) -> instante de 'dia'-dic-2026 a las h:mi:s hora de Madrid.
const m = (h: number, mi: number, s = 0, dia = 1): Date =>
  new Date(Date.UTC(2026, 11, dia, h - 1, mi, s));

type Tipo = "BICI" | "PATINETE";
const veh = (
  id: string,
  tipo: Tipo,
  estado: string,
  bateria: number | null,
  estacionId: string | null = "ST-01",
) => ({ id, tipo, estado, bateria, estacionId });

const BICI = veh("B-003", "BICI", "DISPONIBLE", null);
const ctxBase = (over: Record<string, unknown> = {}) => ({
  now: m(9, 10),
  vehiculo: BICI,
  usuarioId: "u1",
  bloqueado: false,
  tieneActivo: false,
  reservaPropia: null as unknown,
  accion: "reservar" as "reservar" | "desbloquear",
  ...over,
});

const reserva = (vehiculoId: string, usuarioId: string, creada: Date, expira: Date, estado = "ACTIVA") => ({
  id: "r1",
  vehiculoId,
  usuarioId,
  creadaEn: creada.toISOString(),
  expiraEn: expira.toISOString(),
  estado,
});

// Devuelve el code del AppError lanzado, o undefined si no lanza.
const codigoError = (fn: () => void): string | undefined => {
  try {
    fn();
  } catch (e) {
    return (e as { code?: string }).code;
  }
  return undefined;
};

describe("HU-200 Reservar un vehículo durante 10 minutos", () => {
  it("[HU-200] CA3 Fuera de horario (después de cierre)", () => {
    expect(dentroDeHorario(m(22, 5))).toBe(false);
    expect(codigoError(() => validarAcceso(ctxBase({ now: m(22, 5) })))).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-200] CA4 Fuera de horario (antes de apertura)", () => {
    expect(dentroDeHorario(m(6, 59))).toBe(false);
    expect(codigoError(() => validarAcceso(ctxBase({ now: m(6, 59) })))).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-200] CA5 Frontera de apertura", () => {
    expect(dentroDeHorario(m(7, 0))).toBe(true);
    expect(() => validarAcceso(ctxBase({ now: m(7, 0) }))).not.toThrow();
  });

  it("[HU-200] CA6 Dentro de horario justo antes del cierre", () => {
    expect(dentroDeHorario(m(21, 59))).toBe(true);
    expect(() => validarAcceso(ctxBase({ now: m(21, 59) }))).not.toThrow();
  });

  it("[HU-200] CA7 Horario en cualquier día de la semana", () => {
    // domingo 6-dic-2026 10:00
    expect(dentroDeHorario(m(10, 0, 0, 6))).toBe(true);
    expect(() => validarAcceso(ctxBase({ now: m(10, 0, 0, 6) }))).not.toThrow();
  });

  it("[HU-200] CA8 Vehículo averiado", () => {
    const v = veh("B-060", "BICI", "AVERIADO", null, "ST-08");
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v, usuarioId: "u2" })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-200] CA9 Vehículo ya reservado por otro usuario", () => {
    const v = veh("P-003", "PATINETE", "RESERVADO", 92);
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v, usuarioId: "u2", reservaPropia: null })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-200] CA10 Vehículo ya reservado por el mismo usuario", () => {
    const v = veh("P-003", "PATINETE", "RESERVADO", 92);
    const r = reserva("P-003", "u1", m(9, 10), m(9, 20));
    expect(
      codigoError(() => validarAcceso(ctxBase({ vehiculo: v, reservaPropia: r, tieneActivo: true }))),
    ).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA11 Vehículo en uso", () => {
    const v = veh("B-001", "BICI", "EN_USO", null, null);
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v })))).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA13 Usuario bloqueado", () => {
    expect(codigoError(() => validarAcceso(ctxBase({ usuarioId: "u3", bloqueado: true })))).toBe(
      "USUARIO_BLOQUEADO",
    );
  });

  it("[HU-200] CA14 Ya tiene un préstamo en curso", () => {
    expect(codigoError(() => validarAcceso(ctxBase({ tieneActivo: true })))).toBe("PRESTAMO_ACTIVO");
  });

  it("[HU-200] CA15 Ya tiene una reserva activa", () => {
    expect(codigoError(() => validarAcceso(ctxBase({ tieneActivo: true })))).toBe("PRESTAMO_ACTIVO");
  });

  it("[HU-200] CA16 Batería insuficiente", () => {
    const v = veh("P-018", "PATINETE", "DISPONIBLE", 19, "ST-07");
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v })))).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-200] CA17 Batería en el umbral exacto", () => {
    const v = veh("P-017", "PATINETE", "DISPONIBLE", 20, "ST-06");
    expect(() => validarAcceso(ctxBase({ vehiculo: v }))).not.toThrow();
  });

  it("[HU-200] CA18 La bici no tiene restricción de batería", () => {
    const v = veh("B-001", "BICI", "DISPONIBLE", null);
    expect(() => validarAcceso(ctxBase({ vehiculo: v }))).not.toThrow();
  });

  it("[HU-200] CA20 Cierre inclusivo 22:00:00", () => {
    expect(dentroDeHorario(m(22, 0, 0))).toBe(true);
    expect(() => validarAcceso(ctxBase({ now: m(22, 0, 0) }))).not.toThrow();
  });

  it("[HU-200] CA21 Después del cierre", () => {
    expect(dentroDeHorario(m(22, 0, 1))).toBe(false);
    expect(codigoError(() => validarAcceso(ctxBase({ now: m(22, 0, 1) })))).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-200] CA3 [borde] horario de verano (CEST): 22:00 Madrid inclusive, 22:00:01 fuera", () => {
    expect(dentroDeHorario(new Date("2026-07-01T20:00:00Z"))).toBe(true);
    expect(dentroDeHorario(new Date("2026-07-01T20:00:01Z"))).toBe(false);
  });

  it("[HU-200] CA4 [borde] horario de verano (CEST): 07:00 Madrid dentro, 06:59:59 fuera", () => {
    expect(dentroDeHorario(new Date("2026-07-01T05:00:00Z"))).toBe(true);
    expect(dentroDeHorario(new Date("2026-07-01T04:59:59Z"))).toBe(false);
  });

  it("[HU-200] CA4 [borde] 06:59:59 sigue fuera de servicio", () => {
    expect(dentroDeHorario(m(6, 59, 59))).toBe(false);
  });

  it("[HU-200] CA16 [borde] batería 0 de patinete es insuficiente", () => {
    const v = veh("P-099", "PATINETE", "DISPONIBLE", 0);
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v })))).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-200] CA10 [borde] reservar nunca admite RESERVADO ni con reserva propia ACTIVA", () => {
    const v = veh("P-002", "PATINETE", "RESERVADO", 96, "ST-02");
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(codigoError(() => validarAcceso(ctxBase({ vehiculo: v, reservaPropia: r })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it.todo("[HU-200] CA1 Reserva feliz (HTTP: 201, Reserva ACTIVA y vehículo RESERVADO; tarea 3.x)");
  it.todo("[HU-200] CA2 Reserva de una bici (HTTP; tarea 3.x)");
  it.todo("[HU-200] CA12 Vehículo inexistente (HTTP 404 VEHICULO_NO_ENCONTRADO; tarea 3.x)");
  it.todo("[HU-200] CA19 Un error no altera el estado (requiere BD/HTTP; tarea 3.x)");
  it.todo("[HU-200] CA20 Usuario inexistente (HTTP 422 USUARIO_NO_ENCONTRADO; tarea 3.x)");
});

describe("HU-201 Desbloquear un vehículo e iniciar el préstamo", () => {
  const desb = (over: Record<string, unknown> = {}) => ctxBase({ accion: "desbloquear", ...over });
  const P002 = veh("P-002", "PATINETE", "RESERVADO", 96, "ST-02");

  it("[HU-201] CA7 Reserva caducada sin haber corrido mantenimiento", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(codigoError(() => validarAcceso(desb({ now: m(9, 21), vehiculo: P002, reservaPropia: r })))).toBe(
      "RESERVA_CADUCADA",
    );
  });

  it("[HU-201] CA8 Reservado por otro usuario", () => {
    const v = veh("P-003", "PATINETE", "RESERVADO", 92);
    expect(codigoError(() => validarAcceso(desb({ vehiculo: v, usuarioId: "u2", reservaPropia: null })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-201] CA9 Vehículo averiado", () => {
    const v = veh("B-060", "BICI", "AVERIADO", null, "ST-08");
    expect(codigoError(() => validarAcceso(desb({ vehiculo: v, usuarioId: "u2" })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-201] CA10 Vehículo en uso", () => {
    const v = veh("B-001", "BICI", "EN_USO", null, null);
    expect(codigoError(() => validarAcceso(desb({ vehiculo: v })))).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-201] CA11 Fuera de horario", () => {
    expect(codigoError(() => validarAcceso(desb({ now: m(22, 5) })))).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-201] CA12 Frontera de apertura", () => {
    expect(() => validarAcceso(desb({ now: m(7, 0) }))).not.toThrow();
  });

  it("[HU-201] CA13 Antes de apertura", () => {
    expect(codigoError(() => validarAcceso(desb({ now: m(6, 59) })))).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-201] CA14 Usuario bloqueado", () => {
    expect(codigoError(() => validarAcceso(desb({ usuarioId: "u3", bloqueado: true })))).toBe(
      "USUARIO_BLOQUEADO",
    );
  });

  it("[HU-201] CA15 Segundo vehículo con préstamo en curso", () => {
    expect(codigoError(() => validarAcceso(desb({ tieneActivo: true })))).toBe("PRESTAMO_ACTIVO");
  });

  it("[HU-201] CA16 Desbloquear otro vehículo teniendo una reserva activa", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(
      codigoError(() => validarAcceso(desb({ vehiculo: BICI, tieneActivo: true, reservaPropia: null }))),
    ).toBe("PRESTAMO_ACTIVO");
    expect(r.estado).toBe("ACTIVA");
  });

  it("[HU-201] CA17 Batería insuficiente", () => {
    const v = veh("P-018", "PATINETE", "DISPONIBLE", 19, "ST-07");
    expect(codigoError(() => validarAcceso(desb({ vehiculo: v })))).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-201] CA18 Batería en el límite", () => {
    const v = veh("P-017", "PATINETE", "DISPONIBLE", 20, "ST-06");
    expect(() => validarAcceso(desb({ vehiculo: v }))).not.toThrow();
  });

  it("[HU-201] CA19 Reserva propia de un patinete cuya batería es válida al reservar", () => {
    const v = veh("P-017", "PATINETE", "RESERVADO", 20, "ST-06");
    const r = reserva("P-017", "u1", m(9, 10), m(9, 20));
    expect(() => validarAcceso(desb({ now: m(9, 15), vehiculo: v, reservaPropia: r }))).not.toThrow();
  });

  it("[HU-201] CA4 [borde] desbloquear desde reserva propia ACTIVA a las 09:15 es válido", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(() => validarAcceso(desb({ now: m(9, 15), vehiculo: P002, reservaPropia: r }))).not.toThrow();
  });

  it("[HU-201] CA5 [borde] reserva propia a 09:19 (un minuto antes de expirar) es válida", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(() => validarAcceso(desb({ now: m(9, 19), vehiculo: P002, reservaPropia: r }))).not.toThrow();
  });

  it("[HU-201] CA6 [borde] en el instante exacto expiraEn la reserva sigue siendo válida", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(() => validarAcceso(desb({ now: m(9, 20, 0), vehiculo: P002, reservaPropia: r }))).not.toThrow();
  });

  it("[HU-201] CA7 [borde] un segundo después de expiraEn es RESERVA_CADUCADA", () => {
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20));
    expect(codigoError(() => validarAcceso(desb({ now: m(9, 20, 1), vehiculo: P002, reservaPropia: r })))).toBe(
      "RESERVA_CADUCADA",
    );
  });

  it("[HU-201] CA7 [borde] tras mantenimiento (vehículo DISPONIBLE, reserva propia CADUCADA) sigue siendo RESERVA_CADUCADA", () => {
    const v = veh("P-002", "PATINETE", "DISPONIBLE", 96, "ST-02");
    const r = reserva("P-002", "u1", m(9, 10), m(9, 20), "CADUCADA");
    expect(codigoError(() => validarAcceso(desb({ now: m(9, 25), vehiculo: v, reservaPropia: r })))).toBe(
      "RESERVA_CADUCADA",
    );
  });

  it("[HU-201] CA8 [borde] RESERVADO sin reserva propia (reservaPropia null) no se admite aunque no haya préstamo", () => {
    const v = veh("P-003", "PATINETE", "RESERVADO", 92);
    expect(codigoError(() => validarAcceso(desb({ vehiculo: v, reservaPropia: null })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-201] CA2 [borde] generarCodigo cumple /^BC-[A-Z0-9]{4}$/ en los extremos de rnd", () => {
    expect(generarCodigo(() => 0)).toMatch(/^BC-[A-Z0-9]{4}$/);
    expect(generarCodigo(() => 0.999999999)).toMatch(/^BC-[A-Z0-9]{4}$/);
    expect(generarCodigo(() => 0.5)).toMatch(/^BC-[A-Z0-9]{4}$/);
  });

  it("[HU-201] CA3 [borde] generarCodigo produce códigos distintos con distinto rnd", () => {
    let seed = 12345;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const codigos = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const c = generarCodigo(rnd);
      expect(c).toMatch(/^BC-[A-Z0-9]{4}$/);
      codigos.add(c);
    }
    expect(codigos.size).toBeGreaterThan(150);
  });

  it.todo("[HU-201] CA1 Desbloqueo directo desde DISPONIBLE (HTTP/BD; tarea 3.x)");
  it.todo("[HU-201] CA20 Error sin efectos (requiere BD/HTTP; tarea 3.x)");
});

describe("HU-202 Precedencia de reglas al reservar y desbloquear", () => {
  it("[HU-202] CA1 Horario antes que disponibilidad", () => {
    const v = veh("B-060", "BICI", "AVERIADO", null, "ST-08");
    expect(codigoError(() => validarAcceso(ctxBase({ accion: "desbloquear", now: m(22, 5), vehiculo: v })))).toBe(
      "FUERA_DE_SERVICIO",
    );
  });

  it("[HU-202] CA2 Disponibilidad antes que usuario bloqueado", () => {
    const v = veh("B-060", "BICI", "AVERIADO", null, "ST-08");
    expect(codigoError(() => validarAcceso(ctxBase({ usuarioId: "u3", bloqueado: true, vehiculo: v })))).toBe(
      "VEHICULO_NO_DISPONIBLE",
    );
  });

  it("[HU-202] CA3 Usuario bloqueado antes que préstamo activo", () => {
    expect(
      codigoError(() => validarAcceso(ctxBase({ usuarioId: "u3", bloqueado: true, tieneActivo: true }))),
    ).toBe("USUARIO_BLOQUEADO");
  });

  it("[HU-202] CA4 Préstamo activo antes que batería", () => {
    const v = veh("P-018", "PATINETE", "DISPONIBLE", 19, "ST-07");
    expect(codigoError(() => validarAcceso(ctxBase({ tieneActivo: true, vehiculo: v })))).toBe(
      "PRESTAMO_ACTIVO",
    );
  });

  it("[HU-202] CA5 Batería antes que reserva caducada", () => {
    const v = veh("P-018", "PATINETE", "DISPONIBLE", 19, "ST-07");
    const r = reserva("P-018", "u1", m(9, 0), m(9, 10), "CADUCADA");
    expect(
      codigoError(() =>
        validarAcceso(ctxBase({ accion: "desbloquear", now: m(9, 30), vehiculo: v, reservaPropia: r })),
      ),
    ).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-202] CA6 Todas las reglas fallan a la vez", () => {
    const v = veh("P-099", "PATINETE", "AVERIADO", 5);
    expect(
      codigoError(() =>
        validarAcceso(
          ctxBase({ accion: "desbloquear", now: m(22, 5), vehiculo: v, bloqueado: true, tieneActivo: true }),
        ),
      ),
    ).toBe("FUERA_DE_SERVICIO");
  });

  it("[HU-202] CA5 [borde] batería insuficiente con reserva ACTIVA ya vencida sin procesar", () => {
    const v = veh("P-018", "PATINETE", "RESERVADO", 19, "ST-07");
    const r = reserva("P-018", "u1", m(9, 0), m(9, 10));
    expect(
      codigoError(() =>
        validarAcceso(ctxBase({ accion: "desbloquear", now: m(9, 30), vehiculo: v, reservaPropia: r })),
      ),
    ).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-202] CA4 [borde] préstamo activo antes que reserva caducada", () => {
    const v = veh("P-002", "PATINETE", "DISPONIBLE", 96, "ST-02");
    const r = reserva("P-002", "u1", m(9, 0), m(9, 10), "CADUCADA");
    expect(
      codigoError(() =>
        validarAcceso(
          ctxBase({ accion: "desbloquear", now: m(9, 30), vehiculo: v, reservaPropia: r, tieneActivo: true }),
        ),
      ),
    ).toBe("PRESTAMO_ACTIVO");
  });
});

describe("HU-204 Devolver un vehículo en una estación", () => {
  it("[HU-204] CA2 Redondeo hacia arriba", () => {
    expect(calcularMinutos(m(9, 10, 0), m(9, 10, 30))).toBe(1);
  });

  it("[HU-204] CA3 Duración exacta en minutos", () => {
    expect(calcularMinutos(m(9, 10), m(9, 20))).toBe(10);
  });

  it("[HU-204] CA4 Un segundo por encima de un minuto exacto", () => {
    expect(calcularMinutos(m(9, 10, 0), m(9, 20, 1))).toBe(11);
  });

  it("[HU-204] CA1 [borde] 09:10 a 09:50 son 40 minutos", () => {
    expect(calcularMinutos(m(9, 10), m(9, 50))).toBe(40);
  });

  it("[HU-204] CA2 [borde] duración 0 son 0 minutos y 1 ms son 1 minuto", () => {
    expect(calcularMinutos(m(9, 10), m(9, 10))).toBe(0);
    expect(calcularMinutos(m(9, 10), new Date(m(9, 10).getTime() + 1))).toBe(1);
  });

  it.todo("[HU-204] CA1 Devolución feliz (HTTP/BD; tarea 3.x)");
  it.todo("[HU-204] CA5 a CA19 requieren HTTP/BD (titularidad, estaciones, estados; tarea 3.x)");
});

describe("HU-205 Consumo de batería del patinete al devolver", () => {
  it("[HU-205] CA1 Descuento estándar", () => {
    expect(bateriaTrasViaje("PATINETE", 20, 10)).toBe(17);
  });

  it("[HU-205] CA2 Por debajo de 3 minutos no baja", () => {
    expect(bateriaTrasViaje("PATINETE", 50, 2)).toBe(50);
  });

  it("[HU-205] CA3 Frontera exacta de 3 minutos", () => {
    expect(bateriaTrasViaje("PATINETE", 50, 3)).toBe(49);
  });

  it("[HU-205] CA4 Frontera 5 minutos", () => {
    expect(bateriaTrasViaje("PATINETE", 50, 5)).toBe(49);
  });

  it("[HU-205] CA5 Mínimo 0", () => {
    expect(bateriaTrasViaje("PATINETE", 5, 60)).toBe(0);
  });

  it("[HU-205] CA6 Usa los minutos redondeados hacia arriba", () => {
    const minutos = calcularMinutos(m(9, 10, 0), m(9, 12, 10));
    expect(minutos).toBe(3);
    expect(bateriaTrasViaje("PATINETE", 50, minutos)).toBe(49);
  });

  it("[HU-205] CA7 La bici no cambia", () => {
    expect(bateriaTrasViaje("BICI", null, 40)).toBeNull();
  });

  it("[HU-205] CA3 [borde] 6 minutos bajan 2 puntos", () => {
    expect(bateriaTrasViaje("PATINETE", 50, 6)).toBe(48);
  });

  it("[HU-205] CA5 [borde] batería 0 se queda en 0 y 1 punto exacto llega a 0", () => {
    expect(bateriaTrasViaje("PATINETE", 0, 30)).toBe(0);
    expect(bateriaTrasViaje("PATINETE", 1, 3)).toBe(0);
  });

  it("[HU-205] CA2 [borde] 0 minutos no cambia la batería", () => {
    expect(bateriaTrasViaje("PATINETE", 50, 0)).toBe(50);
  });
});

describe("HU-206 Marcar préstamos excedidos (más de 4 horas)", () => {
  it("[HU-206] CA1 Exceso al devolver", () => {
    const ini = m(9, 10);
    const fin = m(13, 30);
    expect(esExcedido(ini, fin, false)).toBe(true);
    expect(calcularMinutos(ini, fin)).toBe(260);
  });

  it("[HU-206] CA2 Exactamente 4 horas no excede", () => {
    expect(esExcedido(m(9, 10), m(13, 10), false)).toBe(false);
  });

  it("[HU-206] CA3 Un minuto por encima", () => {
    expect(esExcedido(m(9, 10), m(13, 11), false)).toBe(true);
  });

  it("[HU-206] CA4 Un segundo por encima de 4 h", () => {
    expect(esExcedido(m(9, 10, 0), m(13, 10, 1), false)).toBe(true);
  });

  it("[HU-206] CA5 Por debajo de 4 h", () => {
    expect(esExcedido(m(9, 10), m(12, 0), false)).toBe(false);
  });

  it("[HU-206] CA4 [borde] 1 ms por encima de 4 h excede (se compara la duración real)", () => {
    const ini = m(9, 10);
    expect(esExcedido(ini, new Date(m(13, 10).getTime() + 1), false)).toBe(true);
  });

  it("[HU-206] CA2 [borde] 4 h menos 1 s no excede", () => {
    expect(esExcedido(m(9, 10, 0), m(13, 9, 59), false)).toBe(false);
  });

  it("[HU-206] CA1 [borde] yaExcedido=true se conserva aunque la duración sea corta", () => {
    expect(esExcedido(m(9, 10), m(9, 20), true)).toBe(true);
  });
});
