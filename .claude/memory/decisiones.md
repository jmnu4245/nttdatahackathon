# Decisiones del equipo

Formato: fecha · decisión · por qué · quién/qué agente la aplica.

## 2026-12-02 · Encargos como contrato entre agentes
- **Decisión:** el coordinador escribe cada tarea en `docs/encargos/Tarea-N.md` con rutas, no con contenido (formato en `docs/encargos/README.md`). El implementador y el diseñador de tests leen ese mismo fichero y abren solo lo que necesitan.
- **Por qué:** contexto acotado (ahorra tokens) y una única fuente para los dos agentes. `docs/` ya está permitido para editar, así que no hace falta pedir confirmación en cada encargo.

## 2026-12-02 · Tests antes de implementar, desde la spec
- **Decisión:** `disenador-tests` escribe los tests a partir del encargo, la historia, la spec y la épica, **sin leer el código**. Al terminar quedan en rojo. El implementador los pone en verde.
- **Por qué:** quien escribe el código no lo valida (revisión independiente). Los tests trazan a los criterios de aceptación: `it("[HU-XXX] CAn …")` (ver la entrada de alineación con `design.md`).

## 2026-12-02 · Guardarraíles de disenador-tests: reglas impuestas, no pedidas
- **Decisión:** tres líneas de defensa:
  1. **Hooks `PreToolUse`** en el frontmatter del agente (`.claude/agents/guards/`):
     - `test-files-only.js`: `Write` y `Edit` solo sobre ficheros de test y `docs/encargos/Tarea-N.tests.md`.
     - `bash-tests-only.js`: solo `npx vitest run [--root apps/api|web] <*.test.*>` y `gh issue view <n>`. Rechaza `;`, `&&`, `||`, `|`, backticks, `$`, `>`, `<`, comillas y saltos de línea.
     - `no-implementation-reads.js`: no puede leer `apps/*/src/**` salvo `*.test.*`. `Grep` y `Glob` tienen que llevar una ruta concreta (ni la raíz, ni `apps/`, ni `apps/<ws>/`).
  2. **Comprobación posterior automática:** un hook `Stop` del agente (`scope-stop-hook.js`, que en un subagente se ejecuta como `SubagentStop`) lanza `verify-scope.js` sobre su worktree al terminar. Escribe el veredicto en `.claude/scratchpad/verify-scope/Tarea-<N>.txt` y en `latest-disenador-tests.txt`. El coordinador **lee** ese fichero con `Read`, sin confirmación. Si el veredicto es `REJECT` o `ERROR`, o falta el fichero, rechaza la tarea y la deshace.
     - **Por qué con un hook y no con una orden del coordinador:** `node .claude/agents/guards/verify-scope.js` no está en el `allow` de `settings.json`, que no se puede editar, y pediría confirmación en cada tarea. Los hooks no pasan por el sistema de permisos. El agente no puede falsificar el veredicto porque su hook de escritura solo le deja tocar tests.
     - **Baseline (2026-12-02):** antes, `git status` a secas daba un REJECT falso si el árbol ya tenía cambios: el encargo y los requisitos copiados contaban como si fueran del agente. Ahora `scope-baseline-hook.js`, en la primera herramienta del agente (`PreToolUse` con matcher `*`), guarda en `baseline-<agent_id>.json` los ficheros sucios y su hash. Solo cuentan como del agente los ficheros nuevos o con el contenido cambiado. Si falta el baseline, la comprobación es estricta.
     - **Respaldo:** si falta el fichero del veredicto, el coordinador ejecuta `git status --porcelain --untracked-files=all`, que está en `allow`, y aplica las mismas reglas de alcance.
     - Si el error es de git (por ejemplo, "posesión dudosa"), el veredicto es `ERROR` y se trata como rechazo: si la comprobación no puede ejecutarse, se rechaza.
  3. **Aislamiento:** el coordinador lanza `disenador-tests` en su propio worktree (`isolation: "worktree"`), para que los cambios del implementador en paralelo no aparezcan como falsos positivos en la comprobación.
- **Por qué:** ejecutar tests es ejecutar código. Un test puede escribir en `src/` al ejecutarse y ningún hook previo lo ve. Los hooks son la primera línea; la comprobación con `git diff` es la barrera real. Los hooks se ejecutan en cualquier modo de permisos, a diferencia de las reglas de `settings.json`.
- **Utilidades de test:** van solo en `apps/<ws>/tests/`, nunca en `src/`. Así el bloqueo de lectura no necesita más excepciones que `*.test.*`.
- **Regla:** nunca ejecutar el sistema con `--dangerously-skip-permissions`.

