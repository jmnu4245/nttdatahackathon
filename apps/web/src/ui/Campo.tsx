import { useId, type ReactNode } from "react";

export interface CampoProps {
  etiqueta: string;
  error?: string;
  /** Id del control; si se omite se genera uno. */
  id?: string;
  /** Recibe el id y los atributos ARIA que debe llevar el control. */
  children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}

export function Campo({ etiqueta, error, id: idPropio, children }: CampoProps) {
  const generado = useId();
  const id = idPropio ?? generado;
  const errorId = `${id}-error`;
  return (
    <div className="ui-campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children({
        id,
        ...(error ? { "aria-invalid": true as const, "aria-describedby": errorId } : {}),
      })}
      {error && (
        <span id={errorId} className="ui-campo-error">
          {error}
        </span>
      )}
    </div>
  );
}
