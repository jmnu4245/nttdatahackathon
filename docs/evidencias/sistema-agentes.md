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
  F -.->|verifica| S
```

| Agente | Fase | Modelo | Entrada | Salida | Herramientas | Puerta humana |
|---|---|---|---|---|---|---|
| disenador-tests | Calidad | sonnet | `docs/encargos/Tarea-N.md` y los ficheros a los que apunta: historia, change de OpenSpec (`specs/`, `tasks.md`) y épica | Fichero de tests en `apps/<ws>/tests/` con un `it("[HU-XXX] CAn …")` por criterio de aceptación, más casos `[HU-XXX] CAn [borde] …`; mapa `docs/encargos/Tarea-N.tests.md`; informe DONE/BLOCKED con los huecos de la spec | Read/Grep/Glob sin acceso a `apps/*/src/**`; Write/Edit solo en `apps/*/tests/**` y `Tarea-N.tests.md`; Bash solo `npx vitest run <*.test.*>` y `gh issue view <n>` (todo impuesto por hooks) | Ninguna por ahora. La verificación de los tests se decidirá más adelante. |

## Por qué este diseño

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
| 2 · Al terminar el agente | Hook `Stop` → `scope-stop-hook.js` → `verify-scope.js`. Hace `git status` del worktree y lo compara con el baseline que `scope-baseline-hook.js` guarda en la primera herramienta del agente. El veredicto queda en `.claude/scratchpad/verify-scope/Tarea-<N>.txt` y el coordinador lo lee. | Cualquier cambio fuera de `apps/*/tests/**` y `Tarea-N.tests.md`, también los que haga un test al ejecutarse. La tarea se rechaza y se deshace (deshacer pide confirmación humana). |
| 3 · Aislamiento | Worktree propio por agente | Que los cambios de agentes en paralelo se confundan con los suyos. |

Los hooks se ejecutan en cualquier modo de permisos, a diferencia de las reglas de `settings.json`. El sistema no se ejecuta nunca con `--dangerously-skip-permissions`.

## Qué no automatizamos (y por qué)

- **Ejecutar tests es ejecutar código.** Mitigación: hooks de Bash y de lectura, más la comprobación con `git diff` del coordinador después de cada agente. Riesgo residual: efectos fuera del repo (red, ficheros temporales).
