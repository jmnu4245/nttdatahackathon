# Plan E5 · [Stretch] Exportar mis viajes a CSV

Estado de las historias: todas en `borrador` (pendientes de aprobación humana).

Épica stretch: se aborda solo tras cerrar E1-E4 y los cambios. Todas las historias son `Could`.

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-500](../historias/HU-500.md) | Endpoint CSV: selección, orden y titularidad | Could | M | - |
| 2 | [HU-501](../historias/HU-501.md) | Formato del CSV (BOM, columnas, fechas, importes) | Could | M | HU-500 |
| 3 | [HU-502](../historias/HU-502.md) | Botón "Descargar mis viajes" en Mi cuenta | Could | S | HU-500, HU-501 |

Notas de coherencia:
- No hay historias `Must`; ninguna restricción Must/Should se viola.
- Dependencias externas: préstamos `FINALIZADO` con importe y recargo (E2/E3), usuarios demo de E0 (HU-001) y pantalla "Mi cuenta" (E3). Deben existir antes de HU-500/HU-502.
- HU-500 puede probarse con cabecera mínima; el formato completo lo verifica HU-501.
- Datos semilla de E0: u2 y u3 (con sus préstamos) se cargan en E3, no en E5; HU-501 CA9/CA10 los reutilizan.
