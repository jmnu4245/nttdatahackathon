## Context

Stack de `.claude/hints/stack-y-estandares.md`. Decisiones de `docs/decisiones.md` prevalecen. Se asumen implementados `e0-base`, `e1-estaciones-flota`, `e2-reservas-prestamos` y `e3-tarifas-bonos-penalizaciones` (orden E1 -> E2 -> E3 -> E4).

## Decisiones

1. **Dominio puro** en `apps/api/src/domain/incidencias.ts` (sin BD ni `new Date()`): `gravedadDeTipo`, `validarDescripcion`, `validarTipoAplicable`, `esTransicionValida`, `calcularDisponibilidad`, `ventana7d`. Las rutas cargan filas, delegan y persisten en transacción `better-sqlite3`; un error no deja efectos.
2. **Gravedad** derivada: `FRENOS`, `PINCHAZO` -> `GRAVE`; `BATERIA`, `LUCES`, `CADENA`, `OTRO` -> `LEVE`.
3. **Precedencia al reportar**: usuario (422 `USUARIO_NO_ENCONTRADO`, E0) -> 404 `VEHICULO_NO_ENCONTRADO` -> `PARAMETRO_INVALIDO` (tipo fuera del enum) -> R1 `DESCRIPCION_INVALIDA` -> R2 `TIPO_NO_APLICABLE` -> R3 `INCIDENCIA_DUPLICADA` -> R4 `LIMITE_INCIDENCIAS`. Rechazos no consumen cupo. Se permite reportar sobre vehículos `AVERIADO` o en estación inactiva.
4. **Descripción**: `trim()` y longitud 5-200; ausente, vacía o solo espacios -> `DESCRIPCION_INVALIDA`. Se guarda la descripción recortada.
5. **Límite diario**: cuenta incidencias del usuario con `creada_en` en el día natural `Europe/Madrid` de `now` (00:00:00 a 23:59:59). Máximo 5; la sexta -> 409.
6. **Duplicado**: mismo `usuario_id`, `vehiculo_id`, `tipo` con `estado != 'RESUELTA'`.
7. **Efecto GRAVE** (en la misma transacción que el insert):
   - Vehículo `DISPONIBLE` -> `AVERIADO` conservando `estacion_id`.
   - Vehículo `RESERVADO`: reserva `ACTIVA` -> `CADUCADA` (libera cupo de usuario en E2 R4) y vehículo -> `AVERIADO`.
   - Vehículo `EN_USO`: no cambia; si el reportante es el titular del préstamo `EN_CURSO`, `prestamos.sin_cobro = 1`.
   - Vehículo ya `AVERIADO`: sin cambios.
   - Reportar sobre préstamo ya `FINALIZADO` no modifica el cobro.
   - `LEVE` nunca cambia el estado.
