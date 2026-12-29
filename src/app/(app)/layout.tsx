import { signOut } from "@/auth";
import Link from "next/link";
import { Marca } from "@/components/Marca";
import { Navegacion } from "@/components/Navegacion";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireUser();
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-900">
            <Marca />
            Gestor de permisos
          </Link>
          <Navegacion />
          <form
            className="ml-auto flex items-center gap-3"
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <span className="secundario hidden lg:inline">{usuario.correo}</span>
            <button type="submit" className="boton-secundario min-h-10 px-3 py-1.5 text-sm">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        {children}
      </main>
    </>
  );
}
