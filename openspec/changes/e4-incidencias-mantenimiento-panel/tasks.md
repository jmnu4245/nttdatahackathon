## 1. Esquema y semilla (HU-400)

- [ ] 1.1 Modificar `apps/api/src/db/schema.sql`: tabla `incidencias(id TEXT PK, vehiculo_id TEXT FK vehiculos, usuario_id TEXT FK usuarios, tipo TEXT CHECK IN ('FRENOS','PINCHAZO','BATERIA','LUCES','CADENA','OTRO'), gravedad TEXT CHECK IN ('GRAVE','LEVE'), descripcion TEXT, estado TEXT CHECK IN ('ABIERTA','EN_REPARACION','RESUELTA'), creada_en TEXT, resuelta_en TEXT NULL)`; asegurar `prestamos.sin_cobro INTEGER NOT NULL DEFAULT 0` (definida por E3; añadir solo si no existe). Cubre HU-400 CA1.
- [ ] 1.2 Modificar `apps/api/src/db/seed.ts` y `seed-data.ts`: `INCIDENCIAS` con `INC-001` (B-060, u2, FRENOS, GRAVE, "Freno trasero sin respuesta", ABIERTA, `2026-11-29T09:00:00Z`, `resuelta_en` null) insertada con `INSERT OR IGNORE` dentro de `seedDatabase` (nunca pisa el estado). Cubre HU-400 CA1-CA4.
- [ ] 1.3 Tests `apps/api/tests/incidencias-seed.test.ts` con nombres `[HU-400] CA1 ...` a `CA4`.

## 2. Dominio puro (HU-401, HU-402, HU-406, HU-408)

- [ ] 2.1 Crear `apps/api/src/domain/incidencias.ts` (`now: Date`, sin BD): `type TipoIncidencia`, `type Gravedad`, `type EstadoIncidencia`; `gravedadDeTipo(tipo): Gravedad` (FRENOS/PINCHAZO GRAVE, resto LEVE); `validarDescripcion(d: unknown): string` (trim, 5-200; si no lanza `AppError('DESCRIPCION_INVALIDA', ...)` 422); `validarTipoAplicable(tipo, vehiculoTipo): void` (`BATERIA` solo `PATINETE`, si no `TIPO_NO_APLICABLE` 422). Cubre HU-401 CA3-CA9, CA13.
- [ ] 2.2 En el mismo fichero: `esDuplicada(existentes: {tipo, estado}[], tipo): boolean` (`estado != 'RESUELTA'` y mismo tipo; se filtran usuario y vehículo en el repo); `superaLimiteDiario(creadasHoy: number): boolean` (`>= 5`); `inicioFinDiaMadrid(now): { desde: Date; hasta: Date }`; `esTransicionValida(origen, destino): boolean` (solo ABIERTA->EN_REPARACION y EN_REPARACION->RESUELTA). Cubre HU-402 CA1-CA13, HU-406 CA4.
- [ ] 2.3 En el mismo fichero: `ordenarCola(items)` (GRAVE primero, `creadaEn` ASC, `id` ASC); `calcularDisponibilidad(disponibles: number, total: number, averiados: number): number` (1 decimal, `0` si denominador 0); `ventana7d(now): { desde: Date; hasta: Date }` (`now - 7*24h` a `now`, inclusiva). Cubre HU-405 CA4-CA6, HU-408 CA4-CA7, CA15.
- [ ] 2.4 Tests `apps/api/tests/domain/incidencias.test.ts` con nombres `[HU-401] CA5 ...`, etc.

## 3. Repositorio (HU-401 a HU-408)

