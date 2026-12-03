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
| E1 | HU-001 | CA1 Carga de estaciones | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA1" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA2 Carga de flota | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA3 Batería de patinetes | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA4 Reparto por estación ST-0n | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA4" (it.each, 8 casos) | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA5 Estación inactiva sin vehículos | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA6 Ubicación del vehículo averiado | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA6" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA7 Usuarios demo de E0 (y borde: sin bonos ni préstamos) | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA7" y "[HU-001] CA7 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA8 Idempotencia del seed (y borde: no pisa estados) | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA8" y "[HU-001] CA8 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA9 Seed automático en dev con BD vacía | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA9" y "[HU-001] CA9 [borde]" (solo lógica; `server.ts` no se ejecuta en test) | e1-estaciones-flota · PR pendiente |
| E1 | HU-001 | CA10 Dev no recarga una BD con datos | `openspec/specs/seed/spec.md` | `apps/api/tests/seed.test.ts` · "[HU-001] CA10" (solo lógica; ver nota) | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA1 Solo estaciones activas (R1) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA1" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA2 Contrato de resumen (7 campos) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA3 Cifras por estación (R2, R3) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA3" (it.each); `apps/api/tests/domain/catalogo.test.ts` · "[HU-002] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA4 Orden alfabético en castellano (R7) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA4" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA5 Docks libres con vehículo averiado (R2) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA5"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-002] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA6 Vehículo en uso (R2) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA6"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-002] CA6" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA7 Vehículo reservado (R2, R3) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-002] CA7"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-002] CA7" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA8 Interfaz de listado | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estaciones-page.test.tsx` · "[HU-002] CA8" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA9 Estado de carga | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estaciones-page.test.tsx` · "[HU-002] CA9" | e1-estaciones-flota · PR pendiente |
| E1 | HU-002 | CA10 Estado de error y Reintentar | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estaciones-page.test.tsx` · "[HU-002] CA10" y "[HU-002] CA10 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA1 Estación normal (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA1" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA2 Vacía sin ningún vehículo físico (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA2"; `apps/api/tests/estaciones.test.ts` · "[HU-003] CA2 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA3 Vacía con vehículos no disponibles (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA4 Estación llena y borde de prioridad (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA4" y "[HU-003] CA4 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA5 Vacía y llena a la vez: prevalece LLENA (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA6 Un solo disponible no es vacía (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA6" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA7 Último dock libre no es llena (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA7" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA8 Solo patinetes de batería baja disponibles (R4) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-003] CA8" | e1-estaciones-flota · PR pendiente |
| E1 | HU-003 | CA9 Semáforo en el listado de la UI (y colores con contraste) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estaciones-page.test.tsx` · "[HU-003] CA9" y "[HU-003] CA9 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA1 Ficha con vehículos presentes (R1, R2, R3, R7) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-004] CA1" y "[HU-004] CA1 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA2 Vehículos ordenados por id (R7) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-004] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA3 Campos mínimos de cada vehículo | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-004] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA4 Estación inactiva: 404 ESTACION_NO_ENCONTRADA (R1) | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-004] CA4" y "[HU-004] CA4 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA5 Estación inexistente: 404 ESTACION_NO_ENCONTRADA | `openspec/specs/estaciones/spec.md` | `apps/api/tests/estaciones.test.ts` · "[HU-004] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA6 Navegar desde el listado con "Ver" | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estaciones-page.test.tsx` · "[HU-004] CA6" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA7 Volver al listado y contenido de la ficha | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estacion-page.test.tsx` · "[HU-004] CA7" y "[HU-004] CA7 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA8 URL inexistente o inactiva: "Estación no encontrada" | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estacion-page.test.tsx` · "[HU-004] CA8" | e1-estaciones-flota · PR pendiente |
| E1 | HU-004 | CA9 Carga y error de la ficha | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estacion-page.test.tsx` · "[HU-004] CA9" y "[HU-004] CA9 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA1 Filtro por tipo y batería (R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA1"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA1" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA2 Bicis con batería mínima (R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA2"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA3 bateriaMin sin tipo (R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA3"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA4 bateriaMin = 0 (frontera inferior) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA4"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA4" y "[HU-005] CA4 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA5 bateriaMin = 100 (frontera superior) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA5"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA6 Filtros combinados Y (R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA6"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA6" y "[HU-005] CA6 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA7 Combinación de los cuatro filtros (R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA7"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA7" y "[HU-005] CA7 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA8 soloDisponibles omitido equivale a false | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA8"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA8" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA9 soloDisponibles inválido: 422 PARAMETRO_INVALIDO | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA9" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA10 Estación inactiva sin vehículos (R1) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA10" y "[HU-005] CA10 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA11 Sin filtros: 80 vehículos por id (R7) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA11"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA11" y "[HU-005] CA11 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA12 Batería fuera de rango: 422 | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA12" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA13 Batería negativa o no numérica: 422 | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA13" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA14 Tipo desconocido: 422 | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA14" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA15 Interfaz de filtros (**desviación**, ver nota) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-005] CA15 Interfaz de filtros" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA16 Tabla de resultados bajo los filtros | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-005] CA16" (y bordes) | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA17 Sin filtros no hay tabla | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-005] CA17" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA18 Resultados vacíos en la UI | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-005] CA18" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA19 Carga y error de la búsqueda | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-005] CA19" (y 2 bordes) | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA20 Vehículo EN_USO visible sin filtros (R2, R5) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA20"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA20" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA21 Vehículo EN_USO desaparece con soloDisponibles | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA21"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA21" | e1-estaciones-flota · PR pendiente |
| E1 | HU-005 | CA22 Vehículo EN_USO desaparece al filtrar por estación | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-005] CA22"; `apps/api/tests/domain/catalogo.test.ts` · "[HU-005] CA22" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA1 Patinete bajo el umbral (R6) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA1" y "[HU-006] CA1 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA2 Patinete en el umbral (20 no es baja) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA3 Batería 0 y batería null | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA3" y "[HU-006] CA3 [borde]"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA3" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA4 Patinetes bajo el umbral siguen visibles | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA4"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA4" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA5 Bicis reservables sin batería baja | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA5"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA6 Contrato de la API sin texto de aviso | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA6" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA7 Aviso en la búsqueda (UI) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/filtros-vehiculos.test.tsx` · "[HU-006] CA7" (y borde) | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA8 Aviso en la ficha (UI) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estacion-page.test.tsx` · "[HU-006] CA8" y "[HU-006] CA8 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA9 Sin aviso en bicis (UI) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/estacion-page.test.tsx` · "[HU-006] CA9" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA10 Averiado no reservable (R6) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA10"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA10" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA11 Reservado o EN_USO no reservable (R6) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA11" y "[HU-006] CA11 [borde]"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA11" | e1-estaciones-flota · PR pendiente |
| E1 | HU-006 | CA12 Batería baja independiente del estado (R6) | `openspec/specs/vehiculos/spec.md` | `apps/api/tests/domain/catalogo.test.ts` · "[HU-006] CA12" y "[HU-006] CA12 [borde]"; `apps/api/tests/vehiculos.test.ts` · "[HU-006] CA12" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA1 Selector visible en cabecera (y en ficha) | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA1" y "[HU-007] CA1 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA2 Opciones del selector | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA2" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA3 Usuario por defecto u1 | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA3" y "[HU-007] CA3 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA4 Cambio de usuario y persistencia al navegar | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA4" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA5 Sin autenticación | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA5" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA6 Error al cargar usuarios | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA6" y "[HU-007] CA6 [borde]" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA7 Carga de usuarios desde la API | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA7" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA8 Persistencia en localStorage | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA8" | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA9 Cabecera X-User-Id en cada llamada | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA9" y bordes | e1-estaciones-flota · PR pendiente |
| E1 | HU-007 | CA10 Usuario guardado inexistente vuelve a u1 | `openspec/specs/ui-catalogo/spec.md` | `apps/web/tests/usuarios.test.tsx` · "[HU-007] CA10" | e1-estaciones-flota · PR pendiente |

