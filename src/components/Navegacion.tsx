"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/", texto: "Permisos", prefijos: ["/permisos"] },
  { href: "/clientes", texto: "Clientes", prefijos: ["/clientes"] },
  { href: "/instituciones", texto: "Instituciones", prefijos: ["/instituciones"] },
  { href: "/tipos", texto: "Tipos de permiso", prefijos: ["/tipos"] },
];

export function Navegacion() {
  const ruta = usePathname();
  return (
    <nav aria-label="Secciones" className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
      {ENLACES.map((e) => {
        const activo = ruta === e.href || e.prefijos.some((p) => ruta === p || ruta.startsWith(`${p}/`));
        return (
          <Link
            key={e.href}
            href={e.href}
            aria-current={activo ? "page" : undefined}
            className={
              activo
                ? "inline-flex min-h-10 items-center rounded-lg bg-blue-700 px-3.5 font-semibold whitespace-nowrap text-white"
                : "inline-flex min-h-10 items-center rounded-lg px-3.5 font-medium whitespace-nowrap text-slate-700 hover:bg-slate-100"
            }
          >
            {e.texto}
          </Link>
        );
      })}
    </nav>
  );
}
