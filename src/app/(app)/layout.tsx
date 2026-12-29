import Link from "next/link";
import { signOut } from "@/auth";
import { requireUser } from "@/lib/session";

const ENLACES = [
  { href: "/", texto: "Permisos" },
  { href: "/clientes", texto: "Clientes" },
  { href: "/instituciones", texto: "Instituciones" },
  { href: "/tipos", texto: "Tipos de permiso" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireUser();
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="text-lg font-semibold">Gestor de permisos</span>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            {ENLACES.map((e) => (
              <Link key={e.href} href={e.href} className="enlace">
                {e.texto}
              </Link>
            ))}
          </nav>
          <form
            className="ml-auto flex items-center gap-3"
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <span className="hidden text-sm text-slate-500 sm:inline">{usuario.correo}</span>
            <button type="submit" className="boton-secundario px-3 py-1.5 text-sm">
              Salir
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">{children}</main>
    </>
  );
}