## 2026-12-02 · Contrato técnico de testabilidad (resuelto: manda `e0-base/design.md`)
- **Decisión:** la propuesta inicial queda sustituida por el contrato de `openspec/changes/e0-base/design.md` y `tasks.md` (1.3, 3.1, 3.2):
  - `createApp(opts?: { clock?: Clock; db?: Database }): Express` en `apps/api/src/app.ts`.
  - `type Clock = { now(): Date }` y `createFakeClock(start)` con `advance(ms)` y `set(date)` en `apps/api/src/clock.ts`. Lo crea el implementador; los tests lo importan de `../src/clock`.
  - `openDb(path)` en `apps/api/src/db/index.ts`. Los tests usan `":memory:"` e insertan ellos los datos (p. ej. los 5 usuarios semilla).
  - El tiempo se simula con `clock.advance(...)` o `clock.set(...)`, nunca con esperas ni con el reloj real.
  - Las reglas de negocio van en `apps/api/src/domain/**` como funciones puras con `now: Date`.
  - Nombres: `it("[HU-XXX] CAn <título>")`, un `it` por criterio; bordes `[HU-XXX] CAn [borde] …`; `describe("HU-XXX <título>")` opcional.
  - Tests y helpers solo en `apps/<ws>/tests/`.
- **Por qué:** los tests se escriben antes que el código, así que tienen que saber cómo se construye la app, y el coordinador comprueba los nombres con `Grep`. Si hay conflicto, mandan `design.md`/`tasks.md` y después `docs/decisiones.md`.
- **Dónde:** skill `.claude/skills/test-conventions` y `.claude/agents/disenador-tests.md`.

## 2026-12-02 · Idioma
- Las instrucciones de agentes y skills se escriben en **inglés**. La documentación del equipo y las evidencias, en español.

## 2026-12-02 · Los requisitos se leen de origin/main
- **Sustituida el 2026-12-02:** los requisitos ya están en main.
- **Decisión:** las épicas, las historias y los changes se leen con `git fetch origin` y `git show origin/main:<ruta>`. En `main` local no están. El coordinador copia al árbol del agente los que este necesite.
- **Por qué:** el equipo publica los requisitos en `origin/main`. Leer `main` local da ficheros que no existen o que están desactualizados.

## 2026-12-02 · Coordinador = sesión principal
- **Decisión:** el coordinador se ejecuta con `/ciclo` y `/cambio`; `.claude/agents/coordinador.md` es su definición y nunca se lanza como subagente.
- **Por qué:** solo la sesión principal puede lanzar subagentes y parar en las puertas.
- **Quién la aplica:** coordinador.

## 2026-12-02 · Revisor como QA independiente
- **Decisión:** un agente nuevo, `revisor` (sonnet, sin Write/Edit), da `APTO` / `NO APTO` con el origen del fallo y un informe de seguridad. El coordinador guarda su informe en `docs/evidencias/qa/`.
- **Por qué:** quien escribe el código no lo valida.
- **Quién la aplica:** coordinador, revisor.

## 2026-12-02 · Diseñador e implementador en paralelo
- **Decisión:** se lanzan a la vez desde el mismo encargo. El implementador nunca lee los tests: solo los ejecuta si ya existen. Los tests se integran con `git cherry-pick` del commit del diseñador. El revisor actúa por unidad (change) cuando todas sus tareas están en `[x]`.
- **Por qué:** son dos lecturas independientes de la spec.
- **Quién la aplica:** coordinador.

## 2026-12-02 · Topes
- **Decisión:** 2 vueltas del revisor; el implementador, hasta 3 intentos (haiku, haiku, sonnet); el resto, 2 reintentos. Después decide una persona.
- **Por qué:** según el hint del evento, Haiku cuesta ~20 veces menos que Sonnet; un segundo intento con Haiku compensa si acierta más a menudo que el cociente de precios (H/S). Lo verificamos con el coste real de budget.js y la tabla de modelo por tarea de los informes QA; si el coste real es mucho más parecido, se revisa.
- **Quién la aplica:** coordinador.

## 2026-12-02 · Registro de puertas
- **Decisión:** solo el coordinador escribe en `docs/evidencias/puertas.md`, y solo después de que una persona lo apruebe explícitamente en el chat. Ningún subagente lo edita.
- **Por qué:** la decisión es humana; la escritura no tiene por qué serlo.
- **Quién la aplica:** coordinador.

## 2026-12-02 · Esquema oficial
- **Decisión:** el esquema oficial es `docs/evidencias/sistema-agentes.drawio` (con los PNG en la raíz). El diagrama recoge solo la estructura (roles, flujo, contratos, puertas). Los hooks, las skills y los ficheros concretos van en `docs/evidencias/sistema-agentes.md` y en la definición de cada agente.
- **Por qué:** así el diagrama no se queda viejo con cada cambio.
- **Quién la aplica:** todo el equipo.

