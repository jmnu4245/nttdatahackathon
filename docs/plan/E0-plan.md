# Plan E0 · Contexto y base transversal

Estado de las historias: `HU-100` a `HU-104` en `aprobada` (Puerta 1); `HU-105` en `borrador` (checklist transversal de QA). Rango HU-100..199 reservado a E0.

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-100](../historias/HU-100.md) | Arranque local y scripts del monorepo | Must | S | - |
| 2 | [HU-103](../historias/HU-103.md) | Reloj simulable en Europe/Madrid | Must | M | HU-100 |
| 3 | [HU-102](../historias/HU-102.md) | Contrato de errores de negocio y validación | Must | S | HU-100 |
| 4 | [HU-101](../historias/HU-101.md) | Usuarios demo y roles (sin autenticación) | Must | S | HU-100, HU-102 |
| 5 | [HU-104](../historias/HU-104.md) | Importes en céntimos y formato en euros | Must | S | HU-100 |
| 6 | [HU-105](../historias/HU-105.md) | Interfaz en castellano, responsive y accesible | Should | M | HU-100 |

Notas de coherencia:
- Ninguna Must depende de una Should ni de una historia posterior.
- HU-101 comparte datos con HU-001 (usuarios semilla, E1) y HU-007 (selector UI, E1). HU-001 sigue siendo quien carga los usuarios; HU-101 aporta el contrato `/api/usuarios` y el modelo de roles. Recomendable implementar HU-100..103 antes que E1.
- HU-104 es Must por decisión (importes en céntimos y formato €); HU-105 es un checklist transversal de QA (Should) que no bloquea a ninguna Must.
- Reparto: HU-100 solo scaffolding; HU-001 (E1) seed y autoseed; HU-101 backend `X-User-Id`; HU-007 (E1) selector UI.
