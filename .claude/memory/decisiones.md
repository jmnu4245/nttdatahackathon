# Decisiones del equipo

Formato: fecha · decisión · por qué · quién/qué agente la aplica.

## 2026-12-02 · Encargos como contrato entre agentes
- **Decisión:** el coordinador escribe cada tarea en `docs/encargos/Tarea-N.md` con rutas, no con contenido (formato en `docs/encargos/README.md`). El implementador y el diseñador de tests leen ese mismo fichero y abren solo lo que necesitan.
- **Por qué:** contexto acotado (ahorra tokens) y una única fuente para los dos agentes. `docs/` ya está permitido para editar, así que no hace falta pedir confirmación en cada encargo.

## 2026-12-02 · Tests antes de implementar, desde la spec
- **Decisión:** `disenador-tests` escribe los tests a partir del encargo, la historia, la spec y la épica, **sin leer el código**. Al terminar quedan en rojo. El implementador los pone en verde.
- **Por qué:** quien escribe el código no lo valida (revisión independiente). Los tests trazan a los escenarios: `describe("US-n / Ek …")`.
- **Guardarraíl:** un hook del agente (`.claude/agents/guards/test-files-only.js`) solo le deja escribir ficheros de test y `docs/encargos/Tarea-N.tests.md`.
- **Pendiente:** decidir cómo se verifican los propios tests. De momento no hay puerta humana en este paso.

## 2026-12-02 · Contrato técnico de testabilidad (propuesta, a validar con quien diseñe el implementador)
- **Decisión:** la API expone `createApp({ db, now })`, con `now: () => Date`, y `createDb(path)` acepta `":memory:"`. Las reglas de negocio van en `apps/api/src/domain/**` como funciones puras con `now: Date`.
- **Por qué:** los tests se escriben antes que el código, así que tienen que saber cómo se construye la app. El reloj inyectado es obligatorio por los estándares (caducidad de 10 min, excesos de 4 h).
- **Dónde:** skill `.claude/skills/test-conventions`. La deben cargar el implementador y el diseñador de tests.

## 2026-12-02 · Idioma
- Las instrucciones de agentes y skills se escriben en **inglés**. La documentación del equipo y las evidencias, en español.
