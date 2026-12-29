import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { esPermitido } from "@/lib/permitidos";

/**
 * Exige sesión de un correo autorizado. Se llama en cada página y en cada
 * server action: el proxy no es la única barrera.
 */
export async function requireUser() {
  const sesion = await auth();
  const correo = sesion?.user?.email;
  if (!esPermitido(correo)) redirect("/login");
  return { correo: correo as string, nombre: sesion?.user?.name ?? null };
}
