import type { ReactNode } from "react";

export type TonoInsignia = "verde" | "ambar" | "rojo";

/** El texto es obligatorio: el estado nunca se comunica solo con color. */
export function Insignia({ tono, className, children }: { tono: TonoInsignia; className?: string; children: ReactNode }) {
  return <span className={`ui-insignia ui-insignia-${tono}${className ? ` ${className}` : ""}`}>{children}</span>;
}
