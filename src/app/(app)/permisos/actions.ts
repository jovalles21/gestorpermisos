"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { codigoPg, getDb } from "@/db";
import { permisos, renovaciones } from "@/db/schema";
import { requireUser } from "@/lib/session";
import {
  type EstadoForm,
  esquemaId,
  esquemaPermiso,
  esquemaRenovacion,
  primerError,
  valoresDe,
} from "@/lib/validaciones";

const SIN_AVISOS = { avisoAnticipadoEnviadoAt: null, avisoVencimientoEnviadoAt: null };

export async function guardarPermiso(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const valores = valoresDe(formData);
  const datos = esquemaPermiso.safeParse(valores);
  if (!datos.success) return { error: primerError(datos.error), valores };

  const db = getDb();
  let destino = "/";
  try {
    if (valores.id) {
      const id = esquemaId.safeParse(valores);
      if (!id.success) return { error: primerError(id.error), valores };
      const [actual] = await db.select().from(permisos).where(eq(permisos.id, id.data.id));
      if (!actual) return { error: "El permiso ya no existe", valores };
      // Si cambia cuándo vence o cuándo avisar, los avisos ya enviados dejan de valer.
      const cambioFechas =
        actual.fechaVencimiento !== datos.data.fechaVencimiento || actual.diasAviso !== datos.data.diasAviso;
      await db
        .update(permisos)
        .set({ ...datos.data, updatedAt: new Date(), ...(cambioFechas ? SIN_AVISOS : {}) })
        .where(eq(permisos.id, id.data.id));
      destino = `/permisos/${id.data.id}`;
    } else {
      await db.insert(permisos).values(datos.data);
    }
  } catch (error) {
    if (codigoPg(error) === "23503") {
      return { error: "El cliente, la institución o el tipo seleccionado ya no existe", valores };
    }
    throw error;
  }

  revalidatePath("/", "layout");
  redirect(destino);
}

export async function renovarPermiso(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const valores = valoresDe(formData);
  const datos = esquemaRenovacion.safeParse(valores);
  if (!datos.success) return { error: primerError(datos.error), valores };

  const db = getDb();
  const { id, ...nuevo } = datos.data;
  const [actual] = await db.select().from(permisos).where(eq(permisos.id, id));
  if (!actual) return { error: "El permiso ya no existe", valores };
  if (nuevo.fechaVencimiento <= actual.fechaVencimiento) {
    return { error: "El nuevo vencimiento debe ser posterior al actual", valores };
  }

  // Historial + actualización en una sola transacción.
  await db.batch([
    db.insert(renovaciones).values({
      permisoId: id,
      numeroAnterior: actual.numero,
      fechaEmisionAnterior: actual.fechaEmision,
      fechaVencimientoAnterior: actual.fechaVencimiento,
    }),
    db
      .update(permisos)
      .set({
        numero: nuevo.numero ?? actual.numero,
        fechaEmision: nuevo.fechaEmision,
        fechaVencimiento: nuevo.fechaVencimiento,
        updatedAt: new Date(),
        ...SIN_AVISOS,
      })
      .where(eq(permisos.id, id)),
  ]);

  revalidatePath("/", "layout");
  redirect(`/permisos/${id}`);
}

export async function eliminarPermiso(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const id = esquemaId.safeParse(valoresDe(formData));
  if (!id.success) return { error: primerError(id.error) };
  await getDb().delete(permisos).where(eq(permisos.id, id.data.id));
  revalidatePath("/", "layout");
  redirect("/");
}
