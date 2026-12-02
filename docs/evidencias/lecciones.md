# Lecciones aprendidas

## Día 2 · integración del sistema de agentes

- Tres ramas de agentes evolucionaron por separado y acabaron contradiciéndose (el nombre del revisor, los topes, quién lee los tests). **Lección:** fijar antes el contrato común (`CLAUDE.md` + diagrama) y que cada rama lo respete.
- Los enlaces de las skills se crearon desde Linux sobre un disco NTFS (formato Interix, `IntxLNK`) y un `git add -A` desde Windows los commiteó rotos. **Lección:** nada de symlinks en un repo con miembros en Windows, y commits con rutas explícitas.
- El diagrama tenía detalles de implementación (hooks, herramientas) que se quedaban viejos. **Lección:** el diagrama solo lleva estructura; los detalles van en `docs/evidencias/sistema-agentes.md`.
- Los `tasks.md` decían `test/` y el hook del diseñador exige `tests/`. **Lección:** un contrato que no está escrito en un único sitio acaba divergiendo.