## 2026-12-02 · Carpeta de tests
- **Decisión:** siempre `apps/<ws>/tests/` (en plural). Los `tasks.md` de E0–E4 decían `test/`; se corrigieron solo las rutas, sin cambio de comportamiento ni nueva P2.
- **Por qué:** coherencia con el hook del diseñador y con `test-conventions`.
- **Quién la aplica:** autor-specs, disenador-tests.

## 2026-12-02 · Skills sin symlinks
- **Decisión:** `.claude/skills/openspec*` son copias de `.agents/skills/`. Si alguien ejecuta `openspec update`, debe volver a copiar las 7 carpetas.
- **Por qué:** los symlinks no funcionan en Windows ni en NTFS desde Linux.
- **Quién la aplica:** todo el equipo.

## 2026-12-03 · Lecciones del cierre de E1 (e1-estaciones-flota, PR #49)

### Worktree del diseñador: fallo 1, base desde `main` y no desde `HEAD`
- **Decisión:** el worktree de `disenador-tests` debe partir de `HEAD` de la rama de trabajo, con `worktree.baseRef` = `"head"`. Mientras no esté configurado, el encargo se commitea siempre antes de lanzar (Coordinador §5.7.1).
- **Por qué:** con la base en `main` el worktree no contenía el encargo `Tarea-N.md` recién commiteado ni el código de la rama, y el diseñador terminaba sin ficheros o bloqueado (en E0, 2 lanzamientos fallidos de la Tarea-5 por «worktree sin brief»).
- **Estado:** aplicado en `.claude/settings.local.json` (personal y en `.gitignore`), con `{ "worktree": { "baseRef": "head" } }`. No va en `.claude/settings.json`, que no se toca. Como el fichero no se versiona, **cada persona que lance `/ciclo` o `/cambio` debe crearlo en su máquina**; si no, el worktree vuelve a partir de `main`.
- **Cómo crearlo** (desde la raíz del repo, solo si `.claude/settings.local.json` no existe; si ya existe, añade a mano la clave `worktree.baseRef` sin borrar lo que tenga):
  - bash: `printf '{ "worktree": { "baseRef": "head" } }\n' > .claude/settings.local.json`
  - PowerShell: `Set-Content -Path .claude/settings.local.json -Value '{ "worktree": { "baseRef": "head" } }'`
- **Quién la aplica:** cada persona del equipo en su máquina (`settings.local.json`); coordinador (commit previo del encargo).

### Worktree del diseñador: fallo 2, rutas de los guards relativas al worktree
- **Decisión:** los guards (`test-files-only`, `no-implementation-reads`, `no-test-reads`) calculan las rutas relativas a la raíz del worktree del agente y no a la del repo principal. Corregido en `05fd7d5`.
- **Por qué:** con rutas absolutas del repo principal los guards no reconocían los ficheros del worktree. El primer lanzamiento del diseñador de la Tarea-11 terminó con 0 ficheros y sin veredicto, y no se supo si era un fallo del encargo o de los guards.
- **Quién la aplica:** `.claude/agents/guards/*` (equipo); el coordinador comprueba el veredicto `Tarea-N.txt` tras cada lanzamiento.

### Desviación HU-005 CA15: se corrige primero la spec
- **Decisión:** el texto de la opción sin filtro de los desplegables Tipo y Estación no estaba fijado («opción vacía»). El implementador puso `Todos`/`Todas` y el test esperaba una opción sin texto. Se corrigió la spec antes que el test o el código: `tasks.md` 4.4 fija `value=""` y texto `Todos` (Tipo) y `Todas` (Estación) más las 8 estaciones activas. Nuevo P2 (`baf822c`). Después el diseñador ajustó el test (Tarea-17) y el código no se tocó.
- **Por qué:** si el código y la spec divergen no se parchea el código alrededor de la spec (Coordinador §1.4). Una ambigüedad de spec la resuelve una persona y queda escrita antes de tocar nada más.
- **Dónde consta:** `docs/evidencias/trazabilidad.md` (nota de desviación) y `docs/evidencias/qa/e1-estaciones-flota.md`.
- **Quién la aplica:** autor-specs, disenador-tests; el coordinador pide el P2.

