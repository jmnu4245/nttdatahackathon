# Trazabilidad

Cadena por criterio: `Épica → HU → Regla → spec → test → commit/PR`.
Las historias de E0 no tienen reglas R propias (ver «Reglas de la épica que cubre» en cada HU); la unidad trazable es el criterio `CAn`.

| Épica | HU | Regla | Spec | Test | Commit/PR |
|---|---|---|---|---|---|
| E0 | HU-100 | CA1 Arranque con un solo comando | `openspec/specs/monorepo/spec.md` | `apps/api/tests/monorepo.test.ts` · "[HU-100] CA1" | e0-base · PR pendiente |
| E0 | HU-100 | CA2 Sin servicios externos | `openspec/specs/monorepo/spec.md` | `apps/api/tests/monorepo.test.ts` · "[HU-100] CA2" | e0-base · PR pendiente |
| E0 | HU-100 | CA3 Script seed disponible en la raíz | `openspec/specs/monorepo/spec.md` | `apps/api/tests/monorepo.test.ts` · "[HU-100] CA3" | e0-base · PR pendiente |
| E0 | HU-100 | CA4 Scripts esperados por CI | `openspec/specs/monorepo/spec.md` | `apps/api/tests/monorepo.test.ts` · "[HU-100] CA4" | e0-base · PR pendiente |
| E0 | HU-101 | CA1 Listado de usuarios demo | `openspec/specs/usuarios/spec.md` | `apps/api/tests/usuarios.test.ts` · "[HU-101] CA1" | e0-base · PR pendiente |
| E0 | HU-101 | CA2 Roles válidos | `openspec/specs/usuarios/spec.md` | `apps/api/tests/usuarios.test.ts` · "[HU-101] CA2" | e0-base · PR pendiente |
| E0 | HU-101 | CA3 Identificación sin credenciales | `openspec/specs/usuarios/spec.md` | `apps/api/tests/usuarios.test.ts` · "[HU-101] CA3" | e0-base · PR pendiente |
| E0 | HU-101 | CA4 Usuario inexistente | `openspec/specs/usuarios/spec.md` | `apps/api/tests/usuarios.test.ts` · "[HU-101] CA4" | e0-base · PR pendiente |
| E0 | HU-101 | CA5 Sin login, JWT ni OAuth | `openspec/specs/usuarios/spec.md` | `apps/api/tests/usuarios.test.ts` · "[HU-101] CA5" | e0-base · PR pendiente |
| E0 | HU-102 | CA1 Formato de error de negocio | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA1" | e0-base · PR pendiente |
| E0 | HU-102 | CA2 Códigos de la épica tal cual | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA2" | e0-base · PR pendiente |
| E0 | HU-102 | CA3 Entrada inválida | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA3" | e0-base · PR pendiente |
| E0 | HU-102 | CA4 Mensajes en castellano | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA4" | e0-base · PR pendiente |
| E0 | HU-102 | CA5 Recurso inexistente | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA5" | e0-base · PR pendiente |
| E0 | HU-102 | CA6 Permisos | `openspec/specs/errores/spec.md` | `apps/api/tests/errores.test.ts` · "[HU-102] CA6" | e0-base · PR pendiente |
| E0 | HU-103 | CA1 Reloj real por defecto | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA1" | e0-base · PR pendiente |
| E0 | HU-103 | CA2 Reloj inyectado | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA2" | e0-base · PR pendiente |
| E0 | HU-103 | CA3 Avance del reloj simulado | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA3" | e0-base · PR pendiente |
| E0 | HU-103 | CA4 Interpretación en Europe/Madrid | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA4" | e0-base · PR pendiente |
| E0 | HU-103 | CA5 Funciones puras | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA5" | e0-base · PR pendiente |
| E0 | HU-103 | CA6 Inyección en la API | `openspec/specs/reloj/spec.md` | `apps/api/tests/reloj.test.ts` · "[HU-103] CA6" | e0-base · PR pendiente |
| E0 | HU-104 | CA1 Formato de importes | `openspec/specs/importes/spec.md` | `apps/web/tests/formatEuros.test.ts` · "[HU-104] CA1" | e0-base · PR pendiente |
| E0 | HU-104 | CA2 Almacenamiento y API en céntimos enteros | `openspec/specs/importes/spec.md` | `apps/api/tests/importes.test.ts` · "[HU-104] CA2" | e0-base · PR pendiente |
| E0 | HU-104 | CA3 Sin errores de coma flotante | `openspec/specs/importes/spec.md` | `apps/api/tests/importes.test.ts` · "[HU-104] CA3" | e0-base · PR pendiente |
| E0 | HU-104 | CA4 Importe no entero rechazado | `openspec/specs/importes/spec.md` | `apps/api/tests/importes.test.ts` · "[HU-104] CA4" | e0-base · PR pendiente |
| E0 | HU-104 | CA5 Formato español sin NBSP | `openspec/specs/importes/spec.md` | `apps/web/tests/formatEuros.test.ts` · "[HU-104] CA5" | e0-base · PR pendiente |
| E0 | HU-105 | CA1–CA6 Checklist transversal de QA | n/a (fuera de e0-base) | pendiente (se verifica sobre E1–E4) | pendiente · no cerrada por esta PR |
