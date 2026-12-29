CREATE TABLE "clientes" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"identificacion" text,
	"telefono" text,
	"correo" text,
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instituciones" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"nivel" text DEFAULT 'alcaldia' NOT NULL,
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "instituciones_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "permisos" (
	"id" serial PRIMARY KEY NOT NULL,
	"cliente_id" integer NOT NULL,
	"institucion_id" integer NOT NULL,
	"tipo_permiso_id" integer NOT NULL,
	"numero" text,
	"fecha_emision" date,
	"fecha_vencimiento" date NOT NULL,
	"dias_aviso" integer NOT NULL,
	"notas" text,
	"aviso_anticipado_enviado_at" timestamp with time zone,
	"aviso_vencimiento_enviado_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "renovaciones" (
	"id" serial PRIMARY KEY NOT NULL,
	"permiso_id" integer NOT NULL,
	"numero_anterior" text,
	"fecha_emision_anterior" date,
	"fecha_vencimiento_anterior" date NOT NULL,
	"renovado_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tipos_permiso" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tipos_permiso_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
ALTER TABLE "permisos" ADD CONSTRAINT "permisos_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "permisos" ADD CONSTRAINT "permisos_institucion_id_instituciones_id_fk" FOREIGN KEY ("institucion_id") REFERENCES "public"."instituciones"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "permisos" ADD CONSTRAINT "permisos_tipo_permiso_id_tipos_permiso_id_fk" FOREIGN KEY ("tipo_permiso_id") REFERENCES "public"."tipos_permiso"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "renovaciones" ADD CONSTRAINT "renovaciones_permiso_id_permisos_id_fk" FOREIGN KEY ("permiso_id") REFERENCES "public"."permisos"("id") ON DELETE cascade ON UPDATE no action;