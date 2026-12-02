# Sistema de agentes

Diagrama oficial: [`docs/evidencias/sistema-agentes.drawio`](sistema-agentes.drawio), con dos pestañas: «Flujo principal» y «Cambios de requisitos». Las exportaciones en PNG están en la raíz del repo: `sistema-agentes-flujo.png` y `sistema-agentes-cambios.png`.

El diagrama recoge solo la estructura: roles, flujo, contratos y puertas. Las herramientas, los hooks y las skills de cada agente están en su definición, `.claude/agents/<agente>.md`, y en los scripts que esta enlaza (`.claude/agents/guards/`, `.claude/hooks/`). Este documento no los repite para no quedarse desfasado.

## Flujo principal

```mermaid
flowchart TD
  W[Wiki E0–E5 · CR1 · CR2] -->|skill descargar-epicas| EP[docs/epicas/E#lt;N#gt;.md]
  EP --> AN[Analista · sonnet]
  AN --> HU[docs/historias/HU-XXX.md + docs/plan/E#lt;N#gt;-plan.md]
  HU --> P1{Puerta 1 · persona}
  P1 -->|no aprueba| AN
  P1 -->|aprueba| DA[Documentador · haiku · modo A: issues]
  DA --> AS[Autor de specs · sonnet]
  AS --> CH[openspec/changes/e#lt;N#gt;-#lt;slug#gt;/]
  CH --> P2{Puerta 2 · persona}
  P2 -->|no aprueba| AS
  P2 -->|aprueba| CO[Coordinador · /ciclo]
  CO -->|escribe| EN[docs/encargos/Tarea-N.md]
  EN -->|lanza en paralelo| DT[Diseñador de tests · sonnet · worktree]
  EN -->|lanza en paralelo| IM[Implementador · haiku, sonnet al 2.º fallo]
  DT -->|tests aceptados · cherry-pick| TS[apps/#lt;ws#gt;/tests/ + Tarea-N.tests.md]
  IM -->|código| SR[apps/#lt;ws#gt;/src · tasks.md x · commit]
  TS --> RV[Revisor · sonnet]
  SR --> RV
  RV -->|APTO| QA[docs/evidencias/qa/#lt;unidad#gt;.md · lo escribe el coordinador]
  RV -.->|NO APTO · código: nuevo encargo| CO
  RV -.->|NO APTO · test| DT
  RV -.->|NO APTO · spec: SPEC-DESVIADA, decide una persona| P2
  QA --> DC[Documentador · haiku · modo C: archive, CHANGELOG, trazabilidad, PR]
  DC --> P3{Puerta 3 · persona: revisar PR, CI en verde}
  P3 -->|merge| M[main]
```

El diagrama muestra el ciclo de una tarea. El coordinador lo repite para cada tarea de tasks.md; el revisor, el documentador (modo C) y la Puerta 3 actúan una vez por unidad (change), cuando todas sus tareas están en [x].

Las flechas discontinuas son vueltas de corrección: como máximo 2 por unidad; después decide una persona.

Los cambios de requisitos (`/cambio CR<n>`) siguen la segunda pestaña: el coordinador descarga el CR; el analista analiza el impacto (`docs/evidencias/cambios/CAMBIO-NN.md`); viene la **puerta de cambio** (aceptar, reordenar o aplazar); el analista actualiza historias y plan; luego **P1**, el documentador en modo B, el autor de specs y **P2**. Desde ahí se vuelve al flujo normal. El coste y lo que se rompió quedan en `docs/evidencias/cambios-requisitos.md`.

## Agentes