- [ ] 3.1 Crear `apps/api/src/repo/incidencias.ts`: `crearIncidencia(db, i)`, `incidenciasDe(db, { usuarioId?, vehiculoId?, tipo? })`, `contarCreadasEntre(db, usuarioId, desde, hasta): number`, `incidenciaPorId(db, id)`, `listarIncidencias(db, estado?)`, `cambiarEstado(db, id, estado, resueltaEn: string | null)`, `hayGravesSinResolver(db, vehiculoId): boolean` (cualquier usuario, `estado != 'RESUELTA'`). Escrituras en transacción; sin efectos si lanza. Cubre HU-402, HU-405, HU-407 CA2-CA6.
- [ ] 3.2 Crear `apps/api/src/repo/panel.ts`: `contarVehiculos(db)`, `viajesEntre(db, desde, hasta)`, `ingresosFinalizadosEntre(db, desde, hasta): number`, `contarAbiertas(db)`, `topSalidas(db, desde, hasta, limite = 3)` (ORDER BY salidas DESC, estacion id ASC; JOIN `estaciones` para `nombre`). Cubre HU-408 CA1-CA17.

## 4. API de incidencias (HU-401 a HU-404)

- [ ] 4.1 Crear `apps/api/src/routes/incidencias.ts`, `POST /api/vehiculos/:id/incidencias` con zod `{ tipo: enum, descripcion: unknown }`. Orden: `requireUser` (422 `USUARIO_NO_ENCONTRADO`); 404 `VEHICULO_NO_ENCONTRADO`; 422 `PARAMETRO_INVALIDO` (tipo fuera del enum); 422 `DESCRIPCION_INVALIDA` (R1); 422 `TIPO_NO_APLICABLE` (R2); 409 `INCIDENCIA_DUPLICADA` (R3); 409 `LIMITE_INCIDENCIAS` (R4). Responde 201 `{ id, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado: 'ABIERTA', creadaEn, resueltaEn: null }`. Permite vehículos `AVERIADO` o en estación inactiva. Cubre HU-401 CA1-CA14, HU-402 CA1-CA13.
- [ ] 4.2 En el mismo handler, tras insertar y en la misma transacción, si `gravedad = 'GRAVE'`: vehículo `DISPONIBLE` -> `AVERIADO` (conserva `estacion_id`); `RESERVADO` -> reserva `ACTIVA` a `CADUCADA` y vehículo `AVERIADO`; `EN_USO` sin cambios y, si `req.usuario.id` es el titular del préstamo `EN_CURSO` del vehículo, `UPDATE prestamos SET sin_cobro = 1`; ya `AVERIADO` sin cambios. `LEVE` no toca el vehículo ni la reserva. No modifica préstamos `FINALIZADO`. Sin códigos de error nuevos. Cubre HU-403 CA1-CA9, HU-404 CA1, CA5, CA6.
- [ ] 4.3 Modificar `apps/api/src/routes/prestamos.ts`, `POST /api/prestamos/:id/devolver` (E2/E3): tras las validaciones de E2 y dentro de su transacción, el estado final del vehículo es `AVERIADO` si `hayGravesSinResolver(db, vehiculoId)` y `DISPONIBLE` si no; mantiene `estacion_id` de destino y batería R11. `sin_cobro = 1` ya lo trata E3 (importe 0, recargo 0, sin `excedido`). Sin cambios en códigos de error (`ESTACION_LLENA`, `ESTACION_NO_OPERATIVA` no marcan nada). Cubre HU-404 CA2-CA5, CA7, CA8, HU-407 CA12.
- [ ] 4.4 Verificar sin código nuevo que `POST /api/vehiculos/:id/reservar` y `/desbloquear` devuelven 409 `VEHICULO_NO_DISPONIBLE` para `AVERIADO` (regla E2 R2) y que `GET /api/vehiculos?estado=DISPONIBLE` excluye `AVERIADO`; añadir tests. Cubre HU-403 CA5-CA7.

## 5. API de cola y ciclo de vida (HU-405 a HU-407)

