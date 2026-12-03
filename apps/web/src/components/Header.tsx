import type { JSX } from "react";
import { UserSelector } from "./UserSelector";

export function Header(): JSX.Element {
  return (
    <header>
      <h1>BiciCampus</h1>
      <UserSelector />
    </header>
  );
}
