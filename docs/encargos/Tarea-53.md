- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-403.md → criterios CA5, CA6, CA7
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 4.4 de tasks.md (tarea solo de tests, sin código de producción)
- Alcance: api · POST /api/vehiculos/:id/reservar, POST /api/vehiculos/:id/desbloquear, GET /api/vehiculos
- Fichero de tests: tests/incidencias-acceso.test.ts
- Nombres: it("[HU-403] CAn <título del criterio>") para n = 5..7; bordes: it("[HU-403] CAn [borde] …"). Reloj dentro de 07:00-22:00 Madrid (R1 FUERA_DE_SERVICIO precede a VEHICULO_NO_DISPONIBLE). El filtro real de disponibles es `GET /api/vehiculos?soloDisponibles=true` (el parámetro `estado` no existe).

## Para el implementador (el diseñador de tests no usa esta sección)
- No aplica: tarea solo de tests; no se lanza implementador.
