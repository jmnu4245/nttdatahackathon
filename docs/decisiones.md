# Decisiones cerradas

Memoria compartida versionada. Resultado de la Puerta 1 (E0–E4). Las decisiones aquí recogidas prevalecen sobre cualquier texto contradictorio en `docs/historias/` y `docs/plan/`.

## 1. Transversales (E0–E4)

### Prioridad y dependencias
- HU-007 (selector de usuario demo) sube a **Must** en E1-plan y depende de HU-001 y HU-101.
- HU-104 (importes en céntimos y formato €) sube a **Must** en E0-plan.

### Reparto E0 ↔ E1 (sin duplicidad)
| HU | Alcance |
|----|---------|
| HU-100 | Solo scaffolding del monorepo y scripts. Se elimina CA5 (el autoseed vive en HU-001). |
| HU-001 | Seed canónico e idempotente (`npm run seed`) de ST-01..09, 80 vehículos y usuarios u1..u5. Autoseed en `npm run dev` solo si la BD está vacía. Se elimina CA6 de HU-101. |
| HU-101 | Backend: `GET /api/usuarios`, middleware `X-User-Id` y roles. Sin login/JWT. |
| HU-007 | Frontend: selector de usuario en cabecera. Persiste en `localStorage`, por defecto u1, envía cabecera `X-User-Id`. |
| HU-103 | Reloj inyectable: `now: Date` en dominio y `createApp({ clock })` en API. Se elimina CA5 (cambio de hora 02:30). |
| HU-104 | Formato español: coma decimal, punto de millar desde 1.000 y espacio normal antes de `€` (normalizar NBSP de `Intl`). |
| HU-105 | Checklist transversal de QA: castellano, responsive, labels, contraste 4,5:1. |

### Identificación de usuario
- Cabecera HTTP `X-User-Id`.
- Si el usuario no existe → 422 `USUARIO_NO_ENCONTRADO`.

### Códigos HTTP
Cuerpo de error siempre `{ code, message }`, con `message` en castellano.

| HTTP | Uso | Códigos |
|------|-----|---------|
| 404 | Recurso inexistente o estación inactiva | `ESTACION_NO_ENCONTRADA`, `VEHICULO_NO_ENCONTRADO`, `PRESTAMO_NO_ENCONTRADO`, `INCIDENCIA_NO_ENCONTRADA` |
| 422 | Validación de entrada | `PARAMETRO_INVALIDO`, `USUARIO_NO_ENCONTRADO`, `FECHA_NO_PERMITIDA`, `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE` |
| 409 | Conflictos de negocio/estado | `VEHICULO_NO_DISPONIBLE`, `PRESTAMO_ACTIVO`, `BATERIA_INSUFICIENTE`, `RESERVA_CADUCADA`, `FUERA_DE_SERVICIO`, `USUARIO_BLOQUEADO`, `ESTACION_LLENA`, `ESTACION_NO_OPERATIVA`, `BONO_YA_ACTIVO`, `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`, `TRANSICION_INVALIDA` |
| 403 | Permisos/titularidad | `NO_ES_TITULAR`, `ROL_NO_AUTORIZADO` |

### Convenciones
- Prefijo `/api` en todos los endpoints.
- Textos de UI propuestos y contraste 4,5:1 confirmados.

## 2. Específicas de E1
- **HU-005**: los vehículos `EN_USO` aparecen en `GET /api/vehiculos` sin filtros y desaparecen con `soloDisponibles=true` o filtrando por `estacionId`. La tabla "Vehículos" va bajo los filtros y sobre el listado (confirmado).
- **HU-006**: `reservable = (estado === 'DISPONIBLE') && !bateriaBaja`. Así B-060 `AVERIADO` tiene `reservable = false` desde E1.

## 3. Específicas de E3
- **Mi cuenta**: `GET /api/usuarios/:id/cuenta`. Valida `X-User-Id === :id`; si no, 403 `NO_ES_TITULAR`.
- **Enum `tipo` de bono**: `BASICO` y `PLUS` (según diccionario de E3).
- **"Total pagado hoy" (R9)**: acumulado de tarifas (`importeCent`, sin recargo) frente al tope diario de 6,00 €.
- **Ventana de R5**: 30 días inclusivos (`>= ultimoExceso - 30d`). Con 3 o más excesos se renueva el bloqueo a `fechaUltimoExceso + 7d`.
- **Semilla de u3 (HU-300)**: 2 préstamos finalizados con `excedido = true`:
  - 2026-11-02 10:00–14:30 (B-001)
  - 2026-11-20 10:00–14:30 (B-002)
  - Bloqueo hasta 2026-11-27 14:30.
- **Fix HU-303 CA6**: cambiar u2 por u1 (sin bono).

## 4. Específicas de E4
- **Cambio de estado**: `PATCH /api/incidencias/:id` con `{ estado }`.
- **Panel** `GET /api/panel`: si el denominador de disponibilidad es 0 se devuelve `0.0`; desempate del top 3 por `estacionId` ascendente.
- **Incidencia GRAVE en viaje en curso (R7)**: el viaje no se cobra ni cuenta como `excedido` para E3.
- **Referencias a E2**: alinear las referencias genéricas a E2 con las rutas y códigos reales de E2 (`POST /api/vehiculos/:id/reservar`, `POST /api/vehiculos/:id/desbloquear`, `POST /api/prestamos/:id/devolver`, `VEHICULO_NO_DISPONIBLE`).

## 5. E5 (stretch)
- No se toca hasta tener E0–E4 en `main`.
