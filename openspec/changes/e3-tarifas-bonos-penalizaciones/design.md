## Context

Stack de `.claude/hints/stack-y-estandares.md`. `docs/decisiones.md` prevalece. `e0-base`, `e1-estaciones-flota` y `e2-reservas-prestamos` están en `main` (E2 archivado en `openspec/changes/archive/2026-12-03-e2-reservas-prestamos/`; spec viva en `openspec/specs/`). Contrato compartido con E2: `usuarios.bloqueado_hasta TEXT NULL` (ISO 8601 UTC, bloqueado si `bloqueado_hasta > now`; ya en `schema.sql`, con `estaBloqueado` en `repo/bloqueos.ts`), `minutos = ceil(duración real / 60000)`, `excedido` = duración real en ms estrictamente mayor que 4 h (`prestamos.excedido`, ya en `schema.sql`). E3 NO cambia esa semántica.

**Fechas** (`docs/decisiones.md` §6): instantes como `string` ISO 8601 UTC en BD, repo, tipos y JSON; solo los argumentos de reloj (`now`, `instante`, listas de excesos para `calcularBloqueo`) son `Date`. `bonos.desde/hasta` son días `YYYY-MM-DD`.

## Decisiones

1. **Dominio puro** en `apps/api/src/domain/tarifas.ts` (sin BD ni `new Date()` sin argumento), todo en céntimos enteros. El cálculo y la persistencia del cobro y del bloqueo viven en `finalizarPrestamo` (`apps/api/src/repo/prestamos.ts`), que ya posee la transacción `better-sqlite3` de la devolución; la ruta `POST /api/prestamos/:id/devolver` no abre transacción propia. Un error no deja efectos.
2. **Tarifa base** `tarifaBase(tipo, minutos, bono)`: BICI: `gratis = bono ? 60 : 30`; `max(0, minutos - gratis)` extra, `ceil(extra / 15) * 50`. PATINETE: `50 + 15 * minutos`; con bono PLUS `round-half-up(base * 0.5)` (95 -> 48); BASICO no cambia el patinete. Sin bono: `null`.
3. **Bono aplicado (R2)**: el vigente en el instante `inicio` del préstamo. Día de `inicio` en `Europe/Madrid` (`YYYY-MM-DD`); vigente si `desde <= dia <= hasta`. Se guarda en `prestamos.bono_aplicado` al devolver; el bono contratado durante el viaje no cuenta (HU-302 CA10).
4. **Tope diario (R3)**: `pagadoHoy = SUM(importe_cent)` de préstamos `FINALIZADO` del usuario con `fin` en el mismo día natural (Madrid) que la devolución, sin recargo. `importeCent = min(base_con_bono, max(0, 600 - pagadoHoy))`. El día es el de la devolución.
5. **Recargo (R4)**: `recargoCent = excedido ? 500 : 0`, tras el tope, no cuenta para él. `totalCent = importeCent + recargoCent` (calculado, no se persiste).
6. **Viaje sin cobro (E4 R7)**: si el titular reportó una incidencia `GRAVE` durante el préstamo `EN_CURSO`, al devolver `importeCent = 0`, `recargoCent = 0`, `excedido = false` y no cuenta para R5. Contrato confirmado con E4: columna `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` que E4 pone a 1 al reportar la grave; E3 solo la lee. Mantenimiento de E2 no marca `excedido` si `sin_cobro = 1`.
7. **Bloqueo (R5)**: se calcula y se persiste en `usuarios.bloqueado_hasta` (compatibilidad con `estaBloqueado` de E2). `recalcularBloqueo(excesos: Date[]): Date | null`: fecha de exceso = `fin` del préstamo (o el instante en que mantenimiento lo marca). Con `ultimo` = el mayor, `n` = excesos con `fecha >= ultimo - 30 días` (inclusivo, 30 × 24 h); si `n >= 2` bloqueo = `ultimo + 7 días`; si no, `null`. Se invoca (dentro de `finalizarPrestamo`) al finalizar un préstamo `excedido` y (dentro de `marcarExcedidos`) cuando mantenimiento marca un excedido; escribe `bloqueado_hasta = max(actual, calculado)` con `guardarBloqueo` (`repo/bloqueos.ts`). Nunca se recorta un bloqueo vigente. Las funciones se llaman `calcularBloqueo` (dominio) y `guardarBloqueo` (repo). El instante de detección por mantenimiento no se persiste: se usa el `now` de la ejecución y, al devolver, `fin` pasa a ser la fecha del exceso; `excesosDeUsuario` solo lista `fin` de `FINALIZADO` excedidos.
8. **Bonos (R6-R8)**: tabla `bonos`. `hasta = desde + 29 días` (aritmética de calendario UTC sobre `YYYY-MM-DD`; 2027-01-31 -> 2027-03-01). `desde >= hoy` (hoy en Madrid según el reloj inyectado). Solapamiento con cualquier bono del usuario (pasado, vigente o futuro) si `desde_nuevo <= hasta_existente AND hasta_nuevo >= desde_existente`; caducados no bloquean.
9. **Precedencia en `POST /api/usuarios/:id/bonos`**: `USUARIO_NO_ENCONTRADO` (422, cabecera, middleware de E1) -> `NO_ES_TITULAR` (403, `X-User-Id !== :id`) -> `PARAMETRO_INVALIDO` (422, `tipo` fuera de `BASICO|PLUS` o `desde` no `YYYY-MM-DD` válido) -> `FECHA_NO_PERMITIDA` (422) -> `BONO_YA_ACTIVO` (409). Respuesta 201 `{ id, usuarioId, tipo, desde, hasta }`.
10. **Cuenta**: `GET /api/usuarios/:id/cuenta`, misma precedencia (cabecera inexistente 422, luego 403 incluso con `:id` inexistente). Respuesta 200:
    `{ bono: {tipo,desde,hasta}|null, viajeEnCurso: {id,codigo,vehiculoId,inicio}|null, bloqueo: {hasta: ISO UTC}|null, pagadoHoyCent, topeDiarioCent: 600, excesos30dias, historial: [{id,codigo,vehiculoId,estacionOrigenId,estacionDestinoId,inicio,fin,minutos,importeCent,recargoCent,totalCent,bonoAplicado}] }`.
    `bono` solo si vigente hoy (Madrid) (`desde <= hoy <= hasta`; si hay uno futuro devuelve `null` hasta que empiece). `bloqueo` si `bloqueado_hasta > now` (ISO 8601 UTC; la UI formatea a `Europe/Madrid`). `excesos30dias` = excesos con `fin >= now - 30 días`. Historial solo `FINALIZADO`, orden `inicio` DESC, sin paginación.
