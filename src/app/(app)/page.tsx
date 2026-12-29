import Link from "next/link";
import { ESTADOS, ESTILO_ESTADO, EtiquetaEstado } from "@/components/EtiquetaEstado";
import { idDe } from "@/lib/campos";
import { listarClientes, listarInstituciones, listarPermisos, listarTipos } from "@/lib/consultas";
import { estadoPermiso, formatearFecha, hoy, textoRestante } from "@/lib/fechas";
import { requireUser } from "@/lib/session";

type Busqueda = Promise<Record<string, string | string[] | undefined>>;

export default async function Tablero({ searchParams }: { searchParams: Busqueda }) {
  await requireUser();
  const sp = await searchParams;
  const filtros = { clienteId: idDe(sp.cliente), institucionId: idDe(sp.institucion), tipoPermisoId: idDe(sp.tipo) };
  const estadoFiltro = ESTADOS.find((e) => e === sp.estado);
  const [permisos, clientes, instituciones, tipos] = await Promise.all([
    listarPermisos(filtros),
    listarClientes(),
    listarInstituciones(),
    listarTipos(),
  ]);
  const hoyStr = hoy();
  const todas = permisos.map((p) => ({ ...p, estado: estadoPermiso(p.fechaVencimiento, p.diasAviso, hoyStr) }));
  const filas = estadoFiltro ? todas.filter((f) => f.estado === estadoFiltro) : todas;
  const hayFiltro = Object.values(filtros).some(Boolean) || Boolean(estadoFiltro);

  // Conserva los filtros de catálogo al alternar el filtro por estado.
  const urlEstado = (estado?: string) => {
    const q = new URLSearchParams();
    if (filtros.clienteId) q.set("cliente", String(filtros.clienteId));
    if (filtros.institucionId) q.set("institucion", String(filtros.institucionId));
    if (filtros.tipoPermisoId) q.set("tipo", String(filtros.tipoPermisoId));
    if (estado) q.set("estado", estado);
    const texto = q.toString();
    return texto ? `/?${texto}` : "/";
  };

  const selectores = [
    { nombre: "cliente", etiqueta: "Cliente", opciones: clientes, actual: filtros.clienteId },
    { nombre: "institucion", etiqueta: "Institución", opciones: instituciones, actual: filtros.institucionId },
    { nombre: "tipo", etiqueta: "Tipo de permiso", opciones: tipos, actual: filtros.tipoPermisoId },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="titulo-pagina">Permisos</h1>
          <p className="secundario mt-1">Hoy es {formatearFecha(hoyStr)}. Ordenados por fecha de vencimiento.</p>
        </div>
        <Link href="/permisos/nuevo" className="boton">
          <span aria-hidden>+</span> Nuevo permiso
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {ESTADOS.map((e) => {
          const estilo = ESTILO_ESTADO[e];
          const activo = estadoFiltro === e;
          return (
            <Link
              key={e}
              href={urlEstado(activo ? undefined : e)}
              aria-current={activo ? "true" : undefined}
              className={`tarjeta flex items-center justify-between gap-3 border-l-4 py-4 transition hover:shadow-md sm:block ${estilo.borde} ${
                activo ? "ring-2 ring-blue-700" : ""
              }`}
            >
              <p className="text-sm font-semibold text-slate-700">{estilo.plural}</p>
              <p className={`text-3xl font-semibold tabular-nums sm:mt-1 sm:text-4xl ${estilo.numero}`}>
                {todas.filter((f) => f.estado === e).length}
              </p>
              <p className="secundario hidden sm:block">{activo ? "Mostrando solo estos" : "Ver solo estos"}</p>
            </Link>
          );
        })}
      </div>

      <form method="get" className="tarjeta grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {estadoFiltro ? <input type="hidden" name="estado" value={estadoFiltro} /> : null}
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
              Quitar filtros
            </Link>
          ) : null}
        </div>
      </form>

      <section className="tarjeta overflow-hidden p-0 sm:p-0" aria-label="Lista de permisos">
        {filas.length === 0 ? (
          <div className="vacio">
            <p className="text-lg font-semibold text-slate-800">
              {hayFiltro ? "Ningún permiso coincide con los filtros" : "Aún no hay permisos registrados"}
            </p>
            <p className="mt-1">
              {hayFiltro ? "Prueba quitando algún filtro." : "Registra el primero para empezar a recibir avisos."}
            </p>
            <div className="mt-4">
              {hayFiltro ? (
                <Link href="/" className="boton-secundario">
                  Quitar filtros
                </Link>
              ) : (
                <Link href="/permisos/nuevo" className="boton">
                  Nuevo permiso
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Móvil: tarjetas apiladas */}
            <ul className="divide-y divide-slate-200 md:hidden">
              {filas.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/permisos/${p.id}`}
                    className={`block border-l-4 px-4 py-4 hover:bg-slate-50 ${ESTILO_ESTADO[p.estado].borde}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-slate-900">{p.tipo}</p>
                      <EtiquetaEstado estado={p.estado} />
                    </div>
                    <p className="mt-1 text-slate-800">{p.cliente}</p>
                    <p className="secundario">
                      {p.institucion}
                      {p.numero ? ` · N° ${p.numero}` : ""}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      Vence el {formatearFecha(p.fechaVencimiento)} · {textoRestante(p.fechaVencimiento, hoyStr)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Escritorio: tabla */}
            <table className="tabla hidden md:table">
              <thead>
                <tr>
                  <th scope="col">Permiso</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Institución</th>
                  <th scope="col">Vence</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((p) => (
                  <tr key={p.id}>
                    <td className={`border-l-4 ${ESTILO_ESTADO[p.estado].borde}`}>
                      <Link href={`/permisos/${p.id}`} className="enlace">
                        {p.tipo}
                      </Link>
                      {p.numero ? <div className="secundario">N° {p.numero}</div> : null}
                    </td>
                    <td>{p.cliente}</td>
                    <td>{p.institucion}</td>
                    <td className="whitespace-nowrap">
                      <span className="font-medium tabular-nums">{formatearFecha(p.fechaVencimiento)}</span>
                      <div className="secundario">{textoRestante(p.fechaVencimiento, hoyStr)}</div>
                    </td>
                    <td>
                      <EtiquetaEstado estado={p.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </>
  );
}
