---
name: descargar-epicas
description: Descarga las épicas del hackathon (E0–E5, y CR1/CR2 si se piden) desde la wiki del evento y las guarda literales e íntegras en docs/epicas/. Usar cuando haya que traer o actualizar las épicas, o cuando se publique un cambio de requisitos.
---

# Descargar épicas

Fuente de verdad de URLs y de cómo funciona la wiki: `.claude/hints/epicas.md`. Es el único fichero de pistas que esta skill lee.

## Reglas

1. **Usa `WebFetch` directamente**, desde esta propia sesión. **Nunca** lances un subagente (ni `Agent`, ni `web-fetch`, ni ningún otro) para descargar.
2. **Base de la wiki**: la URL de la wiki indicada en `.claude/hints/epicas.md` (la que termina en `NTTDATAxUPV-Agentic-Hackathon/`).
3. **Guarda cada épica literal e íntegra** en `docs/epicas/<ID>.md` (`E0.md` … `E5.md`, `CR1.md`, `CR2.md`). No resumas, no reformatees, no edites, no omitas secciones, reglas, números ni códigos de error.
   - Pide a `WebFetch` el contenido íntegro y literal del fichero en el prompt (por ejemplo: "Devuelve el texto íntegro y literal del fichero, sin resumir ni omitir nada").
   - Tras escribir, comprueba que el fichero no es un resumen (longitud coherente, secciones presentes).
4. **Épicas a descargar**:
   - Por defecto: `E0`–`E5`.
   - `CR1` y `CR2` solo si el usuario los pide explícitamente.
5. **404 en CR1/CR2**: informa "aún no publicada" para esa épica y **no reintentes** ni busques alternativas.
6. **Caché**: pide `epicas/CR1.md` y `epicas/CR2.md` directamente. Para el índice, usa `epicas/index.json?v=N` con un valor de `N` nuevo en cada ejecución (por ejemplo, la fecha y hora actuales en formato `YYYYMMDDHHMM`), para evitar una respuesta cacheada.
7. **Versiones previas**: antes de sobrescribir un fichero existente, anota su tamaño en caracteres (`wc -m`). No borres ni renombres copias anteriores.

## Procedimiento

1. Lee `.claude/hints/epicas.md` y localiza la URL base de la wiki.
2. (Opcional, recomendado) Pide `<base>epicas/index.json?v=<N>` para ver qué está publicado.
3. Para cada épica a descargar, pide `<base>epicas/<ID>.md` con `WebFetch` y guarda el resultado literal en `docs/epicas/<ID>.md`.
4. Si alguna solicitud devuelve 404 (CR1/CR2), márcala como "aún no publicada" y sigue con el resto.
5. Al terminar, ejecuta `wc -m docs/epicas/*.md` y muestra una tabla con el tamaño en caracteres de cada fichero.
6. **Avisa** de cualquier fichero cuyo tamaño haya cambiado respecto al que existía antes de la descarga, indicando el tamaño anterior y el nuevo. Si no existía, indícalo como "nuevo".

## Salida esperada

- Lista de ficheros guardados en `docs/epicas/`, con su tamaño en caracteres.
- Épicas no publicadas (404), si las hay.
- Avisos de cambios de tamaño respecto a la versión anterior.
- No se modifican requisitos ni se crean cambios de OpenSpec: si la wiki publica un cambio de requisitos, eso se gestiona aparte (ver `.claude/hints/epicas.md`).
