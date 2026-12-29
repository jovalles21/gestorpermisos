import { z } from "zod";
import { NIVELES } from "@/db/schema";

const textoOpcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .transform((v) => (v === "" ? null : v));

const fecha = z.iso.date("Fecha inválida");
const fechaOpcional = z.union([z.literal("").transform(() => null), fecha]);
const idNumerico = (mensaje: string) => z.coerce.number({ error: mensaje }).int(mensaje).positive(mensaje);

export const esquemaId = z.object({ id: idNumerico("Registro inválido") });

export const esquemaInstitucion = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(200, "Máximo 200 caracteres"),
  nivel: z.enum(NIVELES, "Selecciona el nivel"),
  notas: textoOpcional(1000),
});

export const esquemaTipo = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(200, "Máximo 200 caracteres"),
  descripcion: textoOpcional(1000),
});

export const esquemaCliente = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(200, "Máximo 200 caracteres"),
  identificacion: textoOpcional(50),
  telefono: textoOpcional(50),
  correo: z.union([z.literal("").transform(() => null), z.email("Correo inválido").max(200)]),
  notas: textoOpcional(1000),
});

export const esquemaPermiso = z.object({
  clienteId: idNumerico("Selecciona un cliente"),
  institucionId: idNumerico("Selecciona una institución"),
  tipoPermisoId: idNumerico("Selecciona un tipo de permiso"),
  numero: textoOpcional(100),
  fechaEmision: fechaOpcional,
  fechaVencimiento: fecha,
  diasAviso: z.coerce
    .number({ error: "Indica los días de anticipación" })
    .int("Los días deben ser un número entero")
    .min(1, "Mínimo 1 día de anticipación")
    .max(365, "Máximo 365 días de anticipación"),
  notas: textoOpcional(2000),
});

export const esquemaRenovacion = z.object({
  id: idNumerico("Permiso inválido"),
  numero: textoOpcional(100),
  fechaEmision: fechaOpcional,
  fechaVencimiento: fecha,
});

export type EstadoForm = { error?: string; valores?: Record<string, string> };

export function valoresDe(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string" && !clave.startsWith("$")) valores[clave] = valor;
  }
  return valores;
}

export function primerError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Datos inválidos";
}
