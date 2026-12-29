import Link from "next/link";
import { BotonEliminar } from "@/components/BotonEliminar";
import { type Campo, Formulario } from "@/components/Formulario";
import { listarTipos } from "@/lib/consultas";
import { requireUser } from "@/lib/session";
import { eliminarTipo, guardarTipo } from "./actions";

const CAMPOS: Campo[] = [
  { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
  { nombre: "descripcion", etiqueta: "Descripción", tipo: "area" },
];

export default async function Tipos({ searchParams }: { searchParams: Promise<{ editar?: string | string[] }> }) {
  await requireUser();
  const { editar } = await searchParams;
  const lista = await listarTipos();
  const enEdicion = typeof editar === "string" ? lista.find((x) => String(x.id) === editar) : undefined;

  return (
    <>
      <h1 className="titulo-pagina">Tipos de permiso</h1>

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-4">{enEdicion ? "Editar tipo de permiso" : "Nuevo tipo de permiso"}</h2>
        <Formulario
          key={enEdicion?.id ?? "nuevo"}
          accion={guardarTipo}
          campos={CAMPOS}
          ocultos={enEdicion ? { id: String(enEdicion.id) } : undefined}
          inicial={enEdicion ? { nombre: enEdicion.nombre, descripcion: enEdicion.descripcion ?? "" } : undefined}
          textoBoton={enEdicion ? "Guardar cambios" : "Agregar"}
          cancelarHref={enEdicion ? "/tipos" : undefined}
        />
      </section>

      <section className="tarjeta overflow-x-auto p-0 sm:p-0">
        {lista.length === 0 ? (
          <p className="vacio">Aún no hay tipos de permiso. Agrega el primero con el formulario de arriba.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Descripción</th>
                <th scope="col">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.nombre}</td>
                  <td>{x.descripcion ?? "—"}</td>
                  <td className="text-right whitespace-nowrap">
                    <Link href={`/tipos?editar=${x.id}`} className="enlace mr-4 inline-flex min-h-10 items-center">
                      Editar
                    </Link>
                    <BotonEliminar accion={eliminarTipo} id={x.id} confirmacion={`¿Eliminar el tipo "${x.nombre}"?`} />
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
