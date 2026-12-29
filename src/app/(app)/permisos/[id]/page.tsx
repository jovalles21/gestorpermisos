import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonEliminar } from "@/components/BotonEliminar";
import { EtiquetaEstado } from "@/components/EtiquetaEstado";
import { Formulario } from "@/components/Formulario";
import { getDb } from "@/db";
import { permisos, renovaciones } from "@/db/schema";
import { camposPermiso, idDe } from "@/lib/campos";
import { listarClientes, listarInstituciones, listarTipos } from "@/lib/consultas";
import { estadoPermiso, formatearFecha, hoy, textoRestante } from "@/lib/fechas";
import { requireUser } from "@/lib/session";
import { eliminarPermiso, guardarPermiso, renovarPermiso } from "../actions";

export default async function DetallePermiso({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const id = idDe((await params).id);
  if (!id) notFound();

  const db = getDb();
  const [[permiso], historial, clientes, instituciones, tipos] = await Promise.all([
    db.select().from(permisos).where(eq(permisos.id, id)),
    db.select().from(renovaciones).where(eq(renovaciones.permisoId, id)).orderBy(desc(renovaciones.renovadoAt)),
    listarClientes(),
    listarInstituciones(),
    listarTipos(),
  ]);
  if (!permiso) notFound();

  const hoyStr = hoy();
  const nombre = (lista: { id: number; nombre: string }[], buscado: number) =>
    lista.find((x) => x.id === buscado)?.nombre ?? "—";

  return (
    <>
      <div>
        <Link href="/" className="enlace text-sm">
          ← Volver a permisos
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="titulo-pagina">{nombre(tipos, permiso.tipoPermisoId)}</h1>
          <EtiquetaEstado estado={estadoPermiso(permiso.fechaVencimiento, permiso.diasAviso, hoyStr)} />
        </div>
        <p className="mt-1 text-slate-700">
          {nombre(clientes, permiso.clienteId)} · {nombre(instituciones, permiso.institucionId)}
          {permiso.numero ? ` · N° ${permiso.numero}` : ""}
        </p>
        <p className="mt-1 font-medium text-slate-900">
          Vence el {formatearFecha(permiso.fechaVencimiento)} · {textoRestante(permiso.fechaVencimiento, hoyStr)}
        </p>
      </div>

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-4">Datos del permiso</h2>
        <Formulario
          accion={guardarPermiso}
          campos={camposPermiso(clientes, instituciones, tipos)}
          ocultos={{ id: String(permiso.id) }}
          inicial={{
            clienteId: String(permiso.clienteId),
            institucionId: String(permiso.institucionId),
            tipoPermisoId: String(permiso.tipoPermisoId),
            numero: permiso.numero ?? "",
            fechaEmision: permiso.fechaEmision ?? "",
            fechaVencimiento: permiso.fechaVencimiento,
            diasAviso: String(permiso.diasAviso),
            notas: permiso.notas ?? "",
          }}
          textoBoton="Guardar cambios"
        />
      </section>

      <section className="tarjeta">
        <h2 className="titulo-seccion">Renovar</h2>
        <p className="secundario mb-4">
          Guarda las fechas actuales en el historial y programa de nuevo los avisos.
        </p>
        <Formulario
          accion={renovarPermiso}
          ocultos={{ id: String(permiso.id) }}
          campos={[
            { nombre: "fechaVencimiento", etiqueta: "Nuevo vencimiento", tipo: "fecha", requerido: true },
            { nombre: "fechaEmision", etiqueta: "Nueva fecha de emisión", tipo: "fecha" },
            { nombre: "numero", etiqueta: "Nuevo número o código", tipo: "texto", ayuda: "Vacío: conserva el actual." },
          ]}
          textoBoton="Renovar permiso"
        />
      </section>

      <section className="tarjeta overflow-x-auto">
        <h2 className="titulo-seccion mb-3">Historial de renovaciones</h2>
        {historial.length === 0 ? (
          <p className="text-slate-600">Este permiso no se ha renovado.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Renovado el</th>
                <th>Número anterior</th>
                <th>Emisión anterior</th>
                <th>Vencimiento anterior</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((r) => (
                <tr key={r.id}>
                  <td>{r.renovadoAt.toLocaleDateString("es", { timeZone: process.env.APP_TIMEZONE || "America/Caracas" })}</td>
                  <td>{r.numeroAnterior ?? "—"}</td>
                  <td>{formatearFecha(r.fechaEmisionAnterior)}</td>
                  <td>{formatearFecha(r.fechaVencimientoAnterior)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="tarjeta border-red-200">
        <h2 className="titulo-seccion">Eliminar permiso</h2>
        <p className="secundario mb-3">Borra el permiso y su historial. No se puede deshacer.</p>
        <BotonEliminar
          accion={eliminarPermiso}
          id={permiso.id}
          confirmacion="¿Eliminar este permiso y su historial? No se puede deshacer."
          texto="Eliminar permiso"
        />
      </section>
    </>
  );
}
