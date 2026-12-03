import type { Estacion } from "../api/client";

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
    <form aria-label="Filtros de vehículos" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label htmlFor="filtro-tipo">Tipo</label>
        <select
          id="filtro-tipo"
          value={value.tipo}
          onChange={(e) => onChange({ ...value, tipo: e.target.value as Filtros["tipo"] })}
        >
          <option value="">Todos</option>
          <option value="BICI">Bici</option>
          <option value="PATINETE">Patinete</option>
        </select>
      </div>
      <div>
        <label htmlFor="filtro-estacion">Estación</label>
        <select
          id="filtro-estacion"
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
      </div>
      <div>
        <label htmlFor="filtro-bateria">Batería ≥</label>
        <input
          id="filtro-bateria"
          type="number"
          min={0}
          max={100}
          value={value.bateriaMin}
          onChange={(e) => onChange({ ...value, bateriaMin: e.target.value })}
        />
      </div>
      <div>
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
