import type { JSX } from "react";
import { Link } from "react-router-dom";
import { UserSelector } from "./UserSelector";
import { PrestamoEnCurso } from "./PrestamoEnCurso";

export function Header(): JSX.Element {
  return (
    <header>
      <h1>BiciCampus</h1>
      <nav>
        <Link to="/cuenta">Mi cuenta</Link>
        <Link to="/panel">Panel</Link>
      </nav>
      <UserSelector />
      <PrestamoEnCurso />
    </header>
  );
}
