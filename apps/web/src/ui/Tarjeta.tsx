import type { HTMLAttributes } from "react";

export function Tarjeta({ className, ...resto }: HTMLAttributes<HTMLElement>) {
  return <section className={`ui-tarjeta${className ? ` ${className}` : ""}`} {...resto} />;
}