11. **`GET /api/prestamos/:id`**: E2 NO lo implementó (solo `GET /api/prestamos/en-curso` y `POST /api/prestamos/:id/devolver`); E3 lo crea en `routes/prestamos.ts` con el `Prestamo` ampliado más `totalCent`. La respuesta 200 de `devolver` y `en-curso` también incluyen los campos nuevos (`en-curso` con `null`). No hay pasarela de pago.
12. **Semilla** (`apps/api/src/db/seed-data.ts` + `seed.ts`, `seedDatabase` idempotente con `INSERT OR IGNORE`; el bloqueo de u3 con `UPDATE ... WHERE bloqueado_hasta IS NULL` porque `INSERT OR IGNORE` de usuarios no escribe esa columna): u2 bono PLUS 2026-11-15..2026-12-14; u3 bono BASICO 2026-11-01..2026-11-30; u3 dos préstamos `FINALIZADO` `excedido = 1` en B-001 (2026-11-02 10:00-14:30) y B-002 (2026-11-20 10:00-14:30), `recargo_cent = 500`, `bono_aplicado = 'BASICO'`, `importe_cent = 0`; `usuarios.bloqueado_hasta` de u3 = 2026-11-27 14:30. Horas interpretadas en `Europe/Madrid` y almacenadas en UTC (CET = UTC+1: 09:00Z-13:30Z). IDs deterministas para idempotencia (`INSERT OR IGNORE`).
13. **Frontend**: página `MiCuentaPage` en `/cuenta` (ruta en `App.tsx`, enlace en `Header.tsx`), formulario `ContratarBono`; cliente `apiFetch`/`apiJson` de `apps/web/src/api/client.ts`; importes con `formatEuros` (`apps/web/src/lib/formatEuros.ts`); `mensajeError(code)` de `lib/mensajesError.ts` ampliado con `FECHA_NO_PERMITIDA` y `BONO_YA_ACTIVO` (y se muestra el `message` de la API). El nombre del usuario sale de `GET /api/usuarios` (la cuenta no lo incluye).
14. **Tipo `Prestamo`** (`repo/prestamos.ts`) se amplía con `importeCent`, `recargoCent`, `bonoAplicado`, `sinCobro`; `totalCent` solo se calcula en las respuestas. Puede requerir ajustar tests de E2 que comparan el `Prestamo` completo con `toEqual` (campos nuevos con `null`/`false`).

