## Context

Stack de `.claude/hints/stack-y-estandares.md`. `docs/decisiones.md` prevalece. Se asumen implementados `e0-base`, `e1-estaciones-flota` y `e2-reservas-prestamos`. Contrato compartido con E2 (`openspec/changes/e2-reservas-prestamos/design.md`): `usuarios.bloqueado_hasta TEXT NULL` (ISO 8601 UTC, bloqueado si `bloqueado_hasta > now`), `minutos = ceil(duración real / 60000)`, `excedido` = duración real en ms estrictamente mayor que 4 h. E3 NO cambia esa semántica.

## Decisiones

1. **Dominio puro** en `apps/api/src/domain/tarifas.ts` (sin BD ni `new Date()`), todo en céntimos enteros. Las rutas cargan datos y persisten en la misma transacción `better-sqlite3` de la devolución de E2; un error no deja efectos.
2. **Tarifa base** `tarifaBase(tipo, minutos, bono)`: BICI: `gratis = bono ? 60 : 30`; `max(0, minutos - gratis)` extra, `ceil(extra / 15) * 50`. PATINETE: `50 + 15 * minutos`; con bono PLUS `round-half-up(base * 0.5)` (95 -> 48); BASICO no cambia el patinete. Sin bono: `null`.
3. **Bono aplicado (R2)**: el vigente en el instante `inicio` del préstamo. Día de `inicio` en `Europe/Madrid` (`YYYY-MM-DD`); vigente si `desde <= dia <= hasta`. Se guarda en `prestamos.bono_aplicado` al devolver; el bono contratado durante el viaje no cuenta (HU-302 CA10).
4. **Tope diario (R3)**: `pagadoHoy = SUM(importe_cent)` de préstamos `FINALIZADO` del usuario con `fin` en el mismo día natural (Madrid) que la devolución, sin recargo. `importeCent = min(base_con_bono, max(0, 600 - pagadoHoy))`. El día es el de la devolución.
5. **Recargo (R4)**: `recargoCent = excedido ? 500 : 0`, tras el tope, no cuenta para él. `totalCent = importeCent + recargoCent` (calculado, no se persiste).
6. **Viaje sin cobro (E4 R7)**: si el titular reportó una incidencia `GRAVE` durante el préstamo `EN_CURSO`, al devolver `importeCent = 0`, `recargoCent = 0`, `excedido = false` y no cuenta para R5. Contrato con E4: columna `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` que E4 pone a 1 al reportar la grave; E3 solo la lee. Mantenimiento de E2 no marca `excedido` si `sin_cobro = 1`. Ver `[PREGUNTA]` 1.
7. **Bloqueo (R5)**: se calcula y se persiste en `usuarios.bloqueado_hasta` (compatibilidad con `estaBloqueado` de E2). `recalcularBloqueo(excesos: Date[]): Date | null`: fecha de exceso = `fin` del préstamo (o el instante en que mantenimiento lo marca). Con `ultimo` = el mayor, `n` = excesos con `fecha >= ultimo - 30 días` (inclusivo, 30 × 24 h); si `n >= 2` bloqueo = `ultimo + 7 días`; si no, `null`. Se invoca al finalizar un préstamo `excedido` y cuando mantenimiento marca un excedido; escribe `bloqueado_hasta = max(actual, calculado)`. Nunca se recorta un bloqueo vigente.
8. **Bonos (R6-R8)**: tabla `bonos`. `hasta = desde + 29 días` (aritmética de calendario UTC sobre `YYYY-MM-DD`; 2027-01-31 -> 2027-03-01). `desde >= hoy` (hoy en Madrid según el reloj inyectado). Solapamiento con cualquier bono del usuario (pasado, vigente o futuro) si `desde_nuevo <= hasta_existente AND hasta_nuevo >= desde_existente`; caducados no bloquean.
9. **Precedencia en `POST /api/usuarios/:id/bonos`**: `USUARIO_NO_ENCONTRADO` (422, cabecera, middleware de E1) -> `NO_ES_TITULAR` (403, `X-User-Id !== :id`) -> `PARAMETRO_INVALIDO` (422, `tipo` fuera de `BASICO|PLUS` o `desde` no `YYYY-MM-DD` válido) -> `FECHA_NO_PERMITIDA` (422) -> `BONO_YA_ACTIVO` (409). Respuesta 201 `{ id, usuarioId, tipo, desde, hasta }`.
10. **Cuenta**: `GET /api/usuarios/:id/cuenta`, misma precedencia (cabecera inexistente 422, luego 403 incluso con `:id` inexistente). Respuesta 200:
    `{ bono: {tipo,desde,hasta}|null, viajeEnCurso: {id,codigo,vehiculoId,inicio}|null, bloqueo: {hasta: ISO UTC}|null, pagadoHoyCent, topeDiarioCent: 600, excesos30dias, historial: [{id,codigo,vehiculoId,estacionOrigenId,estacionDestinoId,inicio,fin,minutos,importeCent,recargoCent,totalCent,bonoAplicado}] }`.
    `bono` solo si vigente hoy (Madrid) (`desde <= hoy <= hasta`; si hay uno futuro no se muestra [decisión técnica, ver PREGUNTA 2]). `bloqueo` si `bloqueado_hasta > now`. `excesos30dias` = excesos con `fin >= now - 30 días`. Historial solo `FINALIZADO`, orden `inicio` DESC, sin paginación.
