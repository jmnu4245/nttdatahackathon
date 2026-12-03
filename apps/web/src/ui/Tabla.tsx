import type { TableHTMLAttributes } from "react";

/** Tabla con contenedor desplazable para pantallas estrechas. */
export function Tabla({ className, ...resto }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="ui-tabla-contenedor">
      <table className={`ui-tabla${className ? ` ${className}` : ""}`} {...resto} />
    </div>
  );
}
