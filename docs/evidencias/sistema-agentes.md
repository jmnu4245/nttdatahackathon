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
| disenador-tests | Calidad | sonnet | `docs/encargos/Tarea-N.md` y los ficheros a los que apunta: historia, change de OpenSpec (`specs/`, `tasks.md`) y épica | Fichero de tests con un `describe("US-n / Ek …")` por escenario, más casos `[borde]`; mapa `docs/encargos/Tarea-N.tests.md`; informe DONE/BLOCKED con los huecos de la spec | Read, Glob, Grep, Write/Edit (limitado por hook a ficheros de test), Bash (`npx vitest run`) | Ninguna por ahora. La verificación de los tests se decidirá más adelante. |

## Por qué este diseño

- **disenador-tests**
  - Escribe los tests desde la spec y **antes** que el código, sin leer la implementación. Así la validación es independiente de quien implementa.
  - Recibe solo la ruta del encargo y lee lo que necesita, lo que ahorra contexto.
  - Usa Sonnet porque convertir escenarios en tests con casos límite exige razonar; Haiku se queda corto.
  - Un hook `PreToolUse` en su frontmatter le impide escribir fuera de los ficheros de test.
  - Comparte convenciones con el implementador a través de la skill `test-conventions`: `createApp({ db, now })`, reloj inyectado y errores `{ code, message }`.

## Qué no automatizamos (y por qué)

- (pendiente)
