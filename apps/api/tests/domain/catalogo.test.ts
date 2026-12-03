import { describe, it, expect } from "vitest";
import { esBateriaBaja, esReservable } from "../../src/domain/vehiculos";
import { calcularResumen, calcularSemaforo } from "../../src/domain/estaciones";
import { filtrarVehiculos } from "../../src/domain/filtros";

type Tipo = "BICI" | "PATINETE";
type Estado = "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";
type V = {
  id: string;
  tipo: Tipo;
  estacionId: string | null;
  estado: Estado;
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

// Construcción independiente de la implementación (reglas de design.md).
function veh(
  id: string,
  tipo: Tipo,
  estacionId: string | null,
  estado: Estado = "DISPONIBLE",
  bateria: number | null = null,
): V {
  const bateriaBaja = tipo === "PATINETE" && bateria !== null && bateria < 20;
  return { id, tipo, estacionId, estado, bateria, reservable: estado === "DISPONIBLE" && !bateriaBaja, bateriaBaja };
}

const pad = (n: number) => String(n).padStart(3, "0");

// Reparto de la épica E1: [id, nombre, capacidad, bicis desde-hasta, patinetes desde-hasta]
const ESTACIONES = [
  { id: "ST-01", nombre: "Ágora", capacidad: 16, activa: true, b: [1, 10], p: [1, 4] },
  { id: "ST-02", nombre: "Biblioteca General", capacidad: 14, activa: true, b: [11, 18], p: [5, 7] },
  { id: "ST-03", nombre: "ETSINF", capacidad: 14, activa: true, b: [19, 27], p: [8, 10] },
  { id: "ST-04", nombre: "ETSID", capacidad: 12, activa: true, b: [28, 34], p: [11, 12] },
  { id: "ST-05", nombre: "ETSA", capacidad: 12, activa: true, b: [35, 40], p: [13, 14] },
  { id: "ST-06", nombre: "Área Deportiva", capacidad: 16, activa: true, b: [41, 50], p: [15, 17] },
  { id: "ST-07", nombre: "CPI", capacidad: 12, activa: true, b: [51, 55], p: [18, 18] },
  { id: "ST-08", nombre: "Acceso Camino de Vera", capacidad: 16, activa: true, b: [56, 60], p: [19, 20] },
  { id: "ST-09", nombre: "Cubos", capacidad: 8, activa: false, b: [1, 0], p: [1, 0] },
] as const;

function bateriaPatinete(n: number): number {
  if (n <= 16) return 100 - 4 * (n - 1);
  return { 17: 20, 18: 19, 19: 10, 20: 5 }[n as 17 | 18 | 19 | 20];
}

function semilla(): V[] {
  const out: V[] = [];
  for (const e of ESTACIONES) {
    for (let n = e.b[0]; n <= e.b[1]; n++) {
      out.push(veh(`B-${pad(n)}`, "BICI", e.id, n === 60 ? "AVERIADO" : "DISPONIBLE", null));
    }
    for (let n = e.p[0]; n <= e.p[1]; n++) {
      out.push(veh(`P-${pad(n)}`, "PATINETE", e.id, "DISPONIBLE", bateriaPatinete(n)));
    }
  }
  return out;
}

const SIN_FILTROS = { soloDisponibles: false };
const ids = (vs: { id: string }[]) => vs.map((v) => v.id);
const rango = (prefijo: string, desde: number, hasta: number) => {
  const r: string[] = [];
  for (let n = desde; n <= hasta; n++) r.push(`${prefijo}-${pad(n)}`);
  return r;
};

function resumenDe(estacionId: string, vs: V[]) {
  const e = ESTACIONES.find((x) => x.id === estacionId)!;
  const presentes = vs.filter(
    (v) => v.estacionId === estacionId && v.estado !== "EN_USO",
  );
  return calcularResumen({ id: e.id, nombre: e.nombre, capacidad: e.capacidad, activa: e.activa } as never, presentes as never);
}

describe("HU-006 Aviso de batería baja y vehículo no reservable", () => {
  it("[HU-006] CA1 Patinete bajo el umbral", () => {
    const p018 = { tipo: "PATINETE" as const, estado: "DISPONIBLE" as const, bateria: 19 };
    expect(esBateriaBaja(p018)).toBe(true);
    expect(esReservable(p018)).toBe(false);
  });

  it("[HU-006] CA2 Patinete en el umbral", () => {
    const p017 = { tipo: "PATINETE" as const, estado: "DISPONIBLE" as const, bateria: 20 };
    expect(esBateriaBaja(p017)).toBe(false);
    expect(esReservable(p017)).toBe(true);
  });

  it("[HU-006] CA3 Batería 0", () => {
    const p = { tipo: "PATINETE" as const, estado: "DISPONIBLE" as const, bateria: 0 };
    expect(esBateriaBaja(p)).toBe(true);
    expect(esReservable(p)).toBe(false);
  });

  it("[HU-006] CA4 Patinetes bajo el umbral siguen visibles", () => {
    const patinetes = semilla().filter((v) => v.tipo === "PATINETE");
    const lista = filtrarVehiculos(patinetes, { tipo: "PATINETE", soloDisponibles: false });
    expect(ids(lista)).toEqual(rango("P", 1, 20));
    for (const v of lista) {
      const n = Number(v.id.slice(2));
      const baja = n >= 18;
      expect(esBateriaBaja(v), v.id).toBe(baja);
      expect(esReservable(v), v.id).toBe(!baja);
    }
  });

  it("[HU-006] CA5 Bicis", () => {
    const b001 = { tipo: "BICI" as const, estado: "DISPONIBLE" as const, bateria: null };
    expect(esBateriaBaja(b001)).toBe(false);
    expect(esReservable(b001)).toBe(true);
  });

  it("[HU-006] CA10 Vehículo averiado no reservable", () => {
    const averiada = { tipo: "BICI" as const, estado: "AVERIADO" as const, bateria: null };
    expect(esBateriaBaja(averiada)).toBe(false);
    expect(esReservable(averiada)).toBe(false);
    const ok = { tipo: "BICI" as const, estado: "DISPONIBLE" as const, bateria: null };
    expect(esReservable(ok)).toBe(true);
  });

  it("[HU-006] CA11 Vehículo reservado no reservable", () => {
    const r = { tipo: "BICI" as const, estado: "RESERVADO" as const, bateria: null };
    expect(esBateriaBaja(r)).toBe(false);
    expect(esReservable(r)).toBe(false);
  });

  it("[HU-006] CA11 [borde] vehículo EN_USO no es reservable", () => {
    const u = { tipo: "PATINETE" as const, estado: "EN_USO" as const, bateria: 80 };
    expect(esBateriaBaja(u)).toBe(false);
    expect(esReservable(u)).toBe(false);
  });

  it("[HU-006] CA12 Patinete DISPONIBLE con batería baja", () => {
    for (const bateria of [10, 5]) {
      const p = { tipo: "PATINETE" as const, estado: "DISPONIBLE" as const, bateria };
      expect(esBateriaBaja(p)).toBe(true);
      expect(esReservable(p)).toBe(false);
    }
  });

  it("[HU-006] CA12 [borde] patinete RESERVADO con batería baja: bateriaBaja true y reservable false", () => {
    const p = { tipo: "PATINETE" as const, estado: "RESERVADO" as const, bateria: 10 };
    expect(esBateriaBaja(p)).toBe(true);
    expect(esReservable(p)).toBe(false);
  });

  it("[HU-006] CA3 [borde] patinete con batería null no es batería baja", () => {
    expect(esBateriaBaja({ tipo: "PATINETE", bateria: null })).toBe(false);
  });

  it("[HU-006] CA1 [borde] batería 19 baja, 20 no, 21 no", () => {
    expect(esBateriaBaja({ tipo: "PATINETE", bateria: 19 })).toBe(true);
    expect(esBateriaBaja({ tipo: "PATINETE", bateria: 20 })).toBe(false);
    expect(esBateriaBaja({ tipo: "PATINETE", bateria: 21 })).toBe(false);
  });
});

describe("HU-003 Semáforo de estación", () => {
  it("[HU-003] CA1 Estación normal", () => {
    expect(calcularSemaforo(2, 14)).toBe("NORMAL");
    expect(resumenDe("ST-01", semilla()).semaforo).toBe("NORMAL");
  });

  it("[HU-003] CA2 Vacía sin ningún vehículo físico", () => {
    expect(calcularSemaforo(16, 0)).toBe("VACIA");
    const e = { id: "ST-X", nombre: "Vacía", capacidad: 16, activa: true };
    expect(calcularResumen(e as never, [] as never).semaforo).toBe("VACIA");
  });

  it("[HU-003] CA3 Vacía con vehículos no disponibles", () => {
    expect(calcularSemaforo(14, 0)).toBe("VACIA");
    const e = { id: "ST-X", nombre: "X", capacidad: 16, activa: true };
    const presentes = [veh("B-001", "BICI", "ST-X", "AVERIADO"), veh("B-002", "BICI", "ST-X", "RESERVADO")];
    const r = calcularResumen(e as never, presentes as never);
    expect(r.docksLibres).toBe(14);
    expect(r.semaforo).toBe("VACIA");
  });

  it("[HU-003] CA4 Estación llena", () => {
    expect(calcularSemaforo(0, 3)).toBe("LLENA");
    const e = { id: "ST-X", nombre: "X", capacidad: 3, activa: true };
    const presentes = [
      veh("B-001", "BICI", "ST-X"),
      veh("B-002", "BICI", "ST-X", "RESERVADO"),
      veh("B-003", "BICI", "ST-X", "AVERIADO"),
    ];
    const r = calcularResumen(e as never, presentes as never);
    expect(r.docksLibres).toBe(0);
    expect(r.semaforo).toBe("LLENA");
  });

  it("[HU-003] CA5 Vacía y llena a la vez", () => {
    expect(calcularSemaforo(0, 0)).toBe("LLENA");
    const e = { id: "ST-X", nombre: "X", capacidad: 2, activa: true };
    const presentes = [veh("B-001", "BICI", "ST-X", "RESERVADO"), veh("B-002", "BICI", "ST-X", "AVERIADO")];
    expect(calcularResumen(e as never, presentes as never).semaforo).toBe("LLENA");
  });

  it("[HU-003] CA6 Un solo disponible no es vacía (frontera)", () => {
    expect(calcularSemaforo(5, 1)).toBe("NORMAL");
    const e = { id: "ST-X", nombre: "X", capacidad: 16, activa: true };
    const presentes = [veh("B-001", "BICI", "ST-X"), veh("B-002", "BICI", "ST-X", "AVERIADO")];
    expect(calcularResumen(e as never, presentes as never).semaforo).toBe("NORMAL");
  });

  it("[HU-003] CA7 Último dock libre (frontera)", () => {
    expect(calcularSemaforo(1, 10)).toBe("NORMAL");
    expect(calcularSemaforo(1, 1)).toBe("NORMAL");
  });

  it("[HU-003] CA8 Solo patinetes de batería baja disponibles", () => {
    const e = { id: "ST-X", nombre: "X", capacidad: 10, activa: true };
    const presentes = [veh("P-018", "PATINETE", "ST-X", "DISPONIBLE", 19), veh("P-020", "PATINETE", "ST-X", "DISPONIBLE", 5)];
    const r = calcularResumen(e as never, presentes as never);
    expect(r.patinetesDisponibles).toBe(2);
    expect(r.semaforo).toBe("NORMAL");
  });

  it("[HU-003] CA4 [borde] llena con docksLibres 0 y vacía con docksLibres 1 sin disponibles", () => {
    expect(calcularSemaforo(0, 1)).toBe("LLENA");
    expect(calcularSemaforo(1, 0)).toBe("VACIA");
  });
});

describe("HU-002 Listado de estaciones con disponibilidad", () => {
  it("[HU-002] CA3 Cifras por estación", () => {
    const vs = semilla();
    const esperado: Record<string, [number, number, number]> = {
      "ST-01": [10, 4, 2],
      "ST-02": [8, 3, 3],
      "ST-03": [9, 3, 2],
      "ST-04": [7, 2, 3],
      "ST-05": [6, 2, 4],
      "ST-06": [10, 3, 3],
      "ST-07": [5, 1, 6],
      "ST-08": [4, 2, 9],
    };
    for (const [id, [bicis, patinetes, docks]] of Object.entries(esperado)) {
      const r = resumenDe(id, vs);
      expect(r.bicisDisponibles, id).toBe(bicis);
      expect(r.patinetesDisponibles, id).toBe(patinetes);
      expect(r.docksLibres, id).toBe(docks);
    }
  });

  it("[HU-002] CA3 [borde] el resumen tiene exactamente los siete campos del contrato", () => {
    const r = resumenDe("ST-01", semilla());
    expect(r).toEqual({
      id: "ST-01",
      nombre: "Ágora",
      capacidad: 16,
      bicisDisponibles: 10,
      patinetesDisponibles: 4,
      docksLibres: 2,
      semaforo: "NORMAL",
    });
  });

  it("[HU-002] CA5 Docks libres con vehículo averiado", () => {
    const r = resumenDe("ST-08", semilla());
    expect(r.docksLibres).toBe(9);
    expect(r.bicisDisponibles).toBe(4);
  });

  it("[HU-002] CA6 Vehículo en uso (cifras antes y después)", () => {
    const antes = semilla();
    expect(resumenDe("ST-01", antes)).toMatchObject({ bicisDisponibles: 10, patinetesDisponibles: 4, docksLibres: 2 });
    const despues = antes.map((v) =>
      v.id === "B-001" ? veh("B-001", "BICI", null, "EN_USO") : v,
    );
    expect(resumenDe("ST-01", despues)).toMatchObject({ bicisDisponibles: 9, patinetesDisponibles: 4, docksLibres: 3 });
    for (const e of ESTACIONES.filter((x) => x.activa)) {
      if (e.id === "ST-01") continue;
      expect(resumenDe(e.id, despues).docksLibres, e.id).toBe(e.capacidad - (e.b[1] - e.b[0] + 1) - (e.p[1] - e.p[0] + 1));
    }
  });

  it("[HU-002] CA7 Vehículo reservado", () => {
    const vs = semilla().map((v) =>
      v.id === "B-001" ? veh("B-001", "BICI", "ST-01", "RESERVADO") : v,
    );
    expect(resumenDe("ST-01", vs)).toMatchObject({ bicisDisponibles: 9, docksLibres: 2 });
  });
});

describe("HU-005 Búsqueda de vehículos con filtros combinables", () => {
  it("[HU-005] CA1 Filtro por tipo y batería", () => {
    const r = filtrarVehiculos(semilla(), { tipo: "PATINETE", soloDisponibles: false, bateriaMin: 20 });
    expect(ids(r)).toEqual(rango("P", 1, 17));
  });

  it("[HU-005] CA2 Bicis con batería mínima", () => {
    expect(filtrarVehiculos(semilla(), { tipo: "BICI", soloDisponibles: false, bateriaMin: 50 })).toEqual([]);
  });

  it("[HU-005] CA3 bateriaMin sin tipo", () => {
    const r = filtrarVehiculos(semilla(), { soloDisponibles: false, bateriaMin: 50 });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((v) => v.tipo === "PATINETE")).toBe(true);
    // P-001 (100) .. P-013 (52) cumplen >= 50
    expect(ids(r)).toEqual(rango("P", 1, 13));
  });

  it("[HU-005] CA4 bateriaMin = 0 (frontera inferior)", () => {
    const r = filtrarVehiculos(semilla(), { soloDisponibles: false, bateriaMin: 0 });
    expect(ids(r)).toEqual(rango("P", 1, 20));
    expect(r.filter((v) => v.tipo === "BICI")).toHaveLength(0);
  });

  it("[HU-005] CA5 bateriaMin = 100 (frontera superior)", () => {
    expect(ids(filtrarVehiculos(semilla(), { soloDisponibles: false, bateriaMin: 100 }))).toEqual(["P-001"]);
  });

  it("[HU-005] CA6 Filtros combinados tipo, estación y disponibilidad", () => {
    const r = filtrarVehiculos(semilla(), { tipo: "BICI", estacionId: "ST-08", soloDisponibles: true });
    expect(ids(r)).toEqual(rango("B", 56, 59));
  });

  it("[HU-005] CA7 Combinación de los cuatro filtros", () => {
    const r = filtrarVehiculos(semilla(), {
      tipo: "PATINETE",
      estacionId: "ST-06",
      bateriaMin: 40,
      soloDisponibles: true,
    });
    expect(ids(r)).toEqual(["P-015", "P-016"]);
  });

  it("[HU-005] CA7 [borde] bateriaMin igual a la batería incluye el vehículo", () => {
    const r = filtrarVehiculos(semilla(), { tipo: "PATINETE", estacionId: "ST-06", bateriaMin: 20, soloDisponibles: true });
    expect(ids(r)).toEqual(["P-015", "P-016", "P-017"]);
  });

  it("[HU-005] CA8 soloDisponibles omitido equivale a false", () => {
    const vs = semilla();
    const a = filtrarVehiculos(vs, { tipo: "BICI", estacionId: "ST-08", soloDisponibles: false });
    expect(ids(a)).toEqual(rango("B", 56, 60));
    expect(a.find((v) => v.id === "B-060")?.estado).toBe("AVERIADO");
  });

  it("[HU-005] CA11 Sin filtros", () => {
    const vs = semilla();
    const barajado = [...vs].reverse();
    const r = filtrarVehiculos(barajado, SIN_FILTROS);
    expect(r).toHaveLength(80);
    expect(ids(r)).toEqual([...rango("B", 1, 60), ...rango("P", 1, 20)]);
  });

  it("[HU-005] CA11 [borde] filtrar por una estación sin vehículos devuelve lista vacía", () => {
    expect(filtrarVehiculos(semilla(), { estacionId: "ST-09", soloDisponibles: false })).toEqual([]);
  });

  it("[HU-005] CA20 Vehículo EN_USO sin filtros", () => {
    const vs = semilla().map((v) => (v.id === "B-001" ? veh("B-001", "BICI", null, "EN_USO") : v));
    const r = filtrarVehiculos(vs, SIN_FILTROS);
    expect(r).toHaveLength(80);
    expect(r.find((v) => v.id === "B-001")).toMatchObject({ estado: "EN_USO", estacionId: null });
  });

  it("[HU-005] CA21 Vehículo EN_USO desaparece con soloDisponibles", () => {
    const vs = semilla().map((v) => (v.id === "B-001" ? veh("B-001", "BICI", null, "EN_USO") : v));
    const r = filtrarVehiculos(vs, { soloDisponibles: true });
    expect(ids(r)).not.toContain("B-001");
    expect(ids(r)).not.toContain("B-060");
  });

  it("[HU-005] CA22 Vehículo EN_USO desaparece al filtrar por estación", () => {
    const vs = semilla().map((v) => (v.id === "B-001" ? veh("B-001", "BICI", null, "EN_USO") : v));
    const r = filtrarVehiculos(vs, { estacionId: "ST-01", soloDisponibles: false });
    expect(ids(r)).not.toContain("B-001");
    expect(ids(r)).toEqual([...rango("B", 2, 10), ...rango("P", 1, 4)]);
  });

  it("[HU-005] CA11 [borde] ordena por id con comparación de cadena (B- antes que P-)", () => {
    const desordenado = [
      veh("P-002", "PATINETE", "ST-01", "DISPONIBLE", 50),
      veh("B-010", "BICI", "ST-01"),
      veh("P-001", "PATINETE", "ST-01", "DISPONIBLE", 50),
      veh("B-002", "BICI", "ST-01"),
    ];
    expect(ids(filtrarVehiculos(desordenado, SIN_FILTROS))).toEqual(["B-002", "B-010", "P-001", "P-002"]);
  });

  it("[HU-005] CA6 [borde] no muta la lista de entrada", () => {
    const vs = semilla().reverse();
    const copia = ids(vs);
    filtrarVehiculos(vs, SIN_FILTROS);
    expect(ids(vs)).toEqual(copia);
  });

  it("[HU-005] CA4 [borde] patinete con batería 0 cumple bateriaMin = 0", () => {
    const vs = [veh("P-001", "PATINETE", "ST-01", "DISPONIBLE", 0), veh("B-001", "BICI", "ST-01")];
    expect(ids(filtrarVehiculos(vs, { soloDisponibles: false, bateriaMin: 0 }))).toEqual(["P-001"]);
  });
});
