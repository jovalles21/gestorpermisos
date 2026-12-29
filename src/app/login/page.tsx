import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { esPermitido } from "@/lib/permitidos";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const sesion = await auth();
  if (esPermitido(sesion?.user?.email)) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="tarjeta w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold">Gestor de permisos</h1>
        <p className="mt-2 text-slate-600">Entra con tu cuenta de Google autorizada.</p>
        {error ? (
          <p role="alert" className="alerta mt-4 text-left">
            {error === "AccessDenied"
              ? "Acceso no autorizado: esta cuenta de Google no tiene permiso para entrar."
              : "No se pudo iniciar sesión. Intenta de nuevo."}
          </p>
        ) : null}
        <form
          className="mt-6"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button type="submit" className="boton w-full">
            Entrar con Google
          </button>
        </form>
      </div>
    </main>
  );
}
