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
      <h1 className="text-2xl font-semibold">Instituciones</h1>

      <section className="tarjeta">
        <h2 className="mb-4 text-lg font-semibold">{enEdicion ? "Editar institución" : "Nueva institución"}</h2>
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

      <section className="tarjeta overflow-x-auto p-0">
        {lista.length === 0 ? (
          <p className="p-5 text-slate-600">Aún no hay instituciones.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Nivel</th>
                <th>Notas</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.nombre}</td>
                  <td>{NOMBRE_NIVEL[x.nivel] ?? x.nivel}</td>
                  <td>{x.notas ?? "—"}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link href={`/instituciones?editar=${x.id}`} className="enlace mr-3">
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
