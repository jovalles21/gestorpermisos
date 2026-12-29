"use server";

import { count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { codigoPg, getDb } from "@/db";
import { tiposPermiso, permisos } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { type EstadoForm, esquemaId, esquemaTipo, primerError, valoresDe } from "@/lib/validaciones";

export async function guardarTipo(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const valores = valoresDe(formData);
  const datos = esquemaTipo.safeParse(valores);
  if (!datos.success) return { error: primerError(datos.error), valores };

  const db = getDb();
  try {
    if (valores.id) {
      const id = esquemaId.safeParse(valores);
      if (!id.success) return { error: primerError(id.error), valores };
      await db.update(tiposPermiso).set(datos.data).where(eq(tiposPermiso.id, id.data.id));
    } else {
      await db.insert(tiposPermiso).values(datos.data);
    }
  } catch (error) {
    if (codigoPg(error) === "23505") return { error: "Ya existe un tipo de permiso con ese nombre", valores };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/tipos");
}

export async function eliminarTipo(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const id = esquemaId.safeParse(valoresDe(formData));
  if (!id.success) return { error: primerError(id.error) };

  const db = getDb();
  const [{ usos }] = await db.select({ usos: count() }).from(permisos).where(eq(permisos.tipoPermisoId, id.data.id));
  if (usos > 0) return { error: `No se puede eliminar: ${usos} permiso(s) usan este tipo.` };

  try {
    await db.delete(tiposPermiso).where(eq(tiposPermiso.id, id.data.id));
  } catch (error) {
    if (codigoPg(error) === "23503") return { error: "No se puede eliminar: hay permisos que usan este tipo." };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/tipos");
}
