import type { ButtonHTMLAttributes } from "react";

export type VarianteBoton = "primario" | "secundario" | "peligro";

export interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
}

export function Boton({ variante = "primario", className, type = "button", ...resto }: BotonProps) {
  return (
    <button
      type={type}
      className={`ui-boton ui-boton-${variante}${className ? ` ${className}` : ""}`}
      {...resto}
    />
  );
}
