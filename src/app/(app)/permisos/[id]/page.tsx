import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonEliminar } from "@/components/BotonEliminar";
import { Formulario } from "@/components/Formulario";
import { getDb } from "@/db";
import { permisos, renovaciones } from "@/db/schema";
import { camposPermiso, idDe } from "@/lib/campos";
import { listarClientes, listarInstituciones, listarTipos } from "@/lib/consultas";
import { formatearFecha, hoy, textoRestante } from "@/lib/fechas";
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

  return (
    <>
      <div>
        <Link href="/" className="enlace text-sm">
          ← Volver a permisos
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Permiso</h1>
        <p className="text-slate-600">
          Vence el {formatearFecha(permiso.fechaVencimiento)} · {textoRestante(permiso.fechaVencimiento, hoy())}
        </p>
      </div>

      <section className="tarjeta">
        <h2 className="mb-4 text-lg font-semibold">Datos</h2>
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
        <h2 className="text-lg font-semibold">Renovar</h2>
        <p className="mb-4 text-sm text-slate-600">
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
        <h2 className="mb-3 text-lg font-semibold">Historial de renovaciones</h2>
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

      <section className="tarjeta">
        <h2 className="mb-3 text-lg font-semibold">Eliminar</h2>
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
