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
