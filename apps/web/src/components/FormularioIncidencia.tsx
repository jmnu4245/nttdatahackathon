import { useId, useState } from "react";
import type { FormEvent, JSX } from "react";
import { apiFetch } from "../api/client";
import { mensajeError } from "../lib/mensajesError";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Campo } from "../ui/Campo";

const MAX_DESCRIPCION = 200;
const MENSAJE_FALLBACK = "No se pudo registrar la incidencia.";
const CONFIRMACION = "Incidencia registrada correctamente.";
const AVISO_GRAVE = "La incidencia es grave: el vehículo queda fuera de servicio.";
const AVISO_EXCESO = `La descripción supera el máximo de ${MAX_DESCRIPCION} caracteres.`;

type Tipo = "FRENOS" | "PINCHAZO" | "BATERIA" | "LUCES" | "CADENA" | "OTRO";

const TIPOS_BICI: readonly Tipo[] = ["FRENOS", "PINCHAZO", "LUCES", "CADENA", "OTRO"];
const ETIQUETAS: Readonly<Record<Tipo, string>> = {
  FRENOS: "Frenos",
  PINCHAZO: "Pinchazo",
  BATERIA: "Batería",
  LUCES: "Luces",
  CADENA: "Cadena",
  OTRO: "Otro",
};

/** Lee el `code` y `message` del cuerpo `{ code, message }` de una respuesta fallida. */
async function errorDe(res: Response): Promise<string> {
  try {
    const cuerpo = (await res.json()) as { code?: unknown; message?: unknown };
    const code = typeof cuerpo.code === "string" ? cuerpo.code : "";
    return mensajeError(code, MENSAJE_FALLBACK);
  } catch {
    return mensajeError("", MENSAJE_FALLBACK);
  }
}

interface Props {
  vehiculo: { id: string; tipo?: "BICI" | "PATINETE" };
  onCerrar?: () => void;
}

/** Formulario para reportar una incidencia sobre un vehículo (HU-409). */
export function FormularioIncidencia({ vehiculo, onCerrar }: Props): JSX.Element {
  const idBase = useId();
  const idTipo = `${idBase}-tipo`;
  const idDescripcion = `${idBase}-descripcion`;
  const idContador = `${idBase}-contador`;

  const esPatinete = vehiculo.tipo === "PATINETE";
  const tiposDisponibles: readonly Tipo[] = esPatinete
    ? ["BATERIA", ...TIPOS_BICI]
    : TIPOS_BICI;

  const [tipo, setTipo] = useState<Tipo>("FRENOS");
  const [descripcion, setDescripcion] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const longitud = descripcion.length;
  const excede = longitud > MAX_DESCRIPCION;

  async function enviar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setConfirmacion(null);
    setError(null);
    if (excede) return; // el aviso ya se muestra junto al contador
    setOcupado(true);
    try {
      const id = encodeURIComponent(vehiculo.id);
      const res = await apiFetch(`/api/vehiculos/${id}/incidencias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, descripcion }),
      });
      if (res.ok) {
        const cuerpo = (await res.json()) as { gravedad?: unknown };
        const grave = cuerpo.gravedad === "GRAVE";
        setDescripcion("");
        setTipo("FRENOS");
        setConfirmacion(grave ? `${CONFIRMACION} ${AVISO_GRAVE}` : CONFIRMACION);
      } else {
        setError(await errorDe(res));
      }
    } catch {
      setError(mensajeError("", MENSAJE_FALLBACK));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form
      className="ui-formulario"
      onSubmit={(e) => void enviar(e)}
      noValidate
      aria-label="Reportar incidencia"
    >
      <Campo etiqueta="Tipo de incidencia" id={idTipo}>
        {(p) => (
          <select {...p} value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)}>
            {tiposDisponibles.map((t) => (
              <option key={t} value={t}>
                {ETIQUETAS[t]}
              </option>
            ))}
          </select>
        )}
      </Campo>

      <Campo etiqueta="Descripción" id={idDescripcion}>
        {(p) => (
          <textarea
            {...p}
            value={descripcion}
            rows={4}
            aria-describedby={idContador}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        )}
      </Campo>
      <p id={idContador} aria-live="polite">
        {longitud}/{MAX_DESCRIPCION}
      </p>
      {excede && <Alerta tipo="error">{AVISO_EXCESO}</Alerta>}

      <div className="ui-acciones">
        <Boton type="submit" disabled={ocupado}>
          Enviar
        </Boton>
        {onCerrar && (
          <Boton variante="secundario" onClick={onCerrar}>
            Cerrar
          </Boton>
        )}
      </div>

      {confirmacion && <Alerta tipo="exito">{confirmacion}</Alerta>}
      {error && <Alerta tipo="error">{error}</Alerta>}
    </form>
  );
}
