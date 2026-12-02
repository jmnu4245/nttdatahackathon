# Decisiones del equipo

Formato: fecha · decisión · por qué · quién/qué agente la aplica.

## 2026-12-02 · Encargos como contrato entre agentes
- **Decisión:** el coordinador escribe cada tarea en `docs/encargos/Tarea-N.md` con rutas, no con contenido (formato en `docs/encargos/README.md`). El implementador y el diseñador de tests leen ese mismo fichero y abren solo lo que necesitan.
- **Por qué:** contexto acotado (ahorra tokens) y una única fuente para los dos agentes. `docs/` ya está permitido para editar, así que no hace falta pedir confirmación en cada encargo.

## 2026-12-02 · Tests antes de implementar, desde la spec
- **Decisión:** `disenador-tests` escribe los tests a partir del encargo, la historia, la spec y la épica, **sin leer el código**. Al terminar quedan en rojo. El implementador los pone en verde.
- **Por qué:** quien escribe el código no lo valida (revisión independiente). Los tests trazan a los criterios de aceptación: `it("[HU-XXX] CAn …")` (ver la entrada de alineación con `design.md`).
- **Pendiente:** decidir cómo se verifican los propios tests. De momento no hay puerta humana en este paso.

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
- **Decisión:** las épicas, las historias y los changes se leen con `git fetch origin` y `git show origin/main:<ruta>`. En `main` local no están. El coordinador copia al árbol del agente los que este necesite.
- **Por qué:** el equipo publica los requisitos en `origin/main`. Leer `main` local da ficheros que no existen o que están desactualizados.