### Otras lecciones de E1
- **Tests de infraestructura web fuera de `tests/`:** el setup de vitest va en `apps/web/vitest.setup.ts`. El guard `no-tests` del implementador bloquea `tests/**`, así que un setup dentro de `tests/` rompía `npm test` de web. (P2 rechazado una vez por esto.)
- **Dependencias nuevas = tarea propia con P2:** `npm install` lo ejecuta el coordinador tras la tarea de infraestructura; el implementador no lo hace.
- **Agrupar encargos por sección** de `tasks.md` cuando las tareas son independientes; dividir si dependen (4.0, luego 4.1–4.2, luego 4.3–4.5).
- **Stubs de `fetch` realistas:** un stub que devuelve `[]` para toda ruta rompe las páginas reales. Los tests de UI deben devolver formas válidas para cada endpoint.
- **Verificar lo que afirma un subagente:** `autor-specs` dijo que `GET /api/usuarios` no existía; sí existía en `apps/api/src/routes/usuarios.ts`. No cambió la spec, pero se comprobó con `Read`.
- **Desbloqueos fuera de 07:00–22:00 devuelven 409:** los tests de tarifas que necesitan un instante fuera de horario insertan el préstamo EN_CURSO directamente en la BD (helper `viajeDirecto`) y devuelven por la API. Lo aplica `disenador-tests`. (E3, 2026-12-03)
- **El bono se fija al desbloquear:** `crearPrestamo` guarda `prestamos.bono_aplicado` y `finalizarPrestamo` lo lee; el bono contratado durante el viaje no cuenta (HU-302 CA10). Salió del P2 06c2a66 porque «vigente en el día de inicio» daba PLUS. Lo aplica `autor-specs` al redactar reglas por instante. (E3, 2026-12-03)
- **Corrección de tests sin mapa de traza → commit «Tarea-desconocida»:** el hook nombra así el commit si el diseñador no crea `Tarea-N.tests.md`; el veredicto va a `latest-disenador-tests.txt`. Pedir siempre el mapa (aunque sea mínimo) en los briefs de corrección. Lo aplica el coordinador. (E3, 2026-12-03)

## 2026-12-03 · E4 (incidencias, mantenimiento y panel) · lecciones

### Alinear la spec con el código real antes de implementar
- **Decisión:** antes de lanzar briefs de una épica cuya P2 es anterior a las anteriores, se pasa `autor-specs` para alinear la spec con `main` y se pide una P2 nueva (E4: `6cf9e57`). Halló 8 discrepancias (filtro real `soloDisponibles=true`, devolución en `finalizarPrestamo`, fechas string ISO, `sin_cobro` ya existente, `apiFetch` en web…).
- **Por qué:** evita `SPEC-DESVIADA` a mitad de implementación; en E4 las 24 tareas salieron sin ninguna.
- **Quién la aplica:** coordinador (antes de la primera tarea) y `autor-specs`.

### zod 4: campos ausentes
- **Decisión:** en zod 4 una clave `z.unknown()` es obligatoria; un campo que puede faltar y debe llegar a una regla de dominio (p. ej. `descripcion` → `DESCRIPCION_INVALIDA`) se declara `.optional()`. Costó un intento 2 en la tarea 4.1; se avisa en los briefs de rutas posteriores.
- **Quién la aplica:** implementador (briefs de rutas con zod).

### Un PR puede fusionarse antes del cierre de docs
- **Hecho:** el PR #54 se abrió y fusionó (cabeza `65e760f`, QA APTO) antes del commit de cierre (`f2fdaed`: archivo del change, specs vivas, CHANGELOG, trazabilidad, coste). Se cerró con un PR #55 solo de documentación y `Closes #34..#44`; la P3 se registró sobre el #55.
- **Cómo evitarlo:** empujar la rama y abrir el PR solo después del commit de cierre; no empujar la rama antes de que el `documentador` y el coste estén commiteados, o avisar de que nadie la fusione hasta P3.
- **Quién la aplica:** coordinador (§5.9: push tras el commit de cierre).

### Comprobar la rama antes de cada commit
- **Hecho:** tras la fusión el árbol quedó en `main` y el commit de la fila P3 se hizo ahí por error (no llegó a empujarse: push rechazado). Se rehízo en la rama y `main` local volvió a `origin/main`.
- **Cómo evitarlo:** `git branch --show-current` antes de cada commit de cierre; nunca commitear en `main`.
- **Quién la aplica:** coordinador.

### Criterios con el mismo número en dos historias
- **Hecho:** HU-407 CA12 («vehículo no AVERIADO no se modifica») no es el CA12 que `tasks.md` 4.3 le atribuía (la devolución con grave sin resolver); el brief 5.3 lo incluyó con su criterio real y los dos tests con prefijo `[HU-407] CA12` se complementan.
- **Cómo evitarlo:** contrastar los `CAn` de `tasks.md` con el `Escenario: CAn` de la historia al escribir cada brief.
- **Quién la aplica:** coordinador (briefs) y `autor-specs`.

### Pendientes de reconciliar (no son de E4)
- `docs/decisiones.md` dice 404 para devolver en estación inactiva; E2/HU-404 CA8 y los tests usan 409 `ESTACION_NO_OPERATIVA`.
- HU-403 CA7 y HU-407 CA11 citan `?estado=DISPONIBLE`; el filtro real es `soloDisponibles=true`.
- HU-401 CA14 (estación inactiva) quedó en `it.todo` por un hueco de columna en la spec.
