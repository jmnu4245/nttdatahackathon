import { useId, useState } from "react";
import type { FormEvent, JSX } from "react";
import { apiFetch, getUserId } from "../api/client";
import { mensajeError } from "../lib/mensajesError";
import type { BonoCuenta } from "../lib/tiposCuenta";
import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Campo } from "../ui/Campo";

const ZONA = "Europe/Madrid";
const MENSAJE_FALLBACK = "No se pudo contratar el bono.";

const formatoDia = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Día de calendario de hoy en Europe/Madrid como `YYYY-MM-DD`. */
function hoyMadrid(): string {
  const partes = Object.fromEntries(
    formatoDia.formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return `${partes.year}-${partes.month}-${partes.day}`;
}

/** Lee el `message` del cuerpo `{ code, message }` de una respuesta fallida, o el `code` como respaldo. */
async function errorDe(res: Response): Promise<string> {
  try {
    const cuerpo = (await res.json()) as { code?: unknown; message?: unknown };
    const code = typeof cuerpo.code === "string" ? cuerpo.code : "";
    if (typeof cuerpo.message === "string" && cuerpo.message.length > 0) {
      return cuerpo.message;
    }
    return mensajeError(code, MENSAJE_FALLBACK);
  } catch {
    return mensajeError("", MENSAJE_FALLBACK);
  }
}

interface Props {
  onContratado: () => void;
}

/** Contratación de bono desde «Mi cuenta» (HU-309): tipo, fecha de inicio y confirmación. */
export function ContratarBono({ onContratado }: Props): JSX.Element {
  const idBase = useId();
  const idTipo = `${idBase}-tipo`;
  const idDesde = `${idBase}-desde`;

  const [abierto, setAbierto] = useState(false);
  const [tipo, setTipo] = useState<BonoCuenta["tipo"]>("BASICO");
  const [desde, setDesde] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  function abrir(): void {
    setDesde(hoyMadrid());
    setError(null);
    setAbierto(true);
  }

  async function confirmar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setOcupado(true);
    setError(null);
    try {
      const id = encodeURIComponent(getUserId());
      const res = await apiFetch(`/api/usuarios/${id}/bonos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, desde }),
      });
      if (res.ok) {
        setAbierto(false);
        onContratado();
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
    <div>
      <Boton onClick={abrir}>Contratar bono</Boton>

      {abierto && (
        <form onSubmit={(e) => void confirmar(e)} noValidate aria-label="Contratar bono">
          <Campo etiqueta="Tipo de bono" id={idTipo}>
            {(p) => (
              <select
                {...p}
                value={tipo}
                onChange={(e) => setTipo(e.target.value as BonoCuenta["tipo"])}
              >
                <option value="BASICO">BASICO (5 € / 30 días)</option>
                <option value="PLUS">PLUS (9 € / 30 días)</option>
              </select>
            )}
          </Campo>

          <Campo etiqueta="Fecha de inicio" id={idDesde}>
            {(p) => (
              <input
                {...p}
                type="date"
                min={hoyMadrid()}
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
              />
            )}
          </Campo>

          <Boton type="submit" disabled={ocupado}>
            Confirmar
          </Boton>

          {error && <Alerta tipo="error">{error}</Alerta>}
        </form>
      )}
    </div>
  );
}
