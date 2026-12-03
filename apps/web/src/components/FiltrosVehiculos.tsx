import type { Estacion } from "../api/client";
import { Campo } from "../ui/Campo";

export type Filtros = {
  tipo: "" | "BICI" | "PATINETE";
  estacionId: string;
  bateriaMin: string;
  soloDisponibles: boolean;
};

export const FILTROS_VACIOS: Filtros = {
  tipo: "",
  estacionId: "",
  bateriaMin: "",
  soloDisponibles: false,
};

type Props = {
  value: Filtros;
  onChange: (next: Filtros) => void;
  estaciones: Estacion[];
};

/** Filtros de la búsqueda de vehículos (HU-005). */
export function FiltrosVehiculos({ value, onChange, estaciones }: Props) {
  return (
    <form className="ui-formulario" aria-label="Filtros de vehículos" onSubmit={(e) => e.preventDefault()}>
      <Campo etiqueta="Tipo" id="filtro-tipo">
        {(p) => (
          <select
            {...p}
            value={value.tipo}
            onChange={(e) => onChange({ ...value, tipo: e.target.value as Filtros["tipo"] })}
          >
            <option value="">Todos</option>
            <option value="BICI">Bici</option>
            <option value="PATINETE">Patinete</option>
          </select>
        )}
      </Campo>
      <Campo etiqueta="Estación" id="filtro-estacion">
        {(p) => (
          <select
            {...p}
            value={value.estacionId}
            onChange={(e) => onChange({ ...value, estacionId: e.target.value })}
          >
            <option value="">Todas</option>
            {estaciones.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo etiqueta="Batería ≥" id="filtro-bateria">
        {(p) => (
          <input
            {...p}
            type="number"
            min={0}
            max={100}
            value={value.bateriaMin}
            onChange={(e) => onChange({ ...value, bateriaMin: e.target.value })}
          />
        )}
      </Campo>
      <div className="ui-casilla">
        <input
          id="filtro-disponibles"
          type="checkbox"
          checked={value.soloDisponibles}
          onChange={(e) => onChange({ ...value, soloDisponibles: e.target.checked })}
        />
        <label htmlFor="filtro-disponibles">Solo disponibles</label>
      </div>
    </form>
  );
}
