---
name: test-conventions
description: BiciCampus test conventions (Vitest + Supertest) shared by the test designer, the implementer and any reviewer. Use when writing, reviewing or making tests pass for a task brief in docs/encargos/.
---

# BiciCampus test conventions

These conventions are a contract between the test designer (writes tests first, from the spec) and the implementer (makes them pass). Both must follow them so the tests compile against the real code without either reading the other's work.

## Naming

- One `describe` per story scenario, named exactly as the brief's `Nombres` field: `describe("US-10 / E1 <scenario title>", …)`.
- `it` titles state the expected behaviour: `it("devuelve 201 y la reserva con caduca_en = now + 10 min", …)`.
- Boundary / negative cases derived from the spec start with `[borde]`: `it("[borde] rechaza con 409 BICI_NO_DISPONIBLE si la bici ya está reservada", …)`.
- Story id in the `describe` is what makes `grep "US-10"` find every test of a story (traceability).

## API tests (Express + Supertest)

The API must expose an **app factory** with injectable dependencies (see `.claude/memory/decisiones.md`):

```js
// apps/api/src/app.(js|ts)
export function createApp({ db, now }) { /* … */ } // now: () => Date
```

Tests build a fresh app per test with an in-memory SQLite database and a fixed clock:

```js
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createDb } from "../src/db.js"; // createDb(":memory:") runs schema + minimal seed

const T0 = new Date("2026-12-02T10:00:00Z");

describe("US-10 / E1 Reservar una bici disponible", () => {
  let app, db, clock;
  beforeEach(() => {
    db = createDb(":memory:");
    clock = { now: T0 };
    app = createApp({ db, now: () => clock.now });
  });

  it("devuelve 201 y la reserva caduca a los 10 minutos", async () => {
    const res = await request(app).post("/api/reservas").send({ biciId: "B-001", usuarioId: "U-001" });
    expect(res.status).toBe(201);
    expect(res.body.caducaEn).toBe(new Date(T0.getTime() + 10 * 60_000).toISOString());
  });
});
```

To simulate time passing, move the clock (`clock.now = new Date(T0.getTime() + 10 * 60_000 + 1)`); never sleep or use timers.

## Domain tests (pure functions)

Business rules live in `apps/api/src/domain/**` as pure functions that take `now: Date` as a parameter. Test them directly with explicit dates; no app, no DB.

## Error assertions

Business errors are HTTP `409` or `422` with body `{ code, message }`. Assert the **status and the exact `code`** from the spec; never assert the `message` text.

```js
expect(res.status).toBe(409);
expect(res.body.code).toBe("BICI_NO_DISPONIBLE");
```

Validation errors (zod) use the code defined in the spec; if the spec does not define one, mark the test `it.todo` and report it as a spec gap.

## Where test code lives

- Test files: `apps/<ws>/tests/**/*.test.*` (preferred) or next to the code as `*.test.*`.
- Test helpers, fixtures and builders: **only** under `apps/<ws>/tests/` (e.g. `apps/api/tests/helpers/`). Never put test utilities in `src/`: the test designer cannot read `src/`, and `src/` must not ship test code.
- Tests never write to disk outside the in-memory DB, never spawn processes and never call external hosts.

## Test data

- Build the data each test needs inside the test or its `beforeEach`; do not depend on test order.
- Use readable fixed ids (`B-001`, `U-001`) that match the seed described in the spec, if any.

## Trace map template (`docs/encargos/Tarea-N.tests.md`)

```markdown
# Tarea-N · mapa de tests
Encargo: docs/encargos/Tarea-N.md · Fichero: apps/api/tests/reservas.test.js

| Escenario | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| US-10 / E1 | devuelve 201 y la reserva caduca a los 10 minutos | specs/reservas/spec.md · "Reserva caduca en 10 min" |
| US-10 / E1 | [borde] rechaza con 409 BICI_NO_DISPONIBLE … | specs/reservas/spec.md · BICI_NO_DISPONIBLE |

## Huecos de la spec
- …
```
