import { timingSafeEqual } from "node:crypto";
import { inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { permisos } from "@/db/schema";
import { clasificarAvisos, construirCorreo } from "@/lib/avisos";
import { enviarCorreo } from "@/lib/brevo";
import { listarPermisos } from "@/lib/consultas";
import { hoy } from "@/lib/fechas";
import { correosPermitidos } from "@/lib/permitidos";

function autorizado(request: Request): boolean {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) return false;
  const recibido = Buffer.from(request.headers.get("authorization") ?? "");
  const esperado = Buffer.from(`Bearer ${secreto}`);
  return recibido.length === esperado.length && timingSafeEqual(recibido, esperado);
}

export async function GET(request: Request) {
  if (!autorizado(request)) return Response.json({ error: "No autorizado" }, { status: 401 });

  // AVISO_EMAIL admite varios correos separados por coma; vacío: el primero de ALLOWED_EMAILS.
  const configurados = (process.env.AVISO_EMAIL ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  const para = configurados.length > 0 ? configurados : correosPermitidos().slice(0, 1);
  if (para.length === 0) return Response.json({ error: "Falta AVISO_EMAIL" }, { status: 500 });

  const hoyStr = hoy();
  const pendientes = clasificarAvisos(await listarPermisos(), hoyStr);
  const total = pendientes.anticipados.length + pendientes.vencimientos.length;
  if (total === 0) return Response.json({ fecha: hoyStr, enviados: 0 });

  try {
    await enviarCorreo({ para, ...construirCorreo(pendientes, hoyStr, process.env.APP_URL) });
  } catch (error) {
    console.error("Fallo al enviar avisos", error);
    return Response.json({ error: "No se pudo enviar el correo" }, { status: 500 });
  }

  // Solo se marcan como avisados después de que Brevo aceptó el correo.
  const db = getDb();
  const ahora = new Date();
  const idsAnticipados = pendientes.anticipados.map((p) => p.id);
  const idsVencimientos = pendientes.vencimientos.map((p) => p.id);
  if (idsAnticipados.length > 0) {
    await db.update(permisos).set({ avisoAnticipadoEnviadoAt: ahora }).where(inArray(permisos.id, idsAnticipados));
  }
  if (idsVencimientos.length > 0) {
    await db.update(permisos).set({ avisoVencimientoEnviadoAt: ahora }).where(inArray(permisos.id, idsVencimientos));
  }

  return Response.json({ fecha: hoyStr, enviados: total, anticipados: idsAnticipados, vencimientos: idsVencimientos });
}
