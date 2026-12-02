---
name: test-conventions
description: BiciCampus test conventions (Vitest + Supertest) shared by the test designer, the implementer and any reviewer. Use when writing, reviewing or making tests pass for a task brief in docs/encargos/.
---

# BiciCampus test conventions

These conventions are a contract between the test designer (writes tests first, from the spec) and the implementer (makes them pass). Both must follow them so the tests compile against the real code without either reading the other's work.

Source of truth for the technical contract: `openspec/changes/e0-base/design.md` and `tasks.md` (read them from `origin/main`), then `docs/decisiones.md`. If this skill and those files disagree, they win.

## Naming

The coordinator checks traceability with `Grep` on `[HU-XXX] CAn`, so this format is mandatory:

- **One `it` per acceptance criterion** of the story: `it("[HU-XXX] CAn <criterion title>", …)`, with the criterion title copied from the story's Gherkin `Escenario: CAn <title>`.
  Example: `it("[HU-101] CA4 Usuario inexistente", …)`.
- **Boundary / negative cases** derived from the spec or the epic keep the criterion they belong to and add `[borde]`: `it("[HU-XXX] CAn [borde] …", …)`.
  Example: `it("[HU-XXX] CA3 [borde] 240 minutos exactos no es exceso", …)`.
- `describe` is **optional** and only groups by story: `describe("HU-XXX <story title>", …)`, e.g. `describe("HU-101 Usuarios demo y roles (sin autenticación)", …)`. Never encode criteria or scenarios in the `describe`.

## App, clock and database (fixed signatures)

From `design.md` and `tasks.md` 1.3, 3.1, 3.2 of `e0-base`:

```ts
// apps/api/src/app.ts
export function createApp(opts?: { clock?: Clock; db?: Database }): Express; // no listen()

// apps/api/src/clock.ts
export type Clock = { now(): Date };
export const systemClock: Clock;
export function createFakeClock(start: Date): Clock & { advance(ms: number): void; set(d: Date): void };
export function diaMadrid(now: Date): string; // "YYYY-MM-DD", Europe/Madrid

// apps/api/src/db/index.ts
export function openDb(path?: string): Database; // applies the schema; ":memory:" for tests
```

`createFakeClock` belongs to the implementation (`src/clock.ts`). Tests import it from `../src/clock`; the test designer never creates it.

## API tests (Express + Supertest)

Each test builds a fresh app with an in-memory database and a fake clock. The test inserts the data it needs itself (e.g. the 5 seed users); `openDb` only creates the schema.

```ts
// apps/api/tests/usuarios.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";

const T0 = new Date("2026-12-02T10:00:00Z");

const USUARIOS_SEMILLA = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

describe("HU-101 Usuarios demo y roles (sin autenticación)", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;

  beforeEach(() => {
    db = openDb(":memory:");
    const insert = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const u of USUARIOS_SEMILLA) insert.run(...u);
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  it("[HU-101] CA1 Listado de usuarios demo", async () => {
    const res = await request(app).get("/api/usuarios");
    expect(res.status).toBe(200);
    expect(res.body).toEqual(USUARIOS_SEMILLA.map(([id, nombre, rol]) => ({ id, nombre, rol })));
  });

  it("[HU-101] CA4 Usuario inexistente", async () => {
    const res = await request(app).get("/api/usuarios").set("X-User-Id", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });
});
```

To simulate time passing, move the fake clock: `clock.advance(10 * 60_000 + 1)` or `clock.set(new Date("2026-12-02T22:00:01Z"))`. Never sleep, never use timers, never use the real clock (`Date.now()`, `new Date()` without arguments).

## Domain tests (pure functions)

Business rules live in `apps/api/src/domain/**` as pure functions that take `now: Date` as a parameter. Test them directly with explicit dates; no app, no DB. Calendar day is `Europe/Madrid` (`diaMadrid(now)`).

## Error assertions

Errors use the status/code catalogue in `openspec/changes/e0-base/design.md` ("Contrato de errores"), mirrored in `docs/decisiones.md`:

- `404` for `*_NO_ENCONTRADA`/`*_NO_ENCONTRADO` resources (except `USUARIO_NO_ENCONTRADO`) and `RUTA_NO_ENCONTRADA` for unknown `/api/*` routes.
- `422` for input validation; any zod error is `422 PARAMETRO_INVALIDO`.
- `409` for business/state conflicts.
- `403` for `NO_ES_TITULAR` and `ROL_NO_AUTORIZADO`.

Body is always `{ code, message }`. Assert the **exact status and the exact `code`**; never assert the `message` text.

```ts
expect(res.status).toBe(409);
expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
```

Never invent codes. If the spec does not define the code a criterion needs, mark the test `it.todo` and report it as a spec gap.

## Where test code lives

- Test files: **only** `apps/<ws>/tests/**/*.test.*` (plural `tests/`). Never put `*.test.*` files next to the code or anywhere under `src/`.
- Test helpers, fixtures and builders: **only** under `apps/<ws>/tests/` (e.g. `apps/api/tests/helpers/`). Never put test utilities in `src/`: the test designer cannot read `src/`, and `src/` must not ship test code.
- Tests never write to disk (only the in-memory DB), never spawn processes and never call external hosts.

## Test data

- Build the data each test needs inside the test or its `beforeEach` (e.g. insert the seed users); do not depend on test order or on `npm run seed`.
- Use the ids from the epic/spec (`u1`..`u5`, `ST-01`, `B-001`…).

## Trace map template (`docs/encargos/Tarea-N.tests.md`)

```markdown
# Tarea-N · mapa de tests
Encargo: docs/encargos/Tarea-N.md · Fichero: apps/api/tests/usuarios.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-101 CA1 | [HU-101] CA1 Listado de usuarios demo | design.md · Usuarios · `GET /api/usuarios` |
| HU-101 CA4 | [HU-101] CA4 Usuario inexistente | design.md · Contrato de errores · 422 USUARIO_NO_ENCONTRADO |
| HU-101 CA4 | [HU-101] CA4 [borde] … | design.md · Usuarios · 422 USUARIO_NO_ENCONTRADO |

## Huecos de la spec
- …
```
