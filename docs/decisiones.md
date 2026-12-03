# Decisiones cerradas

Memoria compartida versionada. Resultado de la Puerta 1 (E0–E4). Las decisiones aquí recogidas prevalecen sobre cualquier texto contradictorio en `docs/historias/` y `docs/plan/`.

## 1. Transversales (E0–E4)

### Prioridad y dependencias
- HU-007 (selector de usuario demo) sube a **Must** en E1-plan y depende de HU-001 y HU-101.
- HU-104 (importes en céntimos y formato €) sube a **Must** en E0-plan.

### Reparto E0 ↔ E1 (sin duplicidad)
| HU | Alcance |
|----|---------|
| HU-100 | Solo scaffolding del monorepo y scripts. Se elimina CA5 (el autoseed vive en HU-001). |
| HU-001 | Seed canónico e idempotente (`npm run seed`) de ST-01..09, 80 vehículos y usuarios u1..u5. Autoseed en `npm run dev` solo si la BD está vacía. Se elimina CA6 de HU-101. |
| HU-101 | Backend: `GET /api/usuarios`, middleware `X-User-Id` y roles. Sin login/JWT. |
| HU-007 | Frontend: selector de usuario en cabecera. Persiste en `localStorage`, por defecto u1, envía cabecera `X-User-Id`. |
| HU-103 | Reloj inyectable: `now: Date` en dominio y `createApp({ clock })` en API. Se elimina CA5 (cambio de hora 02:30). |
| HU-104 | Formato español: coma decimal, punto de millar desde 1.000 y espacio normal antes de `€` (normalizar NBSP de `Intl`). |
| HU-105 | Checklist transversal de QA: castellano, responsive, labels, contraste 4,5:1. |

### Identificación de usuario
- Cabecera HTTP `X-User-Id`.
- Si el usuario no existe → 422 `USUARIO_NO_ENCONTRADO`.

### Códigos HTTP
Cuerpo de error siempre `{ code, message }`, con `message` en castellano.

| HTTP | Uso | Códigos |
|------|-----|---------|
| 404 | Recurso inexistente o estación inactiva | `ESTACION_NO_ENCONTRADA`, `VEHICULO_NO_ENCONTRADO`, `PRESTAMO_NO_ENCONTRADO`, `INCIDENCIA_NO_ENCONTRADA` |
| 422 | Validación de entrada | `PARAMETRO_INVALIDO`, `USUARIO_NO_ENCONTRADO`, `FECHA_NO_PERMITIDA`, `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE` |
| 409 | Conflictos de negocio/estado | `VEHICULO_NO_DISPONIBLE`, `PRESTAMO_ACTIVO`, `BATERIA_INSUFICIENTE`, `RESERVA_CADUCADA`, `FUERA_DE_SERVICIO`, `USUARIO_BLOQUEADO`, `ESTACION_LLENA`, `ESTACION_NO_OPERATIVA`, `BONO_YA_ACTIVO`, `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`, `TRANSICION_INVALIDA` |
| 403 | Permisos/titularidad | `NO_ES_TITULAR`, `ROL_NO_AUTORIZADO` |

### Convenciones
- Prefijo `/api` en todos los endpoints.
- Textos de UI propuestos y contraste 4,5:1 confirmados.

## 2. Específicas de E1
- **HU-005**: los vehículos `EN_USO` aparecen en `GET /api/vehiculos` sin filtros y desaparecen con `soloDisponibles=true` o filtrando por `estacionId`. La tabla "Vehículos" va bajo los filtros y sobre el listado (confirmado).
- **HU-006**: `reservable = (estado === 'DISPONIBLE') && !bateriaBaja`. Así B-060 `AVERIADO` tiene `reservable = false` desde E1.

