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
