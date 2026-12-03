import type { JSX } from "react";
import { Link } from "react-router-dom";
import { CabeceraApp } from "../ui/CabeceraApp";
import { UserSelector } from "./UserSelector";
import { PrestamoEnCurso } from "./PrestamoEnCurso";

export function Header(): JSX.Element {
  return (
    <CabeceraApp
      titulo="BiciCampus"
      navegacion={
        <>
          <Link to="/cuenta">Mi cuenta</Link>
          <Link to="/panel">Panel</Link>
        </>
      }
    >
      <UserSelector />
      <PrestamoEnCurso />
    </CabeceraApp>
  );
}
