import Link from "next/link";
import { idDe } from "@/lib/campos";
import { listarClientes, listarInstituciones, listarPermisos, listarTipos } from "@/lib/consultas";
import { type Estado, estadoPermiso, formatearFecha, hoy, textoRestante } from "@/lib/fechas";
import { requireUser } from "@/lib/session";

const ESTILO: Record<Estado, { texto: string; clase: string }> = {
  vencido: { texto: "Vencido", clase: "bg-red-100 text-red-800" },
  por_vencer: { texto: "Por vencer", clase: "bg-amber-100 text-amber-900" },
  vigente: { texto: "Vigente", clase: "bg-emerald-100 text-emerald-800" },
};

type Busqueda = Promise<Record<string, string | string[] | undefined>>;

export default async function Tablero({ searchParams }: { searchParams: Busqueda }) {
  await requireUser();
  const sp = await searchParams;
  const filtros = { clienteId: idDe(sp.cliente), institucionId: idDe(sp.institucion), tipoPermisoId: idDe(sp.tipo) };
  const [permisos, clientes, instituciones, tipos] = await Promise.all([
    listarPermisos(filtros),
    listarClientes(),
    listarInstituciones(),
    listarTipos(),
  ]);
  const hoyStr = hoy();
  const filas = permisos.map((p) => ({ ...p, estado: estadoPermiso(p.fechaVencimiento, p.diasAviso, hoyStr) }));
  const cuenta = (e: Estado) => filas.filter((f) => f.estado === e).length;
  const hayFiltro = Object.values(filtros).some(Boolean);

  const selectores = [
    { nombre: "cliente", etiqueta: "Cliente", opciones: clientes, actual: filtros.clienteId },
    { nombre: "institucion", etiqueta: "Institución", opciones: instituciones, actual: filtros.institucionId },
    { nombre: "tipo", etiqueta: "Tipo", opciones: tipos, actual: filtros.tipoPermisoId },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Permisos</h1>
        <Link href="/permisos/nuevo" className="boton">
          Nuevo permiso
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(["vencido", "por_vencer", "vigente"] as const).map((e) => (
          <div key={e} className="tarjeta p-4">
            <p className="text-3xl font-semibold">{cuenta(e)}</p>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${ESTILO[e].clase}`}>
              {ESTILO[e].texto}
            </span>
          </div>
        ))}
      </div>

      <form method="get" className="tarjeta grid items-end gap-3 sm:grid-cols-4">
        {selectores.map((s) => (
          <div key={s.nombre}>
            <label htmlFor={`filtro-${s.nombre}`} className="etiqueta">
              {s.etiqueta}
            </label>
            <select id={`filtro-${s.nombre}`} name={s.nombre} defaultValue={s.actual ?? ""} className="campo">
              <option value="">Todos</option>
              {s.opciones.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre}
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="flex gap-2">
          <button type="submit" className="boton-secundario">
            Filtrar
          </button>
          {hayFiltro ? (
            <Link href="/" className="boton-secundario">
              Limpiar
            </Link>
          ) : null}
        </div>
      </form>

      <div className="tarjeta overflow-x-auto p-0">
        {filas.length === 0 ? (
          <p className="p-5 text-slate-600">
            {hayFiltro ? "Ningún permiso coincide con el filtro." : "Aún no hay permisos registrados."}
          </p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Permiso</th>
                <th>Institución</th>
                <th>Vence</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((p) => (
                <tr key={p.id}>
                  <td>{p.cliente}</td>
                  <td>
                    <Link href={`/permisos/${p.id}`} className="enlace">
                      {p.tipo}
                    </Link>
                    {p.numero ? <div className="text-slate-500">N° {p.numero}</div> : null}
                  </td>
                  <td>{p.institucion}</td>
                  <td className="whitespace-nowrap">
                    {formatearFecha(p.fechaVencimiento)}
                    <div className="text-slate-500">{textoRestante(p.fechaVencimiento, hoyStr)}</div>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTILO[p.estado].clase}`}>
                      {ESTILO[p.estado].texto}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
