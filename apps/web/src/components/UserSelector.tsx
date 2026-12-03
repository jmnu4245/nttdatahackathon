import { useEffect, useState } from "react";
import type { JSX } from "react";
import { USER_KEY, apiJson, getUserId } from "../api/client";
import type { Usuario } from "../api/client";

const USUARIO_POR_DEFECTO = "u1";

/** Selector de usuario demo de la cabecera (HU-007). */
export function UserSelector(): JSX.Element {
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null);
  const [error, setError] = useState(false);
  const [valor, setValor] = useState<string>(() => getUserId());

  useEffect(() => {
    let cancelado = false;
    apiJson<Usuario[]>("/api/usuarios")
      .then((lista) => {
        if (cancelado) return;
        const guardado = getUserId();
        if (!lista.some((u) => u.id === guardado)) {
          window.localStorage.setItem(USER_KEY, USUARIO_POR_DEFECTO);
          setValor(USUARIO_POR_DEFECTO);
        }
        setUsuarios(lista);
      })
      .catch(() => {
        if (!cancelado) setError(true);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  function cambiar(id: string): void {
    window.localStorage.setItem(USER_KEY, id);
    setValor(id);
  }

  return (
    <div>
      <label htmlFor="usuario-selector">Usuario</label>
      {error ? (
        <span>Usuarios no disponibles</span>
      ) : (
        <select
          id="usuario-selector"
          value={valor}
          onChange={(e) => cambiar(e.target.value)}
        >
          {(usuarios ?? []).map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
