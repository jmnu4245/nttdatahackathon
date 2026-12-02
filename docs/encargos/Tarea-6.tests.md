# Tarea-6 · mapa de tests
Encargo: docs/encargos/Tarea-6.md · Fichero: apps/api/tests/reloj.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-103 CA1 | [HU-103] CA1 Reloj real por defecto | spec reloj · systemClock |
| HU-103 CA1 | [HU-103] CA1 [borde] createApp sin reloj usa systemClock | tasks 3.2 · app.locals.clock |
| HU-103 CA2 | [HU-103] CA2 Reloj inyectado | createFakeClock |
| HU-103 CA2 | [HU-103] CA2 [borde] set fija un nuevo instante | createFakeClock.set |
| HU-103 CA3 | [HU-103] CA3 Avance del reloj simulado | advance(10 min) |
| HU-103 CA3 | [HU-103] CA3 [borde] advance acumula y 1 ms cuenta | advance |
| HU-103 CA4 | [HU-103] CA4 Interpretación en Europe/Madrid | diaMadrid con varios TZ |
| HU-103 CA4 | [HU-103] CA4 [borde] pasada la medianoche de Madrid es el día siguiente | diaMadrid 22:59:59Z/23:00Z |
| HU-103 CA5 | [HU-103] CA5 Funciones puras | diaMadrid independiente del reloj del sistema |
| HU-103 CA5 | [HU-103] CA5 [borde] ningún .ts de domain/ lee el reloj del sistema | tasks 3.3 · sin `new Date(` ni `Date.now(` en src/domain (lectura fs) |
| HU-103 CA6 | [HU-103] CA6 [borde] un endpoint devuelve la hora del reloj simulado y cambia tras advance | app propia con clock inyectado vía HTTP |
| HU-103 CA6 | [HU-103] CA6 Inyección en la API | app.locals.clock |
| HU-103 CA6 | [HU-103] CA6 [borde] ruta desconocida /api responde 404 RUTA_NO_ENCONTRADA | design.md · errores · 404 RUTA_NO_ENCONTRADA |

## Huecos de la spec
- CA5: tasks 3.3 sugiere grep en `src/domain` (requiere fs, prohibido); se comprueba solo la pureza de diaMadrid. `domain/` está vacío en E0.
- CA6: no hay endpoint de tiempo ni orden de rutas definido para añadir una ruta de prueba tras el 404; se comprueba `app.locals.clock`.
