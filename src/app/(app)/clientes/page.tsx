import Link from "next/link";
import { BotonEliminar } from "@/components/BotonEliminar";
import { type Campo, Formulario } from "@/components/Formulario";
import { listarClientes } from "@/lib/consultas";
import { requireUser } from "@/lib/session";
import { eliminarCliente, guardarCliente } from "./actions";

const CAMPOS: Campo[] = [
  { nombre: "nombre", etiqueta: "Nombre o razón social", tipo: "texto", requerido: true },
  { nombre: "identificacion", etiqueta: "Identificación (RIF, cédula…)", tipo: "texto" },
  { nombre: "telefono", etiqueta: "Teléfono", tipo: "texto" },
  { nombre: "correo", etiqueta: "Correo", tipo: "correo" },
  { nombre: "notas", etiqueta: "Notas", tipo: "area" },
];

export default async function Clientes({ searchParams }: { searchParams: Promise<{ editar?: string | string[] }> }) {
  await requireUser();
  const { editar } = await searchParams;
  const lista = await listarClientes();
  const enEdicion = typeof editar === "string" ? lista.find((x) => String(x.id) === editar) : undefined;

  return (
    <>
      <h1 className="text-2xl font-semibold">Clientes</h1>

      <section className="tarjeta">
        <h2 className="mb-4 text-lg font-semibold">{enEdicion ? "Editar cliente" : "Nuevo cliente"}</h2>
        <Formulario
          key={enEdicion?.id ?? "nuevo"}
          accion={guardarCliente}
          campos={CAMPOS}
          ocultos={enEdicion ? { id: String(enEdicion.id) } : undefined}
          inicial={enEdicion ? {
                  nombre: enEdicion.nombre,
                  identificacion: enEdicion.identificacion ?? "",
                  telefono: enEdicion.telefono ?? "",
                  correo: enEdicion.correo ?? "",
                  notas: enEdicion.notas ?? "",
                } : undefined}
          textoBoton={enEdicion ? "Guardar cambios" : "Agregar"}
          cancelarHref={enEdicion ? "/clientes" : undefined}
        />
      </section>

      <section className="tarjeta overflow-x-auto p-0">
        {lista.length === 0 ? (
          <p className="p-5 text-slate-600">Aún no hay clientes.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Identificación</th>
                <th>Contacto</th>
                <th>Permisos</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.nombre}</td>
                  <td>{x.identificacion ?? "—"}</td>
                  <td>{[x.telefono, x.correo].filter(Boolean).join(" · ") || "—"}</td>
                  <td><Link href={`/?cliente=${x.id}`} className="enlace">Ver permisos</Link></td>
                  <td className="whitespace-nowrap text-right">
                    <Link href={`/clientes?editar=${x.id}`} className="enlace mr-3">
                      Editar
                    </Link>
                    <BotonEliminar accion={eliminarCliente} id={x.id} confirmacion={`¿Eliminar el cliente "${x.nombre}"?`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
