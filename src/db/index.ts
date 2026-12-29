import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function crear() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable de entorno DATABASE_URL");
  return drizzle(neon(url), { schema });
}

let instancia: ReturnType<typeof crear> | undefined;

/** Conexión perezosa: no exige DATABASE_URL durante el build. */
export function getDb() {
  instancia ??= crear();
  return instancia;
}

/** Código de error de Postgres (p. ej. 23505 = duplicado, 23503 = llave foránea). */
export function codigoPg(error: unknown): string | undefined {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return e?.code ?? e?.cause?.code;
}
