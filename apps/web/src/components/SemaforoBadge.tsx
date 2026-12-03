import type { Semaforo } from "../api/client";
import { Insignia, type TonoInsignia } from "../ui/Insignia";

/** Tono del sistema de diseño para cada semáforo (contraste texto/fondo >= 4,5:1, HU-003). */
export const SEMAFORO_TONOS: Record<Semaforo, TonoInsignia> = {
  VACIA: "rojo",
  NORMAL: "verde",
  LLENA: "ambar",
};

/** Colores equivalentes del semáforo, conservados por compatibilidad. */
export const SEMAFORO_COLORES: Record<Semaforo, { fondo: string; texto: string }> = {
  VACIA: { fondo: "#b91c1c", texto: "#ffffff" },
  NORMAL: { fondo: "#15803d", texto: "#ffffff" },
  LLENA: { fondo: "#b45309", texto: "#ffffff" },
};

/** Indicador de semáforo: el texto VACIA/NORMAL/LLENA es siempre visible. */
export function SemaforoBadge({ semaforo }: { semaforo: Semaforo }) {
  return (
    <Insignia tono={SEMAFORO_TONOS[semaforo]} className={`semaforo semaforo-${semaforo.toLowerCase()}`}>
      {semaforo}
    </Insignia>
  );
}