## 3. Específicas de E3
- **Mi cuenta**: `GET /api/usuarios/:id/cuenta`. Valida `X-User-Id === :id`; si no, 403 `NO_ES_TITULAR`.
- **Enum `tipo` de bono**: `BASICO` y `PLUS` (según diccionario de E3).
- **"Total pagado hoy" (R9)**: acumulado de tarifas (`importeCent`, sin recargo) frente al tope diario de 6,00 €.
- **Ventana de R5**: 30 días inclusivos (`>= ultimoExceso - 30d`). Con 3 o más excesos se renueva el bloqueo a `fechaUltimoExceso + 7d`.
- **Semilla de u3 (HU-300)**: 2 préstamos finalizados con `excedido = true`:
  - 2026-11-02 10:00–14:30 (B-001)
  - 2026-11-20 10:00–14:30 (B-002)
  - Bloqueo hasta 2026-11-27 14:30.
- **Fix HU-303 CA6**: cambiar u2 por u1 (sin bono).

## 4. Específicas de E4
- **Cambio de estado**: `PATCH /api/incidencias/:id` con `{ estado }`.
- **Panel** `GET /api/panel`: si el denominador de disponibilidad es 0 se devuelve `0.0`; desempate del top 3 por `estacionId` ascendente.
- **Incidencia GRAVE en viaje en curso (R7)**: el viaje no se cobra ni cuenta como `excedido` para E3.
- **Referencias a E2**: alinear las referencias genéricas a E2 con las rutas y códigos reales de E2 (`POST /api/vehiculos/:id/reservar`, `POST /api/vehiculos/:id/desbloquear`, `POST /api/prestamos/:id/devolver`, `VEHICULO_NO_DISPONIBLE`).

## 5. E5 (stretch)
- No se toca hasta tener E0–E4 en `main`.

## 6. Decisiones de cierre (E2, E3, E4)

### E2 (Préstamo y devolución)
- **Horario `07:00–22:00` (HU-200)**: inclusivo (`07:00:00` a `22:00:00` permitido; `> 22:00:00` → 409 `FUERA_DE_SERVICIO`). Contrato compartido E2↔E3 para bloqueo de usuario: columna `usuarios.bloqueado_hasta TEXT NULL` (ISO 8601 UTC; bloqueado si `bloqueado_hasta > now`). Los tests de E2 lo preparan escribiendo esa columna.
- **Desbloqueo y reserva (HU-201)**: al pasar a `EN_USO` con `estacionId = null` el dock queda libre (ya fijado en HU-002 CA6). La reserva es válida en el instante exacto `expiraEn` (`now <= expiraEn`).
- **Precedencia R6 (HU-202)**: al caducar la reserva el vehículo vuelve a `DISPONIBLE` para otros usuarios; si el titular original intenta desbloquearla tras caducar devuelve `RESERVA_CADUCADA` (respetando precedencia R1–R6 de E2).
- **Mantenimiento único (HU-203, HU-206)**: un único endpoint `POST /api/mantenimiento/ejecutar` con reloj inyectable (`createApp({ clock })`) ejecuta caducidad de reservas (R6) y marcado de préstamos excedidos (R12).
- **Devolución (HU-204)**: devolver un préstamo ya `FINALIZADO` devuelve `409` `PRESTAMO_YA_FINALIZADO`. El `:id` de `POST /api/prestamos/:id/devolver` es el `id` interno del préstamo.
- **Batería y UI (HU-205, HU-208)**: R11 usa los `minutos` redondeados hacia arriba (confirmado CA6). La UI muestra el indicador de préstamo excedido (confirmado CA7).
- **Reserva propia caducada (2026-12-03, confirmado por la persona)**: `reservaDeVehiculo` devuelve la reserva más reciente del usuario sobre el vehículo sin ventana temporal; un desbloqueo directo de un vehículo `DISPONIBLE` cuya última reserva propia está `CADUCADA` da `RESERVA_CADUCADA`. Se acepta así.
- **Fechas en E2 (2026-12-03)**: `string` ISO 8601 UTC (`toISOString()`) en BD, repo, tipos `Reserva`/`Prestamo` y JSON; solo los argumentos de reloj son `Date`.

