export type Clock = { now(): Date };

export const systemClock: Clock = {
  now: () => new Date(),
};

export function createFakeClock(start: Date): Clock & {
  advance(ms: number): void;
  set(d: Date): void;
} {
  let current = new Date(start.getTime());
  return {
    now: () => new Date(current.getTime()),
    advance(ms: number) {
      current = new Date(current.getTime() + ms);
    },
    set(d: Date) {
      current = new Date(d.getTime());
    },
  };
}

const madridFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function diaMadrid(now: Date): string {
  const partes = madridFormatter.formatToParts(now);
  const valor = (tipo: "year" | "month" | "day"): string =>
    partes.find((p) => p.type === tipo)?.value ?? "";
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}