8. **Contrato E4 -> E3 (confirmado)**: `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` está definido en `e3-tarifas-bonos-penalizaciones/design.md` (modelo de datos y decisión 6) y en su tarea 1.1; E3 solo lo lee (fuerza `importeCent = 0`, `recargoCent = 0`, `excedido = false`; mantenimiento de E2 no marca excedido). E4 solo lo escribe a 1 al reportar GRAVE del titular con préstamo `EN_CURSO`. La columna la crea la migración de E3; E4 no la redefine (usa `ALTER TABLE ... ADD COLUMN` solo si no existe). Coherente con E2: la tabla `prestamos` de E2 no la incluye.
9. **Devolución (modifica E2 `POST /api/prestamos/:id/devolver`)**: tras validar y en la transacción existente, el vehículo queda `AVERIADO` si existe alguna incidencia `GRAVE` con `estado != 'RESUELTA'` sobre él (de cualquier usuario), evaluada en ese instante; si no, `DISPONIBLE`. Los errores `ESTACION_LLENA`/`ESTACION_NO_OPERATIVA` de E2 se mantienen y no marcan nada. La batería se calcula como en E2 R11.
10. **Rehabilitación al resolver** (`PATCH` a `RESUELTA`): si vehículo `AVERIADO` y no quedan `GRAVE` sin resolver (cualquier usuario) -> `DISPONIBLE` en su `estacion_id`. Si el tipo es `BATERIA` -> `bateria = 100` (el estado no cambia por esto). Vehículo `EN_USO` u otro no `AVERIADO` no se toca. Pasar a `EN_REPARACION` nunca cambia vehículo ni batería.
11. **Ciclo de vida**: `ABIERTA -> EN_REPARACION -> RESUELTA`. Cualquier otra combinación (incluido el mismo estado) -> 409 `TRANSICION_INVALIDA`. Orden de errores en PATCH: usuario -> 403 `ROL_NO_AUTORIZADO` -> 404 `INCIDENCIA_NO_ENCONTRADA` -> 422 `PARAMETRO_INVALIDO` (estado ausente o fuera del enum) -> 409 `TRANSICION_INVALIDA`. [Orden de 404 frente a 422 fijado aquí; las historias solo fijan rol antes que transición.] `resueltaEn = now` solo al resolver.
12. **Cola** `GET /api/incidencias?estado=`: solo `OPERARIO` (el gestor también recibe 403). Sin `estado` devuelve todas. Orden: `GRAVE` primero, luego `creada_en` ASC, luego `id` ASC (determinista). `estado` fuera del enum -> 422 `PARAMETRO_INVALIDO`.
13. **Panel** `GET /api/panel`, solo `GESTOR`:
    - `disponibilidadPct` = `DISPONIBLE / (total - AVERIADO) * 100` redondeado a 1 decimal (número); `0` si el denominador es 0.
    - `viajesHoy`: préstamos con `inicio` en el día natural Madrid de `now` (EN_CURSO y FINALIZADO).
    - `ingresosHoyCent`: suma de `importe_cent + recargo_cent` de préstamos `FINALIZADO` con `fin` en el día.
    - `incidenciasAbiertas`: `{ total, grave, leve }` con `ABIERTA` + `EN_REPARACION`.
    - `topEstaciones`: hasta 3 `{ id, nombre, salidas }` por `estacion_origen_id` con `inicio >= now - 7*24h` y `inicio <= now`; orden salidas DESC, `id` ASC. Sin salidas -> `[]`.
14. **Frontend**: una pantalla `/panel` con dos bloques según rol (`GESTOR` panel, `OPERARIO` cola); `USUARIO` ve mensaje de acceso no autorizado. Formulario `FormularioIncidencia` abierto desde el botón "Reportar incidencia" en la ficha (HU-004) y en `PrestamoEnCurso` (HU-208). Mensajes por `code` en `apps/web/src/lib/mensajesError.ts`. Gravedad con texto, no solo color. Formato `formatEuros` y porcentaje con coma.

## Modelo de datos

- `incidencias(id TEXT PK, vehiculo_id TEXT FK, usuario_id TEXT FK, tipo TEXT CHECK IN ('FRENOS','PINCHAZO','BATERIA','LUCES','CADENA','OTRO'), gravedad TEXT CHECK IN ('GRAVE','LEVE'), descripcion TEXT, estado TEXT CHECK IN ('ABIERTA','EN_REPARACION','RESUELTA'), creada_en TEXT, resuelta_en TEXT NULL)`. Fechas ISO 8601 UTC.
- Semilla: id `INC-001`, B-060, u2, FRENOS, GRAVE, "Freno trasero sin respuesta", ABIERTA, `2026-11-29` (Madrid; se fija `2026-11-29T09:00:00Z`), `INSERT OR IGNORE` (no pisa estado).
- `prestamos.sin_cobro` (ver decisión 8).

## Riesgos

- Dependencia de la devolución de E2/E3: la modificación del estado final debe convivir con el cobro de E3 en la misma transacción.
- Ventana de 7 días inclusiva en ambos extremos (CA15 de HU-408).

## Preguntas abiertas

Ninguna `[PREGUNTA]` abierta. Contrato `sin_cobro` confirmado (decisión 8).