### E3 (Tarifas, bonos y penalizaciones)
- **Dependencias (HU-300, HU-301)**: añadir `HU-201` (modelo `Prestamo`) a las dependencias de `HU-300` en `E3-plan.md`; confirmar `GET /api/prestamos/:id` como consulta de préstamo (E2).
- **Bono vigente (HU-302)**: confirmado CA10 (se aplica el bono vigente al inicio del préstamo, R2).
- **Umbral y fecha de exceso (HU-304, HU-305)**: `excedido` es estrictamente `minutos > 240` (4 h exactas no es exceso). La fecha del exceso es la hora de devolución (`fin`), o el instante en que mantenimiento lo detecta si sigue en curso.
- **Precedencia y cuenta (HU-306, HU-307)**: `NO_ES_TITULAR` (403) se valida siempre primero. El historial en "Mi cuenta" viene ordenado por `inicio` descendente (más reciente primero), sin paginación. Un bono con `desde` futuro devuelve `bono: null` hasta que entre en vigor (`desde <= hoy <= hasta`). `bloqueo.hasta` en API se devuelve en ISO 8601 UTC (la UI lo formatea a `Europe/Madrid`). Contrato E3↔E4: `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` (E4 lo escribe a `1` en incidencia `GRAVE` sobre viaje en curso; E3 solo lo lee).
- **UI de E3 (HU-308, HU-309)**: con 0 excesos se oculta el aviso; con 1 exceso se usa el texto del wireframe; con bloqueo activo se sustituye por el aviso de bloqueo y su fecha fin; con 2+ excesos sin bloqueo activo se muestra "Llevas N excesos de uso en los últimos 30 días.". En contratación, la UI mantiene la acción disponible y muestra el `message` de error de la API si falla.

- **Titularidad en consulta de préstamo (2026-12-03, confirmado por la persona)**: `GET /api/prestamos/:id` exige ser el titular; si no, 403 `NO_ES_TITULAR` (coherente con `/cuenta` y con `devolver`). Orden: 422 `USUARIO_NO_ENCONTRADO` → 404 `PRESTAMO_NO_ENCONTRADO` → 403 `NO_ES_TITULAR`.
- **HU-309 CA2 (2026-12-03, confirmado por la persona)**: tras contratar se cierra el formulario (desaparece el botón de confirmar) y «Contratar bono» sigue siempre visible.

- **Guarda de reloj en `domain/` (2026-12-03, confirmado por la persona)**: el test de E0 `[HU-103] CA5 [borde]` pasa a prohibir solo `new Date()` sin argumento y `Date.now(`, ignorando comentarios. `new Date(<argumento>)` se permite en `domain/` porque no lee el reloj del sistema (HU-103 CA5). Lo ajusta `disenador-tests`; la spec de E3 no cambia.

- **Test de semilla de E1 y datos de E3 (2026-12-03, confirmado por la persona)**: `[HU-001] CA7 [borde]` se acota: tras `seedDatabase` solo pueden existir los bonos y préstamos de HU-300 (bonos de u2 y u3, préstamos de u3); ningún otro usuario ni vehículo tiene bonos o préstamos. Lo ajusta `disenador-tests`; la spec no cambia (HU-001 CA7 ya asigna esos datos a E3).

