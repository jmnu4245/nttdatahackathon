# E2 · Reservas y préstamos

Cierre del change `e2-reservas-prestamos` (épica E2, HU-200 a HU-208). El change queda archivado en `openspec/changes/archive/2026-12-03-e2-reservas-prestamos/` y las specs vivas se crean: `reservas`, `prestamos`, `mantenimiento`, `ui-prestamos`.

## Resumen

- **HU-200** `POST /api/vehiculos/:id/reservar`: reserva de 10 minutos con horario, batería mínima y un solo préstamo o reserva por usuario.
- **HU-201** `POST /api/vehiculos/:id/desbloquear`: préstamo `EN_CURSO` con código `BC-XXXX`, con o sin reserva propia.
- **HU-202** Precedencia de reglas R1-R6 (FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, RESERVA_CADUCADA).
- **HU-203** `POST /api/mantenimiento/ejecutar`: caducidad de reservas con reloj inyectable e idempotencia.
- **HU-204** `POST /api/prestamos/:id/devolver`: devolución en estación con minutos redondeados hacia arriba y errores de titular, estación y dock.
- **HU-205** Consumo de batería del patinete al devolver.
- **HU-206** Marcado de préstamos excedidos (más de 4 h) al devolver y por mantenimiento.
- **HU-207** UI de reservar y desbloquear en la ficha del vehículo, con mensajes de error en castellano.
- **HU-208** UI del préstamo en curso (`GET /api/prestamos/en-curso`) con devolución y aviso de exceso.

## Desviación registrada

SPEC-DESVIADA en la Tarea-19 (2.1-2.2): la spec no fijaba las firmas del repositorio. Se corrigió la spec y se aprobó un nuevo P2 `4d6ba36` (firmas del repo, fechas string ISO, tareas 1.5 y 2.3, secciones 3-4 completadas, reserva CADUCADA sin ventana aceptada).

## Huecos de spec abiertos

Pendientes de decisión humana, no bloquean el veredicto APTO:

- HU-208 CA6 «inactiva»: la API no expone `activa` en `GET /api/estaciones` (test `it.todo`).
- HU-207 CA9: solo se comprueba el usuario u1 por defecto (test `it.todo`).

Detalle y resto de notas en `docs/evidencias/trazabilidad.md`.

## Verificación

- QA: `docs/evidencias/qa/e2-reservas-prestamos.md`, veredicto **APTO** (vuelta 1).
- Tests (según el informe de QA): API 392 tests y 9 todo; web 98 tests y 2 todo; sin fallos. Build OK y `npm audit` con 0 vulnerabilidades.
- Trazabilidad por criterio: `docs/evidencias/trazabilidad.md`.

## Puertas

- P1 de HU-200 a HU-208: APROBADA (2026-12-02) en `docs/evidencias/puertas.md`.
- P2 del change: APROBADA, último hash `4d6ba36` en `docs/evidencias/puertas.md`.
- P3: pendiente (aprobación humana de esta PR).

## Issues que cierra

Closes #1
Closes #2
Closes #3
Closes #4
Closes #5
Closes #6
Closes #7
Closes #8
Closes #9
