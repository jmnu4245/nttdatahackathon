# Encargos

El **coordinador** escribe aquí un fichero por tarea: `Tarea-N.md`. No copia contenido: solo apunta a los ficheros que cada agente tiene que leer. El **implementador** y el **diseñador de tests** leen el mismo encargo y trabajan en paralelo y sin mirarse el trabajo.

```
coordinador ──escribe──▶ docs/encargos/Tarea-N.md ──lee──▶ implementador    → código
                                                   └─lee──▶ disenador-tests → tests + Tarea-N.tests.md
```

## Formato del encargo (`Tarea-N.md`)

```
- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-101.md → criterios CA1, CA2, CA3, CA4, CA5
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/)
- Tarea: 4.5 de tasks.md
- Alcance: api · GET /api/usuarios, middleware X-User-Id
- Fichero de tests: tests/usuarios.test.ts
- Nombres: it("[HU-101] CAn <título del criterio>") para n = 1..5; bordes: it("[HU-101] CAn [borde] …")
```

| Campo | Obligatorio | Notas |
|---|---|---|
| Épica | sí | Copia íntegra en `docs/epicas/`. |
| Historia | sí | Fichero de la historia y criterios de aceptación (`CAn`) que cubre la tarea. |
| Change | sí | Carpeta del change de OpenSpec. El contrato está en `design.md` y `specs/`; el catálogo de errores, en `e0-base/design.md`. |
| Tarea | no | Número en `tasks.md` del change. |
| Alcance | sí | `api` o `web`, más el endpoint o la pantalla. |
| Fichero de tests | sí | Ruta **relativa al workspace del alcance** (`api` → `apps/api/`, `web` → `apps/web/`) y siempre dentro de `tests/` (en plural). |
| Nombres | sí | Un `it("[HU-XXX] CAn <título del criterio>")` por criterio; bordes `[HU-XXX] CAn [borde] …`. `describe("HU-XXX <título>")` es opcional. El coordinador lo comprueba con `Grep`. |

## Salidas que dejan los agentes aquí

- `Tarea-N.tests.md`: mapa de trazabilidad criterio → test → requisito, escrito por `disenador-tests`.

## De dónde salen los requisitos

Las épicas, las historias y los changes de OpenSpec están en **`origin/main`**, no en `main` local. Antes de escribir un encargo, el coordinador:

1. Ejecuta `git fetch origin`.
2. Lee cada fichero con `git show origin/main:<ruta>`, por ejemplo `git show origin/main:docs/historias/HU-104.md`.
3. Si el agente necesita el fichero y no está en su árbol de trabajo, lo copia a la misma `<ruta>` antes de lanzarlo. Usa `Write`, no la redirección `>`.

## Qué hace el coordinador cuando termina `disenador-tests`

1. Lanzarlo con `isolation: "worktree"`, para que trabaje aislado del implementador. No hace falta que el árbol esté limpio: en su primera herramienta, el agente guarda un *baseline* con los cambios que ya existían (el encargo, los requisitos copiados de `origin/main`…). Lo guarda en `.claude/scratchpad/verify-scope/baseline-<agent_id>.json`. Solo cuentan como suyos los ficheros nuevos o con contenido distinto al del baseline. Si falta el baseline, la comprobación es estricta: cuenta todo lo que salga en `git status`.
2. Al terminar, el hook del agente deja el veredicto de alcance en **`.claude/scratchpad/verify-scope/Tarea-<N>.txt`**. Si el agente no escribió `Tarea-<N>.tests.md`, solo queda `latest-disenador-tests.txt`. El coordinador lo lee con `Read`, sin confirmación. La línea `baseline:` indica si se usó el baseline.
3. Según la primera línea del fichero:
   - `verdict: OK` → acepta los tests. El hook Stop ya ha hecho commit en la rama del worktree solo de los ficheros del veredicto (`git add -- <ficheros>`, nunca `-A`), con el mensaje `[<HU-XXX o Tarea-N>] tests: <Tarea-N>`. El coordinador integra con `git merge --ff-only <rama del worktree>`. Según la línea `commit:` del veredicto:
     - `commit: <sha>` → integrar con `git merge --ff-only`.
     - `commit: ERROR <motivo>` → el veredicto sigue siendo OK, pero no hay commit: revisar el motivo y hacer el commit a mano, solo de los ficheros del veredicto.
     - `commit: skipped (main working tree, …)` → el agente no corrió en un worktree; no hay nada que integrar con merge.
   - `verdict: REJECT` o `verdict: ERROR` → rechaza la tarea, descarta los cambios (pide confirmación humana) y la relanza o avisa.
   - **No existe el fichero** → respaldo: `git status --porcelain --untracked-files=all` en el worktree y aplicar las reglas de alcance a mano. Si hay duda, rechazar.
4. Comprobar que `checked_at` es posterior al lanzamiento del agente, para no leer un veredicto antiguo.
