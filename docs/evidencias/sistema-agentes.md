# Sistema de agentes

## Mapa

```mermaid
flowchart LR
  C[coordinador] -->|escribe| E[docs/encargos/Tarea-N.md]
  E -->|lee| I[implementador]
  E -->|lee| T[disenador-tests]
  T -->|tests en rojo| F[apps/*/tests/*.test.*]
  T -->|trazabilidad| M[docs/encargos/Tarea-N.tests.md]
  I -->|código| S[apps/*/src]
  I -.->|solo ejecuta, no lee| F
  F -.->|verifica| S
```

| Agente | Fase | Modelo | Entrada | Salida | Herramientas | Puerta humana |
|---|---|---|---|---|---|---|
| implementador | Implementación | haiku | `docs/encargos/Tarea-N.md` y los ficheros a los que apunta: change de OpenSpec (`specs/`, `design.md`, `tasks.md`), `docs/decisiones.md`, `.claude/hints/stack-y-estandares.md` y la skill `test-conventions` | Código en `apps/<ws>/src` para una sola tarea, tarea marcada `[x]` en `tasks.md`, commit `feat(<área>): <tarea> (HU-XXX)`; informe de 4 líneas o `SPEC-DESVIADA` | Read/Grep/Glob sin acceso a los tests; Write/Edit solo fuera de tests y solo con P2 aprobada; Bash solo `npx vitest`, `git add/commit/status/diff` y `openspec` de lectura (todo impuesto por hooks) | P2 previa: sin fila `P2 · <change> · APROBADA` en `docs/evidencias/puertas.md` no puede escribir en `src/` |
| disenador-tests | Calidad | sonnet | `docs/encargos/Tarea-N.md` y los ficheros a los que apunta: historia, change de OpenSpec (`specs/`, `tasks.md`) y épica | Fichero de tests en `apps/<ws>/tests/` con un `it("[HU-XXX] CAn …")` por criterio de aceptación, más casos `[HU-XXX] CAn [borde] …`; mapa `docs/encargos/Tarea-N.tests.md`; informe DONE/BLOCKED con los huecos de la spec | Read/Grep/Glob sin acceso a `apps/*/src/**`; Write/Edit solo en `apps/*/tests/**` y `Tarea-N.tests.md`; Bash solo `npx vitest run <*.test.*>` y `gh issue view <n>` (todo impuesto por hooks) | Ninguna por ahora. La verificación de los tests se decidirá más adelante. |

## Por qué este diseño

- **implementador**
  - Usa Haiku porque las tareas llegan muy especificadas (fichero, firma, reglas y códigos de error en `tasks.md` y `specs/`). Si el revisor rechaza el resultado, el coordinador reintenta con Sonnet; así el escalado se mide en lugar de suponerse.
  - **No lee los tests**, igual que `disenador-tests` no lee `src/`. Los dos parten de la misma spec y el encargo, de modo que cada uno es un control independiente del otro. La independencia no depende de que el agente se porte bien: la refuerzan el worktree propio del diseñador y el hook `no-test-reads.js`.
  - Sí puede **ejecutar** el fichero de tests del encargo si ya existe. Si fallan y la spec no lo explica, devuelve `SPEC-DESVIADA` en vez de adivinar. Si aún no existen, no los espera.
  - Una sola tarea por encargo y un commit por tarea: el diff es pequeño y fácil de revisar en la P3.

- **disenador-tests**
  - Escribe los tests desde la spec y **antes** que el código, sin leer la implementación. Así la validación es independiente de quien implementa.
  - Recibe solo la ruta del encargo y lee lo que necesita, lo que ahorra contexto.
  - Usa Sonnet porque convertir escenarios en tests con casos límite exige razonar; Haiku se queda corto.
  - Comparte convenciones con el implementador a través de la skill `test-conventions`, alineada con `openspec/changes/e0-base/design.md`: `createApp({ clock, db })`, `createFakeClock(start)` con `advance`/`set`, `openDb(":memory:")` y errores `{ code, message }` según el catálogo de `design.md`.

