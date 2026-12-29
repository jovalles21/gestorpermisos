const MS_DIA = 86_400_000;

function aUtc(fecha: string): number {
  const [a, m, d] = fecha.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
}

/** Fecha de hoy ("YYYY-MM-DD") en la zona horaria indicada. */
export function hoyEn(zona: string, ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zona,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

export function zonaHoraria(): string {
  return process.env.APP_TIMEZONE || "America/Caracas";
}

export function hoy(): string {
  return hoyEn(zonaHoraria());
}

/** Días desde `desde` hasta `hasta` (negativo si `hasta` ya pasó). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aUtc(hasta) - aUtc(desde)) / MS_DIA);
}

/** "2027-03-05" -> "05/03/2027" */
export function formatearFecha(fecha: string | null | undefined): string {
  if (!fecha) return "—";
  const [a, m, d] = fecha.split("-");
  return `${d}/${m}/${a}`;
}

export type Estado = "vencido" | "por_vencer" | "vigente";

export function estadoPermiso(fechaVencimiento: string, diasAviso: number, hoyStr: string): Estado {
  const restantes = diasEntre(hoyStr, fechaVencimiento);
  if (restantes < 0) return "vencido";
  if (restantes <= diasAviso) return "por_vencer";
  return "vigente";
}

export function textoRestante(fechaVencimiento: string, hoyStr: string): string {
  const restantes = diasEntre(hoyStr, fechaVencimiento);
  if (restantes === 0) return "Vence hoy";
  if (restantes === 1) return "Vence mañana";
  if (restantes > 1) return `Faltan ${restantes} días`;
  if (restantes === -1) return "Venció ayer";
  return `Venció hace ${-restantes} días`;
}