## Modelo de datos

- `bonos(id TEXT PK, usuario_id TEXT FK, tipo TEXT CHECK IN ('BASICO','PLUS'), desde TEXT, hasta TEXT)` (fechas `YYYY-MM-DD`); índice por `usuario_id`.
- `prestamos` (E2) añade: `importe_cent INTEGER NULL`, `recargo_cent INTEGER NULL`, `bono_aplicado TEXT NULL CHECK IN ('BASICO','PLUS')`, `sin_cobro INTEGER NOT NULL DEFAULT 0` (compartida con E4). Los tres primeros se fijan en la devolución. `prestamos.excedido` ya existe (E2).
- `usuarios.bloqueado_hasta TEXT NULL`: ya existe en `schema.sql` (E2); E3 es su propietaria funcional y solo escribe vía `guardarBloqueo`.

## Riesgos

- Husos: "día natural" y "hoy" se evalúan en `Europe/Madrid`; los tests usan reloj inyectado.
- Semilla de u3 depende de que B-001/B-002 existan (E1) y del esquema de `prestamos` (E2).
- Orden de migración: la columna `sin_cobro` debe existir aunque E4 no esté implementado (default 0).
- `schema.sql` usa `CREATE TABLE IF NOT EXISTS` sin migraciones: una BD de desarrollo en `apps/api/data/` creada antes de E3 no recibe las columnas nuevas y debe regenerarse.
- `Header.tsx` pasa a usar `Link` de `react-router-dom`: cualquier test existente que renderice `Header` sin Router debe envolverlo.

## Preguntas abiertas

- [PREGUNTA] `GET /api/prestamos/:id` (HU-301 CA9): ¿debe restringirse al titular (403 `NO_ES_TITULAR`)? Las historias no lo piden; la tarea 3.2 lo deja sin comprobación de titularidad (solo `requireUser` y 404). A decidir por la persona.
- [PREGUNTA] HU-309 CA2 dice que «el botón desaparece» tras contratar, pero la decisión de la épica mantiene «Contratar bono» siempre disponible. La tarea 4.3 interpreta que se cierra el formulario (desaparece el botón de confirmar) y «Contratar bono» sigue visible. A confirmar.

Decisiones resueltas:
1. Contrato E4 R7 confirmado: `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` (escrito por E4 al reportar grave en viaje en curso; E3 solo lo lee).
2. Bono con `desde` futuro: `GET /api/usuarios/:id/cuenta` devuelve `bono: null` hasta que entre en vigor (`desde <= hoy <= hasta`).
3. `bloqueo.hasta` en API: ISO 8601 UTC; la UI lo formatea a `Europe/Madrid`.
