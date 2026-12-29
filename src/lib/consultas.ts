import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { clientes, instituciones, permisos, tiposPermiso } from "@/db/schema";

const columnas = {
  id: permisos.id,
  clienteId: permisos.clienteId,
  cliente: clientes.nombre,
  institucionId: permisos.institucionId,
  tipoPermisoId: permisos.tipoPermisoId,
  institucion: instituciones.nombre,
  tipo: tiposPermiso.nombre,
  numero: permisos.numero,
  fechaEmision: permisos.fechaEmision,
  fechaVencimiento: permisos.fechaVencimiento,
  diasAviso: permisos.diasAviso,
  notas: permisos.notas,
  avisoAnticipadoEnviadoAt: permisos.avisoAnticipadoEnviadoAt,
  avisoVencimientoEnviadoAt: permisos.avisoVencimientoEnviadoAt,
};

export function listarPermisos(filtros: { clienteId?: number; institucionId?: number; tipoPermisoId?: number } = {}) {
  return getDb()
    .select(columnas)
    .from(permisos)
    .innerJoin(clientes, eq(permisos.clienteId, clientes.id))
    .innerJoin(instituciones, eq(permisos.institucionId, instituciones.id))
    .innerJoin(tiposPermiso, eq(permisos.tipoPermisoId, tiposPermiso.id))
    .where(
      and(
        filtros.clienteId ? eq(permisos.clienteId, filtros.clienteId) : undefined,
        filtros.institucionId ? eq(permisos.institucionId, filtros.institucionId) : undefined,
        filtros.tipoPermisoId ? eq(permisos.tipoPermisoId, filtros.tipoPermisoId) : undefined,
      ),
    )
    .orderBy(asc(permisos.fechaVencimiento), asc(permisos.id));
}

export function listarClientes() {
  return getDb().select().from(clientes).orderBy(asc(clientes.nombre), asc(clientes.id));
}

export function listarInstituciones() {
  return getDb().select().from(instituciones).orderBy(asc(instituciones.nombre));
}

export function listarTipos() {
  return getDb().select().from(tiposPermiso).orderBy(asc(tiposPermiso.nombre));
}
