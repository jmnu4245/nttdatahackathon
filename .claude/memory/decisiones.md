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
