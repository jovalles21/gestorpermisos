import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { Marca } from "@/components/Marca";
import { esPermitido } from "@/lib/permitidos";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const sesion = await auth();
  if (esPermitido(sesion?.user?.email)) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="tarjeta w-full max-w-sm p-8 text-center sm:p-8">
        <Marca className="mx-auto size-14" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Gestor de permisos</h1>
        <p className="mt-2 text-slate-600">Control de permisos y avisos de vencimiento.</p>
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
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 rounded-full bg-white p-0.5">
              <path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8Z" />
              <path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .700-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200v2.800A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800l3.600-2.800Z" />
              <path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400Z" />
            </svg>
            Entrar con Google
          </button>
        </form>
        <p className="secundario mt-4">Solo las cuentas autorizadas pueden entrar.</p>
      </div>
    </main>
  );
}
