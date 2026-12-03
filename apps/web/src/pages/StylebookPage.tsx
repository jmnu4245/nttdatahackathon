import { Alerta } from "../ui/Alerta";
import { Boton } from "../ui/Boton";
import { Campo } from "../ui/Campo";
import { CabeceraApp } from "../ui/CabeceraApp";
import { Insignia } from "../ui/Insignia";
import { Tabla } from "../ui/Tabla";
import { Tarjeta } from "../ui/Tarjeta";

const COLORES = [
  { token: "--color-marino", nombre: "Azul marino", hex: "#070F26" },
  { token: "--color-accion", nombre: "Azul NTT", hex: "#0072BC" },
  { token: "--color-accion-hover", nombre: "Azul NTT (hover)", hex: "#005A94" },
  { token: "--color-superficie", nombre: "Superficie", hex: "#F6F8FA" },
  { token: "--color-fondo", nombre: "Fondo", hex: "#FFFFFF" },
  { token: "--color-estado-disponible", nombre: "Verde (disponible)", hex: "#15803D" },
  { token: "--color-estado-reserva", nombre: "Ámbar (mantenimiento/reserva)", hex: "#B45309" },
  { token: "--color-estado-error", nombre: "Rojo (error/bloqueo/incidencia)", hex: "#B91C1C" },
];

const ESPACIOS = [4, 8, 12, 16, 24, 32, 48];

export function StylebookPage() {
  return (
    <main className="stylebook">
      <h1>Stylebook</h1>

      <Tarjeta aria-labelledby="sb-colores">
        <h2 id="sb-colores">Colores</h2>
        <ul className="sb-lista">
          {COLORES.map((c) => (
            <li key={c.token} className="sb-muestra">
              <span className={`sb-color sb-color-${c.token.slice(8)}`} aria-hidden="true" />
              <span>
                {c.nombre} <code>{c.hex}</code>
              </span>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-espaciado">
        <h2 id="sb-espaciado">Espaciado</h2>
        <ul className="sb-lista">
          {ESPACIOS.map((px, i) => (
            <li key={px} className="sb-muestra">
              <span className={`sb-espacio sb-espacio-${i + 1}`} aria-hidden="true" />
              <code>{px} px</code>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-tipografia">
        <h2 id="sb-tipografia">Tipografía</h2>
        <p className="sb-t-s">Texto pequeño · 14 px</p>
        <p className="sb-t-m">Texto base · 16 px</p>
        <p className="sb-t-l">Texto grande · 20 px</p>
        <p className="sb-t-xl">Titular · 28 px</p>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-botones">
        <h2 id="sb-botones">Botones</h2>
        <div className="sb-fila">
          <Boton variante="primario">Primario</Boton>
          <Boton variante="secundario">Secundario</Boton>
          <Boton variante="peligro">Peligro</Boton>
          <Boton disabled>Deshabilitado</Boton>
        </div>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-campos">
        <h2 id="sb-campos">Campos</h2>
        <Campo etiqueta="Nombre de ejemplo">{(p) => <input {...p} />}</Campo>
        <Campo etiqueta="Campo con error" error="Este campo es obligatorio">
          {(p) => <input {...p} />}
        </Campo>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-insignias">
        <h2 id="sb-insignias">Insignias</h2>
        <div className="sb-fila">
          <Insignia tono="verde">Disponible</Insignia>
          <Insignia tono="ambar">Mantenimiento</Insignia>
          <Insignia tono="rojo">Incidencia</Insignia>
        </div>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-alertas">
        <h2 id="sb-alertas">Alertas</h2>
        <Alerta tipo="info">Mensaje informativo</Alerta>
        <Alerta tipo="exito">Operación realizada</Alerta>
        <Alerta tipo="error">Se ha producido un error</Alerta>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-tabla">
        <h2 id="sb-tabla">Tabla</h2>
        <Tabla>
          <thead>
            <tr>
              <th>Vehículo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>BIC-001</td>
              <td>
                <Insignia tono="verde">Disponible</Insignia>
              </td>
            </tr>
            <tr>
              <td>PAT-002</td>
              <td>
                <Insignia tono="ambar">Mantenimiento</Insignia>
              </td>
            </tr>
          </tbody>
        </Tabla>
      </Tarjeta>

      <Tarjeta aria-labelledby="sb-cabecera">
        <h2 id="sb-cabecera">Cabecera de aplicación</h2>
        <CabeceraApp titulo="BiciCampus" navegacion={<a href="#sb-cabecera">Mi cuenta</a>} />
      </Tarjeta>
    </main>
  );
}
