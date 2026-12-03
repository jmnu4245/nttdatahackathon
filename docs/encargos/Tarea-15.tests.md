# Tarea-15 · mapa de tests
Encargo: docs/encargos/Tarea-15.md · Fichero: apps/web/tests/usuarios.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-007 CA1 | [HU-007] CA1 Selector visible | ui-catalogo · Selector de usuario demo · label "Usuario" en cabecera |
| HU-007 CA1 | [HU-007] CA1 [borde] visible también en una ruta de ficha | Header fuera de `<Routes>` |
| HU-007 CA2 | [HU-007] CA2 Opciones del selector | 5 opciones (texto nombre, valor id) |
| HU-007 CA3 | [HU-007] CA3 Usuario por defecto | por defecto u1 |
| HU-007 CA3 | [HU-007] CA3 [borde] getUserId devuelve u1 sin nada guardado | tasks 4.1 `getUserId` |
| HU-007 CA4 | [HU-007] CA4 Cambio de usuario | selección u2 y se mantiene al navegar |
| HU-007 CA5 | [HU-007] CA5 Sin autenticación | sin password ni token (solo `bicicampus.userId` en storage) |
| HU-007 CA6 | [HU-007] CA6 Error al cargar usuarios | "Usuarios no disponibles" (HTTP 500) |
| HU-007 CA6 | [HU-007] CA6 [borde] fallo de red también muestra Usuarios no disponibles | tasks 4.2 |
| HU-007 CA7 | [HU-007] CA7 Carga de usuarios desde la API | GET /api/usuarios al montar |
| HU-007 CA8 | [HU-007] CA8 Persistencia en localStorage | `localStorage['bicicampus.userId']` y recarga |
| HU-007 CA9 | [HU-007] CA9 Cabecera X-User-Id | `apiFetch` envía X-User-Id = u2 |
| HU-007 CA9 | [HU-007] CA9 [borde] sin selección previa la cabecera es u1 | tasks 4.1 |
| HU-007 CA9 | [HU-007] CA9 [borde] la cabecera se lee en cada llamada, no se cachea | tasks 4.1 |
| HU-007 CA9 | [HU-007] CA9 [borde] conserva las cabeceras que pasa el llamante | tasks 4.1 |
| HU-007 CA10 | [HU-007] CA10 Usuario guardado inexistente | vuelve a u1 y lo escribe en localStorage |

## Huecos de la spec
- Navegación entre listado y ficha (CA4): las páginas son stubs en 4.2, así que el test navega con un botón auxiliar de test dentro del `MemoryRouter`.
