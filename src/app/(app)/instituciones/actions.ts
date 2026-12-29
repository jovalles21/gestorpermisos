"use server";

import { count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { codigoPg, getDb } from "@/db";
import { instituciones, permisos } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { type EstadoForm, esquemaId, esquemaInstitucion, primerError, valoresDe } from "@/lib/validaciones";

export async function guardarInstitucion(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const valores = valoresDe(formData);
  const datos = esquemaInstitucion.safeParse(valores);
  if (!datos.success) return { error: primerError(datos.error), valores };

  const db = getDb();
  try {
    if (valores.id) {
      const id = esquemaId.safeParse(valores);
      if (!id.success) return { error: primerError(id.error), valores };
      await db.update(instituciones).set(datos.data).where(eq(instituciones.id, id.data.id));
    } else {
      await db.insert(instituciones).values(datos.data);
    }
  } catch (error) {
    if (codigoPg(error) === "23505") return { error: "Ya existe una institución con ese nombre", valores };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/instituciones");
}

export async function eliminarInstitucion(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const id = esquemaId.safeParse(valoresDe(formData));
  if (!id.success) return { error: primerError(id.error) };

  const db = getDb();
  const [{ usos }] = await db.select({ usos: count() }).from(permisos).where(eq(permisos.institucionId, id.data.id));
  if (usos > 0) return { error: `No se puede eliminar: ${usos} permiso(s) usan esta institución.` };

  try {
    await db.delete(instituciones).where(eq(instituciones.id, id.data.id));
  } catch (error) {
    if (codigoPg(error) === "23503") return { error: "No se puede eliminar: hay permisos que usan esta institución." };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/instituciones");
}
