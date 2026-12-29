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
      <h1 className="titulo-pagina">Clientes</h1>

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-4">{enEdicion ? "Editar cliente" : "Nuevo cliente"}</h2>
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

      <section className="tarjeta overflow-x-auto p-0 sm:p-0">
        {lista.length === 0 ? (
          <p className="vacio">Aún no hay clientes. Agrega el primero con el formulario de arriba.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Identificación</th>
                <th scope="col">Contacto</th>
                <th scope="col">Permisos</th>
                <th scope="col">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.nombre}</td>
                  <td>{x.identificacion ?? "—"}</td>
                  <td>{[x.telefono, x.correo].filter(Boolean).join(" · ") || "—"}</td>
                  <td><Link href={`/?cliente=${x.id}`} className="enlace">Ver permisos</Link></td>
                  <td className="text-right whitespace-nowrap">
                    <Link href={`/clientes?editar=${x.id}`} className="enlace mr-4 inline-flex min-h-10 items-center">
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