| Agente | Modelo | Entrada (rutas) | Salida | Puerta |
|---|---|---|---|---|
| coordinador | sonnet · sesión principal (`/ciclo`, `/cambio`); nunca se lanza como subagente | Estado del repo, `CLAUDE.md`, `docs/decisiones.md`, `docs/evidencias/puertas.md`, `tasks.md` del change | Encargos `docs/encargos/Tarea-N.md`, lanzamiento de los subagentes, auditoría con git, informe QA en `docs/evidencias/qa/`, filas de `puertas.md` | Presenta P1, P2, P3 y PC; escribe la fila solo tras la aprobación explícita de la persona |
| analista | sonnet | `docs/epicas/<ID>.md` + `docs/epicas/E0.md`; en un cambio, el diff o el CR | `docs/historias/HU-XXX.md` (Gherkin) + `docs/plan/<ID>-plan.md`; en un cambio, `docs/evidencias/cambios/CAMBIO-NN.md` | P1 (historias y plan); PC en cambios |
| autor-specs | sonnet | Historias aprobadas, su épica, `docs/decisiones.md` | `openspec/changes/<change-id>/` (proposal, design, tasks, specs delta), validado con `--strict` | P2 (spec y contrato técnico) |
| disenador-tests | sonnet · worktree propio | Solo `docs/encargos/Tarea-N.md` (y lo que cita) | `apps/<ws>/tests/*.test.ts` en rojo + `docs/encargos/Tarea-N.tests.md`; commit de tests que el coordinador integra con cherry-pick | Necesita P2 aprobada |
| implementador | haiku; 3.er intento en sonnet | Solo `docs/encargos/Tarea-N.md` (y lo que cita) | Código en `apps/<ws>/src`, tarea `[x]` en `tasks.md`, commit; o `SPEC-DESVIADA` | Necesita P2 aprobada (lo comprueba un hook) |
| revisor | sonnet · solo lectura | `openspec/changes/<change-id>/`, sus historias, los tests, `git diff main...HEAD`, `docs/decisiones.md` | En su respuesta: `APTO`/`NO APTO`, origen del fallo, tabla criterio → test, hallazgos, informe de seguridad | Su `APTO` es la condición para P3 |
| documentador | haiku | Modo y rutas: historias aprobadas (A), `CAMBIO-NN.md` (B), change + informe QA (C) | Issues de GitHub (A, B); `openspec archive`, `CHANGELOG.md`, trazabilidad y PR `Closes #n` (C) | A tras P1 · B tras PC/P1 · C tras `APTO`, antes de P3 |

Topes: 2 vueltas `NO APTO` del revisor por unidad; hasta 3 intentos del implementador por encargo (haiku, haiku con la salida de los tests que fallaron, sonnet); el resto de subagentes, 2 reintentos. Después decide una persona. El informe QA de cada unidad registra qué modelo resolvió cada tarea.

## Por qué este diseño

- **El coordinador es la sesión principal.** Solo la sesión principal puede lanzar subagentes y parar en las puertas para hablar con la persona. `.claude/agents/coordinador.md` es su definición; `/ciclo` y `/cambio` la activan.
- **Diseñador e implementador en paralelo, sin verse.** Los dos leen el mismo encargo y, desde él, la misma spec. El diseñador no ve el código y el implementador no ve los tests, solo puede ejecutarlos. Son dos lecturas independientes de la spec: si discrepan, el fallo sale a la luz en vez de quedar oculto. Lanzarlos a la vez además ahorra tiempo.
- **Quien escribe el código no lo valida.** El revisor es un agente aparte, sin permisos de escritura. Dice de quién es el fallo (código, test o spec), y así el coordinador sabe por qué flecha roja volver.
- **Modelos según la dificultad.** Haiku para lo mecánico (implementar tareas muy especificadas, documentar) y Sonnet para lo que exige razonar (historias, specs, tests con casos límite, revisión). Si Haiku falla, repite una vez con la salida de los tests que fallaron y, si vuelve a fallar, el tercer intento va en Sonnet. El informe QA registra qué modelo resolvió cada tarea: el escalado se mide, no se supone.
- **Rutas, no contenido.** Los subagentes reciben rutas y leen lo que necesitan. El contexto se mantiene pequeño y el estado vive en ficheros, así que `/ciclo` puede retomarse después de un `/clear`.
- **La spec manda.** Si el código y la spec divergen, se corrige primero la spec (autor-specs + P2) y después el código. Nunca se parchea el código para esquivarla.

## Qué no automatizamos

Decide siempre una persona:
- Aprobar historias, specs y PR (P1, P2, P3) y los cambios de requisitos (PC: aceptar, reordenar o aplazar).
- Push, PR y merge a `main`.
- Qué hacer ante `SPEC-DESVIADA` o cuando se agotan las vueltas.
- Qué épica atacar y qué recortar.

El coordinador escribe en `puertas.md`, pero solo para registrar una decisión que la persona ha tomado de forma explícita en el chat.

Riesgos residuales que aceptamos:
- **Ejecutar tests es ejecutar código.** Los guardas limitan lo que puede hacer cada agente y el coordinador revisa el diff después de cada uno, pero un test podría tener efectos fuera del repo (red, ficheros temporales).
- **Los tests no se pueden leer, pero sí ejecutar, y eso filtra algo.** Cuando un test falla, la salida muestra el valor esperado frente al recibido. Aceptamos esa fuga parcial porque es lo que permite al implementador corregir. Si el fallo no se explica con la spec, devuelve `SPEC-DESVIADA` en lugar de ajustarse al valor.
- **Los guardas de Bash son heurísticos.** Reducen las vías de escape, pero no las cierran del todo. Lo compensan los guardas de escritura, la P2, el revisor y la revisión del diff en la P3.
