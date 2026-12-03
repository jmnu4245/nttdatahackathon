import type { ReactNode } from "react";

export function CabeceraApp({ titulo, navegacion, children }: { titulo: string; navegacion?: ReactNode; children?: ReactNode }) {
  return (
    <header className="ui-cabecera">
      <h1>{titulo}</h1>
      {navegacion && <nav>{navegacion}</nav>}
      {children}
    </header>
  );
}