### Notas de E1

- **Desviación · HU-005 CA15 (opción sin filtro).** La spec decía «opción vacía» sin fijar el texto visible. El implementador puso «Todas»/«Todos». La spec se corrigió en `tasks.md` 4.4 (P2 `baf822c`): `value=""`, texto «Todas» en Estación y «Todos» en Tipo, más las 8 estaciones activas. Se ajustó el test de CA15 (Tarea-17) y el código no se tocó. Aprobación: P2 `baf822c` en `docs/evidencias/puertas.md`.
- **HU-001 CA9 y CA10 (cobertura parcial).** El test verifica la lógica `isDatabaseEmpty` → `seedDatabase`. La llamada en `apps/api/src/server.ts` no tiene test (no es testeable sin `listen`); se verificó leyendo el código en QA.
- **Cobertura de UI de HU-002 a HU-007.** Los tests de UI usan datos simulados que reproducen la semilla de HU-001; los nombres de las 8 estaciones de los stubs no se han leído de la semilla (ver `docs/encargos/Tarea-16.tests.md`).
- Mapas de tests de origen: `docs/encargos/Tarea-11.tests.md` … `Tarea-17.tests.md`. Veredicto QA: `docs/evidencias/qa/e1-estaciones-flota.md` (APTO, vuelta 0).
