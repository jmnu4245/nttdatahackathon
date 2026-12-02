# Encargos

El **coordinador** escribe aquí un fichero por tarea: `Tarea-N.md`. No copia contenido: solo apunta a los ficheros que cada agente tiene que leer. El **implementador** y el **diseñador de tests** leen el mismo encargo y trabajan en paralelo y sin mirarse el trabajo.

```
coordinador ──escribe──▶ docs/encargos/Tarea-N.md ──lee──▶ implementador    → código
                                                   └─lee──▶ disenador-tests → tests + Tarea-N.tests.md
```

## Formato del encargo (`Tarea-N.md`)

```
- Épica: docs/epicas/EP-03.md
- Historia: docs/historias/US-10.md → escenarios E1, E2
- Change: openspec/changes/us-10-reservar-bici/ (contrato y códigos de error en specs/)
- Tarea: 1.2 de tasks.md
- Alcance: api · POST /api/reservas
- Fichero de tests: tests/reservas.test.js
- Nombres: describe("US-10 / E1 …"), describe("US-10 / E2 …")
```

| Campo | Obligatorio | Notas |
|---|---|---|
| Épica | sí | Copia íntegra en `docs/epicas/`. |
| Historia | sí | Fichero de la historia y escenarios que cubre la tarea. |
| Change | sí | Carpeta del change de OpenSpec. El contrato y los códigos de error están en `specs/`. |
| Tarea | no | Número en `tasks.md` del change. |
| Alcance | sí | `api` o `web`, más el endpoint o la pantalla. |
| Fichero de tests | sí | Ruta **relativa al workspace del alcance**: `api` → `apps/api/`, `web` → `apps/web/`. |
| Nombres | sí | El `describe` exacto de cada escenario: `US-n / Ek …`. |

## Salidas que dejan los agentes aquí

- `Tarea-N.tests.md`: mapa de trazabilidad escenario → test → requisito, escrito por `disenador-tests`.

## De dónde salen los requisitos

Las épicas, las historias y los changes de OpenSpec están en **`origin/main`**, no en `main` local. Antes de escribir un encargo, el coordinador:

1. Ejecuta `git fetch origin`.
2. Lee cada fichero con `git show origin/main:<ruta>`, por ejemplo `git show origin/main:docs/historias/HU-104.md`.
3. Si el agente necesita el fichero y no está en su árbol de trabajo, lo copia a la misma `<ruta>` antes de lanzarlo. Usa `Write`, no la redirección `>`.

## Qué hace el coordinador cuando termina `disenador-tests`

1. Lanzarlo con `isolation: "worktree"`, para que trabaje aislado del implementador. No hace falta que el árbol esté limpio: en su primera herramienta, el agente guarda un *baseline* con los cambios que ya existían (el encargo, los requisitos copiados de `origin/main`…). Lo guarda en `.claude/scratchpad/verify-scope/baseline-<agent_id>.json`. Solo cuentan como suyos los ficheros nuevos o con contenido distinto al del baseline. Si falta el baseline, la comprobación es estricta: cuenta todo lo que salga en `git status`.
2. Al terminar, el hook del agente deja el veredicto de alcance en **`.claude/scratchpad/verify-scope/Tarea-<N>.txt`**. Si el agente no escribió `Tarea-<N>.tests.md`, solo queda `latest-disenador-tests.txt`. El coordinador lo lee con `Read`, sin confirmación. La línea `baseline:` indica si se usó el baseline.
3. Según la primera línea del fichero:
   - `verdict: OK` → acepta los tests e integra el worktree. Integra solo los ficheros del veredicto, no los que ya estaban en el baseline.
   - `verdict: REJECT` o `verdict: ERROR` → rechaza la tarea, descarta los cambios (pide confirmación humana) y la relanza o avisa.
   - **No existe el fichero** → respaldo: `git status --porcelain --untracked-files=all` en el worktree y aplicar las reglas de alcance a mano. Si hay duda, rechazar.
4. Comprobar que `checked_at` es posterior al lanzamiento del agente, para no leer un veredicto antiguo.
