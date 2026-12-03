import type { JSX } from "react";
import { UserSelector } from "./UserSelector";
import { PrestamoEnCurso } from "./PrestamoEnCurso";

export function Header(): JSX.Element {
  return (
    <header>
      <h1>BiciCampus</h1>
      <UserSelector />
      <PrestamoEnCurso />
    </header>
  );
}
