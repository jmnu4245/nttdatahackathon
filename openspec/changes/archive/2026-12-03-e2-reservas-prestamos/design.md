## Context

Stack de `.claude/hints/stack-y-estandares.md`. Decisiones de `docs/decisiones.md` prevalecen. Se asumen implementados `e0-base` y `e1-estaciones-flota`.

## Decisiones

1. **Dominio puro** en `apps/api/src/domain/prestamos.ts`: funciones con `now: Date`, sin BD ni `new Date()`. Las rutas cargan filas, delegan y persisten en transacción `better-sqlite3`; un error no deja efectos.
2. **Precedencia (HU-202)**: `validarAcceso` comprueba en orden R1 `FUERA_DE_SERVICIO`, R2 `VEHICULO_NO_DISPONIBLE`, R3 `USUARIO_BLOQUEADO`, R4 `PRESTAMO_ACTIVO`, R5 `BATERIA_INSUFICIENTE`, R6 `RESERVA_CADUCADA`; devuelve el primer fallo.
3. **Horario**: 07:00:00 a 22:00:00 inclusivo, hora de Madrid, todos los días. `> 22:00:00` o `< 07:00:00` es fuera de servicio. Devolver no tiene restricción horaria.
4. **R2 y reserva propia**: desbloquear admite `DISPONIBLE`, o `RESERVADO` con Reserva `ACTIVA` del mismo usuario. `RESERVADO` por otro, `EN_USO` o `AVERIADO` -> `VEHICULO_NO_DISPONIBLE`. Reservar solo admite `DISPONIBLE`.
5. **Reserva caducada sin mantenimiento (R6)**: si el vehículo está `RESERVADO` por el mismo usuario y `now > expiraEn`, la reserva está caducada; desbloquear devuelve `RESERVA_CADUCADA` y no cambia nada (el mantenimiento es quien la pasa a `CADUCADA`). Tras el mantenimiento el vehículo está `DISPONIBLE` y la reserva `CADUCADA`; el titular que intenta desbloquear recibe `RESERVA_CADUCADA` (se detecta la Reserva `CADUCADA` más reciente del usuario sobre ese vehículo, si no hay otra más reciente consumida). Reserva válida mientras `now <= expiraEn`. Sin ventana temporal: un desbloqueo directo de un vehículo `DISPONIBLE` cuya última reserva propia está `CADUCADA` da `RESERVA_CADUCADA` (decisión confirmada, `docs/decisiones.md` §6).
6. **R4**: usuario con Reserva `ACTIVA` (no caducada o caducada sin procesar) o `Prestamo` `EN_CURSO` -> `PRESTAMO_ACTIVO`. Una reserva con `now > expiraEn` no cuenta como activa (CA6 de HU-203); excepción: R4 se evalúa antes de R6, por lo que una reserva caducada del propio usuario sobre el mismo vehículo cae en R6.
7. **Desbloqueo**: crea `Prestamo` `EN_CURSO` (`inicio = now`, `fin/minutos/estacionDestinoId = null`, `excedido = false`, `estacionOrigenId` = estación del vehículo), vehículo a `EN_USO` con `estacion_id = NULL`, Reserva a `CONSUMIDA`. Código `BC-` + 4 alfanuméricos mayúsculas, reintento ante colisión (UNIQUE).
8. **Devolver** (orden): 404 `PRESTAMO_NO_ENCONTRADO`; 409 `PRESTAMO_YA_FINALIZADO`; 403 `NO_ES_TITULAR`; 422 `PARAMETRO_INVALIDO` (cuerpo sin `estacionId`); 409 `ESTACION_NO_OPERATIVA` (no existe o `activa = 0`); 409 `ESTACION_LLENA` (docksLibres = 0, regla E1 R2). `:id` es el id interno del préstamo. [Orden de PRESTAMO_YA_FINALIZADO/cuerpo inválido respecto a NO_ES_TITULAR: se fija así; la historia solo fija R7 < R8 < R9.]
9. **Minutos**: `ceil((fin - inicio) / 60000)` con la duración real en ms. `excedido = excedidoYa || (fin - inicio) > 4 h` en ms (4 h exactas no exceden; 1 s por encima sí).
10. **Batería (R11)**: patinete `max(0, bateria - floor(minutos / 3))` con `minutos` ya redondeado; bici sigue `null`.
11. **Mantenimiento**: `POST /api/mantenimiento/ejecutar` (sin rol, usa el reloj inyectable `req.app.locals.clock`). Caduca Reservas `ACTIVA` con `now > expiraEn` (reserva -> `CADUCADA`, vehículo -> `DISPONIBLE`) y marca `excedido = true` en préstamos `EN_CURSO` con duración > 4 h. Idempotente. Responde 200 `{ reservasCaducadas, prestamosExcedidos }` (conteo de cambios en esa ejecución).
12. **Usuario bloqueado (E3)**: E2 consulta `estaBloqueado(db, usuarioId, now)` en `apps/api/src/repo/bloqueos.ts`, que lee `usuarios.bloqueado_hasta` (columna que E3 poseerá; E2 la añade como `TEXT NULL` si no existe). Bloqueado si `bloqueado_hasta > now`. Los tests lo preparan escribiendo esa columna.
13. **Frontend**: `ficha de vehículo` con acciones y un panel `PrestamoEnCurso`; mensajes por `code` en un mapa único `apps/web/src/lib/mensajesError.ts`.

## Modelo de datos

- `reservas(id TEXT PK, vehiculo_id TEXT FK, usuario_id TEXT FK, creada_en TEXT, expira_en TEXT, estado TEXT CHECK IN ('ACTIVA','CONSUMIDA','CADUCADA'))`
- `prestamos(id TEXT PK, codigo TEXT UNIQUE, vehiculo_id, usuario_id, estacion_origen_id TEXT, estacion_destino_id TEXT NULL, inicio TEXT, fin TEXT NULL, minutos INTEGER NULL, estado TEXT CHECK IN ('EN_CURSO','FINALIZADO'), excedido INTEGER DEFAULT 0)`
- Fechas ISO 8601 UTC. En BD, repo, tipos `Reserva`/`Prestamo` y JSON son `string` (`toISOString()`); solo los argumentos de reloj (`now`, `inicio`, `fin` en `calcularMinutos`/`esExcedido`) son `Date`. Ver `tasks.md` sección 0. Invariantes: vehículo `EN_USO` <=> `estacion_id` NULL y un préstamo `EN_CURSO`; a lo sumo una reserva `ACTIVA` o préstamo `EN_CURSO` por usuario.

## Riesgos

- Interpretación de R4 frente a R6 (punto 6): se documenta y se cubre con tests de HU-202/HU-203.
- E3 usa `minutos` y `excedido`; no cambiar su semántica.

## Preguntas abiertas

Ninguna abierta. Decisiones resueltas:
- Reserva propia caducada (confirmado por la persona, `docs/decisiones.md` §6, E2): `reservaDeVehiculo` devuelve la reserva más reciente del usuario sobre el vehículo sin ventana temporal; un desbloqueo directo de un vehículo `DISPONIBLE` cuya última reserva propia está `CADUCADA` da `RESERVA_CADUCADA`. Se acepta así.
- Campo de bloqueo de usuario compartido con E3: `usuarios.bloqueado_hasta TEXT NULL` (ISO 8601 UTC; bloqueado si `bloqueado_hasta > now`).
