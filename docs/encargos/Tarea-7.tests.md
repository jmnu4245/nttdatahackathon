# Tarea-7 · mapa de tests
Encargo: docs/encargos/Tarea-7.md · Fichero: apps/api/tests/usuarios.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-101 CA1 | [HU-101] CA1 Listado de usuarios demo | specs/usuarios · Listado · `GET /api/usuarios` 200 |
| HU-101 CA1 | [HU-101] CA1 [borde] el listado se ordena por id | tasks 4.3 · orden por id |
| HU-101 CA2 | [HU-101] CA2 Roles válidos | specs/usuarios · roles USUARIO/OPERARIO/GESTOR |
| HU-101 CA2 | [HU-101] CA2 [borde] el esquema rechaza un rol fuera del catálogo | tasks 4.1 · CHECK rol |
| HU-101 CA3 | [HU-101] CA3 Identificación sin credenciales | design.md · Usuarios · `req.usuario = {id,nombre,rol}` |
| HU-101 CA3 | [HU-101] CA3 [borde] sin cabecera la petición se atiende como anónima | design.md · `req.usuario = null` |
| HU-101 CA3 | [HU-101] CA3 [borde] con X-User-Id válido la app atiende sin token ni contraseña | specs/usuarios · sin credenciales |
| HU-101 CA4 | [HU-101] CA4 Usuario inexistente | 422 USUARIO_NO_ENCONTRADO |
| HU-101 CA4 | [HU-101] CA4 [borde] … rutas desconocidas de /api | middleware global, 422 USUARIO_NO_ENCONTRADO |
| HU-101 CA5 | [HU-101] CA5 Sin login, JWT ni OAuth | specs/usuarios · sin auth; 404 RUTA_NO_ENCONTRADA |

## Huecos de la spec
- CA3 "se atiende como OPERARIO" no tiene endpoint observable en E0; se comprueba con una mini-app que monta `identificarUsuario(db)` y `errorHandler` (firmas de tasks 4.2 / 2.2).
- CA5 "enumerar rutas": tasks 4.4 menciona `app._router` (no existe en Express 5); se comprueba con peticiones a rutas típicas de login/registro/token que deben dar 404 RUTA_NO_ENCONTRADA (depende del 404 global de la app).
