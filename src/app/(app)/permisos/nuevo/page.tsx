import Link from "next/link";
import { Formulario } from "@/components/Formulario";
import { camposPermiso } from "@/lib/campos";
import { listarClientes, listarInstituciones, listarTipos } from "@/lib/consultas";
import { requireUser } from "@/lib/session";
import { guardarPermiso } from "../actions";

export default async function NuevoPermiso() {
  await requireUser();
  const [clientes, instituciones, tipos] = await Promise.all([listarClientes(), listarInstituciones(), listarTipos()]);
  const faltantes = [
    clientes.length === 0 ? { href: "/clientes", texto: "un cliente" } : null,
    instituciones.length === 0 ? { href: "/instituciones", texto: "una institución" } : null,
    tipos.length === 0 ? { href: "/tipos", texto: "un tipo de permiso" } : null,
  ].filter((f) => f !== null);

  return (
    <>
      <div>
        <Link href="/" className="enlace text-sm">
          ← Volver a permisos
        </Link>
        <h1 className="titulo-pagina mt-1">Nuevo permiso</h1>
      </div>
      <section className="tarjeta">
        {faltantes.length > 0 ? (
          <div className="space-y-2">
            <p>Antes de registrar un permiso necesitas crear:</p>
            <ul className="list-disc pl-6">
              {faltantes.map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="enlace">
                    {f.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Formulario
            accion={guardarPermiso}
            campos={camposPermiso(clientes, instituciones, tipos)}
            inicial={{ diasAviso: "30" }}
            textoBoton="Guardar permiso"
            cancelarHref="/"
          />
        )}
      </section>
    </>
  );
}
