import type { ReactNode } from "react";

export type TipoAlerta = "info" | "exito" | "error";

export function Alerta({ tipo = "info", children }: { tipo?: TipoAlerta; children: ReactNode }) {
  return (
    <div role={tipo === "error" ? "alert" : "status"} className={`ui-alerta ui-alerta-${tipo}`}>
      {children}
    </div>
  );
}
