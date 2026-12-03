export type SeedEstacion = {
  id: string;
  nombre: string;
  capacidad: number;
  activa: 0 | 1;
};

export type SeedVehiculo = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estacionId: string | null;
  estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";
  bateria: number | null;
};

export type SeedUsuario = {
  id: string;
  nombre: string;
  rol: "USUARIO" | "OPERARIO" | "GESTOR";
};

export const ESTACIONES: readonly SeedEstacion[] = [
  { id: "ST-01", nombre: "Ágora", capacidad: 16, activa: 1 },
  { id: "ST-02", nombre: "Biblioteca General", capacidad: 14, activa: 1 },
  { id: "ST-03", nombre: "ETSINF", capacidad: 14, activa: 1 },
  { id: "ST-04", nombre: "ETSID", capacidad: 12, activa: 1 },
  { id: "ST-05", nombre: "ETSA", capacidad: 12, activa: 1 },
  { id: "ST-06", nombre: "Área Deportiva", capacidad: 16, activa: 1 },
  { id: "ST-07", nombre: "CPI", capacidad: 12, activa: 1 },
  { id: "ST-08", nombre: "Acceso Camino de Vera", capacidad: 16, activa: 1 },
  { id: "ST-09", nombre: "Cubos (en obras)", capacidad: 8, activa: 0 },
];

// Reparto de vehículos por estación (E1). Bicis y patinetes se numeran de forma correlativa.
const REPARTO: readonly { estacionId: string; bicis: number; patinetes: number }[] = [
  { estacionId: "ST-01", bicis: 10, patinetes: 4 },
  { estacionId: "ST-02", bicis: 8, patinetes: 3 },
  { estacionId: "ST-03", bicis: 9, patinetes: 3 },
  { estacionId: "ST-04", bicis: 7, patinetes: 2 },
  { estacionId: "ST-05", bicis: 6, patinetes: 2 },
  { estacionId: "ST-06", bicis: 10, patinetes: 3 },
  { estacionId: "ST-07", bicis: 5, patinetes: 1 },
  { estacionId: "ST-08", bicis: 5, patinetes: 2 },
];

const BATERIA_PATINETES_FINALES = [20, 19, 10, 5] as const; // P-017..P-020

function bateriaPatinete(n: number): number {
  if (n <= 16) return 100 - 4 * (n - 1); // P-001..P-016
  return BATERIA_PATINETES_FINALES[n - 17];
}

function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

function generarVehiculos(): SeedVehiculo[] {
  const vehiculos: SeedVehiculo[] = [];
  let bici = 1;
  let patinete = 1;
  for (const r of REPARTO) {
    for (let i = 0; i < r.bicis; i++) {
      const id = `B-${pad3(bici)}`;
      vehiculos.push({
        id,
        tipo: "BICI",
        estacionId: r.estacionId,
        estado: id === "B-060" ? "AVERIADO" : "DISPONIBLE",
        bateria: null,
      });
      bici++;
    }
    for (let i = 0; i < r.patinetes; i++) {
      vehiculos.push({
        id: `P-${pad3(patinete)}`,
        tipo: "PATINETE",
        estacionId: r.estacionId,
        estado: "DISPONIBLE",
        bateria: bateriaPatinete(patinete),
      });
      patinete++;
    }
  }
  return vehiculos;
}

export const VEHICULOS: readonly SeedVehiculo[] = generarVehiculos();

export const USUARIOS: readonly SeedUsuario[] = [
  { id: "u1", nombre: "Laia Ferrer", rol: "USUARIO" },
  { id: "u2", nombre: "Marc Soler", rol: "USUARIO" },
  { id: "u3", nombre: "Nerea Climent", rol: "USUARIO" },
  { id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" },
  { id: "u5", nombre: "Joan Martí", rol: "GESTOR" },
];

export type SeedBono = {
  id: string;
  usuarioId: string;
  tipo: "BASICO" | "PLUS";
  desde: string; // YYYY-MM-DD (día de calendario)
  hasta: string; // YYYY-MM-DD (día de calendario)
};

export type SeedPrestamo = {
  id: string;
  codigo: string;
  vehiculoId: string;
  usuarioId: string;
  estacionOrigenId: string;
  estacionDestinoId: string | null;
  inicio: string; // ISO 8601 UTC
  fin: string | null; // ISO 8601 UTC
  minutos: number | null;
  estado: "EN_CURSO" | "FINALIZADO";
  excedido: 0 | 1;
  importeCent: number | null;
  recargoCent: number | null;
  bonoAplicado: "BASICO" | "PLUS" | null;
  sinCobro: 0 | 1;
};

export type SeedBloqueo = {
  usuarioId: string;
  hasta: string; // ISO 8601 UTC
};

export const BONOS_SEMILLA: readonly SeedBono[] = [
  { id: "seed-bono-u2", usuarioId: "u2", tipo: "PLUS", desde: "2026-11-15", hasta: "2026-12-14" },
  { id: "seed-bono-u3", usuarioId: "u3", tipo: "BASICO", desde: "2026-11-01", hasta: "2026-11-30" },
];

// Horas 10:00-14:30 Europe/Madrid (CET, UTC+1) = 09:00Z-13:30Z.
export const PRESTAMOS_SEMILLA: readonly SeedPrestamo[] = [
  {
    id: "seed-prestamo-u3-1",
    codigo: "BC-S001",
    vehiculoId: "B-001",
    usuarioId: "u3",
    estacionOrigenId: "ST-01",
    estacionDestinoId: "ST-01",
    inicio: "2026-11-02T09:00:00.000Z",
    fin: "2026-11-02T13:30:00.000Z",
    minutos: 270,
    estado: "FINALIZADO",
    excedido: 1,
    importeCent: 0,
    recargoCent: 500,
    bonoAplicado: "BASICO",
    sinCobro: 0,
  },
  {
    id: "seed-prestamo-u3-2",
    codigo: "BC-S002",
    vehiculoId: "B-002",
    usuarioId: "u3",
    estacionOrigenId: "ST-01",
    estacionDestinoId: "ST-01",
    inicio: "2026-11-20T09:00:00.000Z",
    fin: "2026-11-20T13:30:00.000Z",
    minutos: 270,
    estado: "FINALIZADO",
    excedido: 1,
    importeCent: 0,
    recargoCent: 500,
    bonoAplicado: "BASICO",
    sinCobro: 0,
  },
];

// Bloqueo de u3: último exceso 2026-11-20 14:30 Madrid + 7 días.
export const BLOQUEOS_SEMILLA: readonly SeedBloqueo[] = [
  { usuarioId: "u3", hasta: "2026-11-27T13:30:00.000Z" },
];

export type SeedIncidencia = {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: "FRENOS" | "PINCHAZO" | "BATERIA" | "LUCES" | "CADENA" | "OTRO";
  gravedad: "GRAVE" | "LEVE";
  descripcion: string;
  estado: "ABIERTA" | "EN_REPARACION" | "RESUELTA";
  creadaEn: string;
  resueltaEn: string | null;
};

// INC-001 sobre B-060 (ya AVERIADO en la semilla de vehículos; su estado no se modifica aquí).
export const INCIDENCIAS_SEMILLA: readonly SeedIncidencia[] = [
  {
    id: "INC-001",
    vehiculoId: "B-060",
    usuarioId: "u2",
    tipo: "FRENOS",
    gravedad: "GRAVE",
    descripcion: "Freno trasero sin respuesta",
    estado: "ABIERTA",
    creadaEn: "2026-11-29T09:00:00.000Z",
    resueltaEn: null,
  },
];
