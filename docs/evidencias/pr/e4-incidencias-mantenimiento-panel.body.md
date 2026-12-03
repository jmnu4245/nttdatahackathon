# E4 · Incidencias, mantenimiento y panel

Cierre del change `e4-incidencias-mantenimiento-panel` (épica E4, HU-400 a HU-410). El change queda archivado en `openspec/changes/archive/2026-12-03-e4-incidencias-mantenimiento-panel/` y las specs vivas se crean: `incidencias`, `efecto-vehiculo`, `panel`, `ui-incidencias`.

## Resumen

- **HU-400** Dato semilla de la incidencia FRENOS GRAVE de B-060 (`npm run seed`, idempotente, sin pisar el estado).
- **HU-401** Reporte de incidencia (`POST /api/vehiculos/:id/incidencias`) con validación de descripción (5 a 200 caracteres), BATERIA solo en patinete y gravedad derivada del tipo.
- **HU-402** Duplicados (409 `INCIDENCIA_DUPLICADA`) y límite de 5 incidencias por usuario y día natural en Europe/Madrid (409 `LIMITE_INCIDENCIAS`); los rechazados no consumen cupo.
- **HU-403** Efecto GRAVE: vehículo AVERIADO conservando su estación, reserva caducada si estaba reservado; averiado no operable (409 `VEHICULO_NO_DISPONIBLE`).
- **HU-404** Incidencia durante un viaje en curso: la GRAVE del titular deja el viaje sin cobro; la LEVE no altera el cobro.
- **HU-405** Cola del operario (`GET /api/incidencias?estado=`), ordenada por gravedad, antigüedad e `id`; solo OPERARIO.
- **HU-406** Ciclo de vida (`PATCH /api/incidencias/:id`): ABIERTA a EN_REPARACION a RESUELTA; otras transiciones 409 `TRANSICION_INVALIDA`.
- **HU-407** Resolver: rehabilita el vehículo cuando no quedan GRAVE sin resolver; batería de patinete a 100 al resolver BATERIA.
- **HU-408** Panel del gestor (`GET /api/panel`): disponibilidad, viajes e ingresos de hoy, incidencias abiertas y top 3 estaciones; solo GESTOR.
- **HU-409** Interfaz para reportar una incidencia (formulario, mensajes por código de error, aviso de grave).
- **HU-410** Interfaz del panel de flota y de la cola del operario según el rol activo, con formato español.

## Desviaciones y correcciones de spec

- Sin correcciones de spec registradas en este change. La aprobación P2 `6cf9e57` (spec alineada con el código real de `main`) consta en `docs/evidencias/puertas.md`.

## Deuda anotada (hallazgos QA no bloqueantes)

Veredicto QA `APTO` (vuelta 1). Quedan como deuda, pendientes de decisión humana:

1. **HU-401 CA14** (estación inactiva): `it.todo` por un hueco de columna en la spec; el caso de vehículo AVERIADO sí está probado.
2. **Redacción desfasada:** HU-403 CA7 y HU-407 CA11 citan `?estado=DISPONIBLE`; el filtro real es `soloDisponibles=true`.
3. **Trazabilidad de HU-407 CA12:** repartida entre `incidencias-resolver.test.ts` e `incidencias-devolucion.test.ts`; entre ambos cubren el escenario completo.
4. **Estación inactiva al devolver:** `docs/decisiones.md` dice 404 y HU-404 CA8 y `design.md` dicen 409 `ESTACION_NO_OPERATIVA`. Código de E2, no tocado por este diff; reconciliar `decisiones.md` aparte.
5. **Aproximaciones en jsdom:** HU-409 CA7 y HU-410 CA9 (accesibilidad y contraste) no se comprueban visualmente.

## Verificación

- QA: `docs/evidencias/qa/e4-incidencias-mantenimiento-panel.md`, veredicto **APTO** (vuelta 1). Los 119 criterios CA de HU-400..HU-410 aparecen con el prefijo `[HU-XXX] CAn` en los tests.
- Tests (según el informe de QA): API 788 passed y 10 todo (38 ficheros); web 156 passed y 2 todo (13 ficheros). Sin fallos.
- `npm run build` correcto en api y web; `npm audit` con 0 vulnerabilidades.
- Trazabilidad por criterio: `docs/evidencias/trazabilidad.md` (sección E4).

## Puertas

- P1 de HU-400 a HU-410: APROBADA (2026-12-02) en `docs/evidencias/puertas.md`.
- P2 del change: APROBADA, último hash `6cf9e57` en `docs/evidencias/puertas.md`.
- P3: pendiente (aprobación humana de esta PR con CI en verde).

## Issues que cierra

Closes #34
Closes #35
Closes #36
Closes #37
Closes #38
Closes #39
Closes #40
Closes #41
Closes #42
Closes #43
Closes #44

🤖 Generated with [Claude Code](https://claude.com/claude-code)
