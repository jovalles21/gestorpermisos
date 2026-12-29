"use server";

import { count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { codigoPg, getDb } from "@/db";
import { clientes, permisos } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { type EstadoForm, esquemaId, esquemaCliente, primerError, valoresDe } from "@/lib/validaciones";

export async function guardarCliente(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const valores = valoresDe(formData);
  const datos = esquemaCliente.safeParse(valores);
  if (!datos.success) return { error: primerError(datos.error), valores };

  const db = getDb();
  try {
    if (valores.id) {
      const id = esquemaId.safeParse(valores);
      if (!id.success) return { error: primerError(id.error), valores };
      await db.update(clientes).set(datos.data).where(eq(clientes.id, id.data.id));
    } else {
      await db.insert(clientes).values(datos.data);
    }
  } catch (error) {
    if (codigoPg(error) === "23505") return { error: "Ya existe ese cliente", valores };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/clientes");
}

export async function eliminarCliente(_previo: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();
  const id = esquemaId.safeParse(valoresDe(formData));
  if (!id.success) return { error: primerError(id.error) };

  const db = getDb();
  const [{ usos }] = await db.select({ usos: count() }).from(permisos).where(eq(permisos.clienteId, id.data.id));
  if (usos > 0) return { error: `No se puede eliminar: ${usos} permiso(s) usan este cliente.` };

  try {
    await db.delete(clientes).where(eq(clientes.id, id.data.id));
  } catch (error) {
    if (codigoPg(error) === "23503") return { error: "No se puede eliminar: hay permisos que usan este cliente." };
    throw error;
  }

  revalidatePath("/", "layout");
  redirect("/clientes");
}
