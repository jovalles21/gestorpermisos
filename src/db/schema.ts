import { date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const NIVELES = ["alcaldia", "gobernacion", "otro"] as const;
export type Nivel = (typeof NIVELES)[number];

export const instituciones = pgTable("instituciones", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull().unique(),
  nivel: text("nivel").$type<Nivel>().notNull().default("alcaldia"),
  notas: text("notas"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const clientes = pgTable("clientes", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  identificacion: text("identificacion"),
  telefono: text("telefono"),
  correo: text("correo"),
  notas: text("notas"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tiposPermiso = pgTable("tipos_permiso", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull().unique(),
  descripcion: text("descripcion"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Las fechas se guardan como "YYYY-MM-DD" (sin hora) para no depender de zonas horarias.
export const permisos = pgTable("permisos", {
  id: serial("id").primaryKey(),
  clienteId: integer("cliente_id")
    .notNull()
    .references(() => clientes.id, { onDelete: "restrict" }),
  institucionId: integer("institucion_id")
    .notNull()
    .references(() => instituciones.id, { onDelete: "restrict" }),
  tipoPermisoId: integer("tipo_permiso_id")
    .notNull()
    .references(() => tiposPermiso.id, { onDelete: "restrict" }),
  numero: text("numero"),
  fechaEmision: date("fecha_emision", { mode: "string" }),
  fechaVencimiento: date("fecha_vencimiento", { mode: "string" }).notNull(),
  diasAviso: integer("dias_aviso").notNull(),
  notas: text("notas"),
  avisoAnticipadoEnviadoAt: timestamp("aviso_anticipado_enviado_at", { withTimezone: true }),
  avisoVencimientoEnviadoAt: timestamp("aviso_vencimiento_enviado_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const renovaciones = pgTable("renovaciones", {
  id: serial("id").primaryKey(),
  permisoId: integer("permiso_id")
    .notNull()
    .references(() => permisos.id, { onDelete: "cascade" }),
  numeroAnterior: text("numero_anterior"),
  fechaEmisionAnterior: date("fecha_emision_anterior", { mode: "string" }),
  fechaVencimientoAnterior: date("fecha_vencimiento_anterior", { mode: "string" }).notNull(),
  renovadoAt: timestamp("renovado_at", { withTimezone: true }).notNull().defaultNow(),
});