11. **`GET /api/prestamos/:id`** (E2) añade `importeCent`, `recargoCent`, `totalCent`, `bonoAplicado`. No hay pasarela de pago.
12. **Semilla** (`apps/api/src/db/seed.ts`, idempotente): u2 bono PLUS 2026-11-15..2026-12-14; u3 bono BASICO 2026-11-01..2026-11-30; u3 dos préstamos `FINALIZADO` `excedido = 1` en B-001 (2026-11-02 10:00-14:30) y B-002 (2026-11-20 10:00-14:30), `recargo_cent = 500`, `bono_aplicado = 'BASICO'`, `importe_cent = 0`; `usuarios.bloqueado_hasta` de u3 = 2026-11-27 14:30. Horas interpretadas en `Europe/Madrid` y almacenadas en UTC (CET = UTC+1: 09:00Z-13:30Z). IDs deterministas para idempotencia (`INSERT OR IGNORE`).
13. **Frontend**: página `MiCuentaPage` en `/cuenta`, formulario `ContratarBono`; importes con el formateador de E0 (HU-104); `mensajeError(code)` de E2 ampliado con `FECHA_NO_PERMITIDA` y `BONO_YA_ACTIVO` (y se muestra el `message` de la API).

## Modelo de datos

- `bonos(id TEXT PK, usuario_id TEXT FK, tipo TEXT CHECK IN ('BASICO','PLUS'), desde TEXT, hasta TEXT)` (fechas `YYYY-MM-DD`); índice por `usuario_id`.
- `prestamos` (E2) añade: `importe_cent INTEGER NULL`, `recargo_cent INTEGER NULL`, `bono_aplicado TEXT NULL CHECK IN ('BASICO','PLUS')`, `sin_cobro INTEGER NOT NULL DEFAULT 0` (compartida con E4). Los tres primeros se fijan en la devolución.
- `usuarios.bloqueado_hasta TEXT NULL` (E2 la añade; E3 es su propietaria funcional).

## Riesgos

- Husos: "día natural" y "hoy" se evalúan en `Europe/Madrid`; los tests usan reloj inyectado.
- Semilla de u3 depende de que B-001/B-002 existan (E1) y del esquema de `prestamos` (E2).
- Orden de migración: la columna `sin_cobro` debe existir aunque E4 no esté implementado (default 0).

## Preguntas abiertas

- [PREGUNTA] 1. Contrato E4 R7: se propone `prestamos.sin_cobro` escrito por E4 al reportar la incidencia `GRAVE`. Alternativa: que E3 consulte la tabla `incidencias` en la devolución. Confirmar con la spec de E4 antes de implementar HU-304 CA8 y HU-305 CA10.
- [PREGUNTA] 2. Un bono con `desde` futuro: ¿se muestra en "Mi cuenta" como `bono`? Las historias solo cubren vigente (CA2/CA3 de HU-307); se implementa `null` hasta que empiece.
- [PREGUNTA] 3. Formato de `bloqueo.hasta` en la API: se propone ISO 8601 UTC (como `bloqueado_hasta`) y la UI lo convierte a Madrid; HU-307 CA4 lo expresa en Europe/Madrid.