## Guardarraíles: el sistema impone las reglas, no solo las pide

| Línea | Mecanismo | Qué impide |
|---|---|---|
| 1 · Antes de cada herramienta | Hook `test-files-only.js` (Write/Edit) | Escribir implementación, encargos o configuración. |
| | Hook `bash-tests-only.js` (Bash) | `git`, `gh` con escritura, `npm`, `npx tsx -e`; encadenar, redirigir o expandir órdenes. |
| | Hook `no-implementation-reads.js` (Read/Grep/Glob) | Leer o buscar en `apps/*/src/**`: los tests salen de la spec, no del código. |
| | Hook `guard-puertas.js` (Write/Edit, implementador) | Escribir en `apps/*/src/` o `packages/*/src/` sin un change activo y una fila `P2 · <change> · APROBADA` en `docs/evidencias/puertas.md`. |
| | Hook `guard-puertas.js no-tests` (Write/Edit, implementador) | Crear o editar tests (`tests/`, `*.test.*`, `*.spec.*`). |
| | Hook `no-test-reads.js` (Read/Grep/Glob, implementador) | Leer o buscar en `apps/*/tests/**`, en `*.test.*`/`*.spec.*` y en `docs/encargos/Tarea-*.tests.md`; Grep/Glob sin `path` o sobre la raíz, `apps/`, `apps/<ws>/`, `docs/` o `docs/encargos/`. |
| | Hook `implementador-bash.js` (Bash, implementador) | Escribir en `apps/` o `packages/` por shell, `git push/pull/merge/rebase/reset/checkout/switch`, `gh`, `npm run dev` y leer tests por shell (`cat`, `type`, `Get-Content`, `head`, `tail`, `less`, `more`, `grep`, `rg`, `sed`, `awk`). |
| | Hook `post-edit-test.js` (PostToolUse, implementador) | No bloquea: tras editar `apps/<ws>/src/X`, ejecuta su test y devuelve un resumen PASS/FAIL. |
| 2 · Al terminar el agente | Hook `Stop` → `scope-stop-hook.js` → `verify-scope.js`. Hace `git status` del worktree y lo compara con el baseline que `scope-baseline-hook.js` guarda en la primera herramienta del agente. El veredicto queda en `.claude/scratchpad/verify-scope/Tarea-<N>.txt` y el coordinador lo lee. | Cualquier cambio fuera de `apps/*/tests/**` y `Tarea-N.tests.md`, también los que haga un test al ejecutarse. La tarea se rechaza y se deshace (deshacer pide confirmación humana). |
| 3 · Aislamiento | Worktree propio por agente | Que los cambios de agentes en paralelo se confundan con los suyos. |

Los hooks se ejecutan en cualquier modo de permisos, a diferencia de las reglas de `settings.json`. El sistema no se ejecuta nunca con `--dangerously-skip-permissions`.

## Qué no automatizamos (y por qué)

- **Ejecutar tests es ejecutar código.** Mitigación: hooks de Bash y de lectura, más la comprobación con `git diff` del coordinador después de cada agente. Riesgo residual: efectos fuera del repo (red, ficheros temporales).
- **Los tests no se pueden leer, pero sí ejecutar, y eso filtra algo.** Cuando un test falla, la salida de vitest muestra el valor esperado frente al recibido. Aceptamos esta fuga parcial: es información de un caso concreto, no el fichero de tests, y es lo que permite al implementador corregir su código. Si el fallo no se explica con la spec, el agente devuelve `SPEC-DESVIADA` en lugar de ajustarse al valor.
- **Los guardas del implementador son heurísticos en Bash.** `implementador-bash.js` se basa en expresiones regulares; reduce la vía de escape pero no la cierra del todo. Lo compensan los hooks de Write/Edit, la P2 y la revisión del diff en la P3.
