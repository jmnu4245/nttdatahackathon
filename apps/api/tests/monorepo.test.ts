import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const leer = (rel: string) => readFileSync(resolve(RAIZ, rel), "utf8");
const json = (rel: string) => JSON.parse(leer(rel));

const CLIENTES_EXTERNOS = [
  "pg",
  "mysql",
  "mysql2",
  "redis",
  "ioredis",
  "mongodb",
  "mongoose",
  "mariadb",
  "tedious",
  "oracledb",
  "cassandra-driver",
  "@prisma/client",
  "sequelize",
  "typeorm",
];

describe("HU-100 Arranque local y scripts del monorepo", () => {
  it("[HU-100] CA1 Arranque con un solo comando", () => {
    const raiz = json("package.json");
    expect(raiz.scripts.dev).toBeTypeOf("string");
    expect(raiz.scripts.dev.length).toBeGreaterThan(0);
    const vite = leer("apps/web/vite.config.ts");
    expect(vite).toMatch(/port:\s*5173/);
    expect(vite).toMatch(/["']\/api["']\s*:/);
    expect(vite).toContain("http://localhost:3001");
    const api = json("apps/api/package.json");
    expect(api.scripts.dev).toBeTypeOf("string");
  });

  it("[HU-100] CA2 Sin servicios externos", () => {
    for (const ruta of ["package.json", "apps/api/package.json", "apps/web/package.json"]) {
      const p = json(ruta);
      const deps = Object.keys({ ...p.dependencies, ...p.devDependencies });
      for (const d of CLIENTES_EXTERNOS) expect(deps).not.toContain(d);
    }
    const api = json("apps/api/package.json");
    expect(Object.keys(api.dependencies)).toContain("better-sqlite3");
  });

  it("[HU-100] CA3 Script seed disponible en la raíz", () => {
    const raiz = json("package.json");
    expect(raiz.scripts.seed).toBeTypeOf("string");
    expect(raiz.scripts.seed).toMatch(/apps\/api|@bicicampus\/api/);
    expect(json("apps/api/package.json").scripts.seed).toBeTypeOf("string");
  });

  it("[HU-100] CA3 [borde] el workspace apps/api expone seed que delega la raíz", () => {
    const raiz = json("package.json");
    expect(raiz.scripts.seed).toMatch(/seed/);
    expect(raiz.workspaces).toContain("apps/*");
  });

  it("[HU-100] CA4 Scripts esperados por CI", () => {
    const raiz = json("package.json");
    for (const s of ["dev", "test", "build", "seed"]) {
      expect(raiz.scripts[s], `falta script ${s}`).toBeTypeOf("string");
    }
  });
});