- [ ] 5.1 En `apps/api/src/routes/incidencias.ts`: `GET /api/incidencias?estado=` con `requireRole('OPERARIO')` (403 `ROL_NO_AUTORIZADO` para usuario y gestor), zod `estado?: ABIERTA|EN_REPARACION|RESUELTA` (422 `PARAMETRO_INVALIDO`); sin `estado` devuelve todas; orden `ordenarCola`; elementos `{ id, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado, creadaEn, resueltaEn }`. Cubre HU-405 CA1-CA11.
- [ ] 5.2 En el mismo fichero: `PATCH /api/incidencias/:id` con zod `{ estado }`. Orden: `requireRole('OPERARIO')` (403); 404 `INCIDENCIA_NO_ENCONTRADA`; 422 `PARAMETRO_INVALIDO`; 409 `TRANSICION_INVALIDA` (incluye mismo estado). Al pasar a `RESUELTA`: `resueltaEn = now` (reloj inyectable `req.app.locals.clock`). Responde 200 con la incidencia. Cubre HU-406 CA1-CA10.
- [ ] 5.3 En el mismo PATCH, al resolver y en la misma transacción: si el vehículo está `AVERIADO` y `!hayGravesSinResolver(db, vehiculoId)` -> `DISPONIBLE` (misma `estacion_id`); si `tipo = 'BATERIA'` -> `vehiculos.bateria = 100` (estado intacto); vehículos no `AVERIADO` no se tocan; `EN_REPARACION` no cambia vehículo ni batería. Cubre HU-407 CA1-CA12, HU-406 CA9.
- [ ] 5.4 Registrar los routers en `apps/api/src/app.ts` (`createApp`) con el `errorHandler` de E0.
- [ ] 5.5 Tests `apps/api/tests/incidencias.test.ts`, `incidencias-efecto.test.ts`, `incidencias-cola.test.ts` (Supertest, reloj martes 1-dic-2026 09:10) con nombres `[HU-401] CA1 ...`.

## 6. API del panel (HU-408)

- [ ] 6.1 Crear `apps/api/src/routes/panel.ts`: `GET /api/panel` con `requireRole('GESTOR')` (403 `ROL_NO_AUTORIZADO`). Responde 200 `{ disponibilidadPct: number, viajesHoy: number, ingresosHoyCent: number, incidenciasAbiertas: { total, grave, leve }, topEstaciones: { id, nombre, salidas }[] }`. Día natural y reglas según design.md decisión 13; reloj inyectable. Registrar en `createApp`. Cubre HU-408 CA1-CA17.
- [ ] 6.2 Tests `apps/api/tests/panel.test.ts` con nombres `[HU-408] CA1 ...` a `CA17` (fronteras 23:59/00:00 y 09:09/09:10).

## 7. Frontend (HU-409, HU-410)

- [ ] 7.1 Crear `apps/web/src/components/FormularioIncidencia.tsx`: selector `tipo` y `textarea` `descripcion` con `<label>`, contador `n/200` visible, botón enviar; `BATERIA` solo si el vehículo es patinete; envía `POST /api/vehiculos/:id/incidencias`; mensaje distinto por `code` (`DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`, `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`) en `apps/web/src/lib/mensajesError.ts`; confirmación y limpieza al éxito; si `gravedad = GRAVE` avisa de que el vehículo queda fuera de servicio; sin scroll horizontal en móvil. Cubre HU-409 CA1-CA7.
- [ ] 7.2 Modificar ficha de vehículo (HU-004) y `PrestamoEnCurso` (HU-208): botón "Reportar incidencia" que abre `FormularioIncidencia` para ese vehículo. Cubre HU-409 CA8.
- [ ] 7.3 Crear `apps/web/src/pages/PanelPage.tsx` (ruta `/panel`): para `GESTOR` muestra "Disponibilidad 100,0 %", "Viajes hoy", "Ingresos 0,00 €" (`formatEuros`), "Incidencias N (M grave)" y top con texto informativo si está vacío; para `OPERARIO` la cola (gravedad, vehículo, tipo, descripción, estado) con botones "Tomar" (-> `EN_REPARACION`) y "Resolver" (-> `RESUELTA`) vía `PATCH`; el gestor no ve botones; `USUARIO` o 403 `ROL_NO_AUTORIZADO` muestra mensaje de acceso no autorizado en castellano. Gravedad con texto, contraste 4,5:1, responsive. Cubre HU-410 CA1-CA9.
- [ ] 7.4 Tests de componentes `apps/web/tests/FormularioIncidencia.test.tsx` y `PanelPage.test.tsx` con nombres `[HU-409] CA1 ...`, `[HU-410] CA1 ...`.