### E4 (Incidencias, mantenimiento y panel)
- **Semilla (HU-400)**: `npm run seed` repetido es idempotente sin sobreescribir el estado de la incidencia semilla si ya existe (coherente con HU-001).
- **Reportar y límites (HU-401, HU-402)**: precedencia de validación `R1 → R2 → R3 → R4` (`INCIDENCIA_DUPLICADA` antes que `LIMITE_INCIDENCIAS`). Sí se permite reportar sobre vehículos ya `AVERIADO` o en estación inactiva. Un reporte rechazado no cuenta para el límite de 5 diarios.
- **Efecto sobre reservas y viajes (HU-403, HU-404)**: al anular una reserva por avería grave pasa a `CADUCADA` (enum de E2) y libera el cupo activo del usuario sin notificación externa. Reportar una grave sobre un viaje ya finalizado pone `AVERIADO` el vehículo sin modificar el cobro.
- **Cola y ciclo de vida (HU-405, HU-406, HU-407)**: `GET /api/incidencias` sin `estado` devuelve todas ordenadas. Transición al mismo estado (`ABIERTA → ABIERTA`) devuelve `409 TRANSICION_INVALIDA`. Orden de errores en `PATCH /api/incidencias/:id`: `403 ROL_NO_AUTORIZADO` → `404 INCIDENCIA_NO_ENCONTRADA` → `422 PARAMETRO_INVALIDO` → `409 TRANSICION_INVALIDA`. Al devolver un vehículo `EN_USO`, se evalúan las incidencias `GRAVE` sin resolver en ese momento. `BATERIA` sobre patinete al 100 % o en cualquier estado es válida. "No quedan graves" evalúa todas las incidencias del vehículo de cualquier usuario.
- **Panel y UI (HU-408, HU-409, HU-410)**: ventana de "últimos 7 días" es `7 × 24 h` desde `now`; la API devuelve ingresos en céntimos (`ingresosHoyCent`) y disponibilidad numérica con 1 decimal (la UI formatea "0,00 €" y "98,7 %"). El formulario de incidencia se abre desde un botón "Reportar incidencia" en la ficha de estación/vehículo (HU-004) y en el préstamo en curso (HU-208). Panel del gestor y cola del operario comparten pantalla mostrando cada bloque según el rol activo.

## 7. Contrato de tests (2026-12-02)
Alinea el diseñador de tests (`.claude/agents/disenador-tests.md`) y la skill `test-conventions` con `openspec/changes/e0-base/design.md` y `tasks.md`, que mandan.
- **App, reloj y BD**: `createApp(opts?: { clock?: Clock; db?: Database }): Express` en `apps/api/src/app.ts`; `type Clock = { now(): Date }` y `createFakeClock(start: Date)` con `advance(ms)` y `set(date)` en `apps/api/src/clock.ts`; `openDb(path)` en `apps/api/src/db/index.ts`. Los tests usan BD en memoria (`openDb(":memory:")`), insertan sus datos (p. ej. los 5 usuarios semilla) y simulan el tiempo con `clock.advance(...)`/`clock.set(...)`, nunca con esperas ni con el reloj real. `createFakeClock` lo implementa el implementador; los tests lo importan de `../src/clock`.
- **Errores en tests**: catálogo de estados de `design.md` (404, 422, 409, 403; zod → 422 `PARAMETRO_INVALIDO`; ruta inexistente → 404 `RUTA_NO_ENCONTRADA`). Se comprueban `status` y `code` exactos, nunca `message`.
- **Nombres**: `it("[HU-XXX] CAn <título del criterio>")`, un `it` por criterio de aceptación; casos límite `it("[HU-XXX] CAn [borde] …")`; `describe("HU-XXX <título>")` opcional, solo para agrupar por historia. El coordinador lo comprueba con `Grep`. Se abandona el formato anterior por escenarios (`US-n / Ek`).
- **Carpeta**: tests y helpers obligatoriamente en `apps/<ws>/tests/` (en plural). Nunca `*.test.*` junto al código ni en `src/`.
- Ruta única de tests: `apps/<ws>/tests/` (plural). Si un `tasks.md` dice `test/`, manda esta decisión (corregido en E0–E4 el 2026-12-02).
- **Resuelto el 2026-12-02**: todas las rutas son `apps/<ws>/tests/` (commit `fe64f02`).
- **Integración de tests aceptados** (2026-12-02): con veredicto `OK`, el hook Stop (`.claude/agents/guards/scope-stop-hook.js`) hace commit en la rama del worktree del agente solo de los ficheros del veredicto, con el mensaje `[<HU-XXX o Tarea-N>] tests: <Tarea-N>`. Nunca hace commit con `REJECT`/`ERROR` ni en el árbol principal. El resultado queda en el veredicto (`commit: <sha>` o `commit: ERROR <motivo>`) y el coordinador integra el commit de tests con `git cherry-pick <sha>`.
