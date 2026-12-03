import type { Semaforo } from "../api/client";

/** Colores del semáforo (contraste texto/fondo >= 4,5:1, HU-003). */
export const SEMAFORO_COLORES: Record<Semaforo, { fondo: string; texto: string }> = {
  VACIA: { fondo: "#b91c1c", texto: "#ffffff" },
  NORMAL: { fondo: "#15803d", texto: "#ffffff" },
  LLENA: { fondo: "#92400e", texto: "#ffffff" },
};

/** Indicador de semáforo: el texto VACIA/NORMAL/LLENA es siempre visible. */
export function SemaforoBadge({ semaforo }: { semaforo: Semaforo }) {
  const colores = SEMAFORO_COLORES[semaforo];
  return (
    <span
      className={`semaforo semaforo-${semaforo.toLowerCase()}`}
      style={{ backgroundColor: colores.fondo, color: colores.texto, padding: "0.1em 0.5em", borderRadius: "0.25em" }}
    >
      {semaforo}
    </span>
  );
}
