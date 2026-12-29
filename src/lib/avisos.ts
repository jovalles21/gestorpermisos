import { diasEntre, formatearFecha, textoRestante } from "./fechas";

export type PermisoAviso = {
  id: number;
  cliente: string;
  institucion: string;
  tipo: string;
  numero: string | null;
  fechaVencimiento: string;
  diasAviso: number;
  avisoAnticipadoEnviadoAt: Date | null;
  avisoVencimientoEnviadoAt: Date | null;
};

export type Clasificacion<T extends PermisoAviso = PermisoAviso> = {
  /** Entraron en su ventana de anticipación y aún no se avisó. */
  anticipados: T[];
  /** Vencen hoy (o ya vencieron) y aún no se envió el aviso de vencimiento. */
  vencimientos: T[];
};

/**
 * Decide qué avisos tocan hoy. Las comparaciones usan rangos (no igualdad
 * exacta) para que, si el cron falla un día, el aviso salga al siguiente.
 */
export function clasificarAvisos<T extends PermisoAviso>(permisos: T[], hoy: string): Clasificacion<T> {
  const anticipados: T[] = [];
  const vencimientos: T[] = [];
  for (const p of permisos) {
    const restantes = diasEntre(hoy, p.fechaVencimiento);
    if (restantes <= 0) {
      if (!p.avisoVencimientoEnviadoAt) vencimientos.push(p);
    } else if (restantes <= p.diasAviso && !p.avisoAnticipadoEnviadoAt) {
      anticipados.push(p);
    }
  }
  const porFecha = (a: T, b: T) => a.fechaVencimiento.localeCompare(b.fechaVencimiento);
  return { anticipados: anticipados.sort(porFecha), vencimientos: vencimientos.sort(porFecha) };
}

function escapar(texto: string): string {
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function describir(p: PermisoAviso): string {
  const numero = p.numero ? ` (N° ${p.numero})` : "";
  return `${p.cliente}: ${p.tipo} — ${p.institucion}${numero}`;
}

export function construirCorreo(c: Clasificacion, hoy: string, appUrl: string | undefined) {
  const total = c.anticipados.length + c.vencimientos.length;
  const subject =
    c.vencimientos.length > 0
      ? `Permisos: ${c.vencimientos.length} vencido(s) o que vencen hoy`
      : `Permisos: ${total} por vencer`;

  const secciones: { titulo: string; items: PermisoAviso[] }[] = [
    { titulo: "Vencen hoy o ya vencieron", items: c.vencimientos },
    { titulo: "Por vencer", items: c.anticipados },
  ].filter((s) => s.items.length > 0);

  const linea = (p: PermisoAviso) =>
    `${describir(p)}: vence el ${formatearFecha(p.fechaVencimiento)} (${textoRestante(p.fechaVencimiento, hoy).toLowerCase()})`;

  const text =
    secciones.map((s) => `${s.titulo}\n${s.items.map((p) => `- ${linea(p)}`).join("\n")}`).join("\n\n") +
    (appUrl ? `\n\nVer en la aplicación: ${appUrl}` : "");

  const html =
    `<div style="font-family:Arial,sans-serif;font-size:16px;color:#1f2937">` +
    secciones
      .map(
        (s) =>
          `<h2 style="font-size:18px">${escapar(s.titulo)}</h2><ul>` +
          s.items.map((p) => `<li>${escapar(linea(p))}</li>`).join("") +
          "</ul>",
      )
      .join("") +
    (appUrl ? `<p><a href="${escapar(appUrl)}">Abrir el gestor de permisos</a></p>` : "") +
    "</div>";

  return { subject, text, html };
}
