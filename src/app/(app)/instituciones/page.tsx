import Link from "next/link";
import { BotonEliminar } from "@/components/BotonEliminar";
import { type Campo, Formulario } from "@/components/Formulario";
import { NOMBRE_NIVEL } from "@/lib/campos";
import { listarInstituciones } from "@/lib/consultas";
import { requireUser } from "@/lib/session";
import { eliminarInstitucion, guardarInstitucion } from "./actions";

const CAMPOS: Campo[] = [
  { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", requerido: true },
  {
    nombre: "nivel",
    etiqueta: "Nivel",
    tipo: "select",
    requerido: true,
    opciones: Object.entries(NOMBRE_NIVEL).map(([valor, etiqueta]) => ({ valor, etiqueta })),
  },
  { nombre: "notas", etiqueta: "Notas", tipo: "area" },
];

export default async function Instituciones({ searchParams }: { searchParams: Promise<{ editar?: string | string[] }> }) {
  await requireUser();
  const { editar } = await searchParams;
  const lista = await listarInstituciones();
  const enEdicion = typeof editar === "string" ? lista.find((x) => String(x.id) === editar) : undefined;

  return (
    <>
      <h1 className="titulo-pagina">Instituciones</h1>

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-4">{enEdicion ? "Editar institución" : "Nueva institución"}</h2>
        <Formulario
          key={enEdicion?.id ?? "nuevo"}
          accion={guardarInstitucion}
          campos={CAMPOS}
          ocultos={enEdicion ? { id: String(enEdicion.id) } : undefined}
          inicial={enEdicion ? { nombre: enEdicion.nombre, nivel: enEdicion.nivel, notas: enEdicion.notas ?? "" } : undefined}
          textoBoton={enEdicion ? "Guardar cambios" : "Agregar"}
          cancelarHref={enEdicion ? "/instituciones" : undefined}
        />
      </section>

      <section className="tarjeta overflow-x-auto p-0 sm:p-0">
        {lista.length === 0 ? (
          <p className="vacio">Aún no hay instituciones. Agrega el primero con el formulario de arriba.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Nivel</th>
                <th scope="col">Notas</th>
                <th scope="col">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.nombre}</td>
                  <td>{NOMBRE_NIVEL[x.nivel] ?? x.nivel}</td>
                  <td>{x.notas ?? "—"}</td>
                  <td className="text-right whitespace-nowrap">
                    <Link href={`/instituciones?editar=${x.id}`} className="enlace mr-4 inline-flex min-h-10 items-center">
                      Editar
                    </Link>
                    <BotonEliminar accion={eliminarInstitucion} id={x.id} confirmacion={`¿Eliminar la institución "${x.nombre}"?`} />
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
