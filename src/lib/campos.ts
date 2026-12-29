import type { Campo } from "@/components/Formulario";

type Opcion = { id: number; nombre: string };
type OpcionCliente = Opcion & { identificacion: string | null };

export function camposPermiso(clientes: OpcionCliente[], instituciones: Opcion[], tipos: Opcion[]): Campo[] {
  return [
    {
      nombre: "clienteId",
      etiqueta: "Cliente",
      tipo: "select",
      requerido: true,
      opciones: clientes.map((c) => ({
        valor: String(c.id),
        etiqueta: c.identificacion ? `${c.nombre} (${c.identificacion})` : c.nombre,
      })),
    },
    {
      nombre: "institucionId",
      etiqueta: "Institución",
      tipo: "select",
      requerido: true,
      opciones: instituciones.map((i) => ({ valor: String(i.id), etiqueta: i.nombre })),
    },
    {
      nombre: "tipoPermisoId",
      etiqueta: "Tipo de permiso",
      tipo: "select",
      requerido: true,
      opciones: tipos.map((t) => ({ valor: String(t.id), etiqueta: t.nombre })),
    },
    { nombre: "numero", etiqueta: "Número o código", tipo: "texto" },
    { nombre: "fechaEmision", etiqueta: "Fecha de emisión", tipo: "fecha" },
    { nombre: "fechaVencimiento", etiqueta: "Fecha de vencimiento", tipo: "fecha", requerido: true },
    {
      nombre: "diasAviso",
      etiqueta: "Días de anticipación del aviso",
      tipo: "numero",
      requerido: true,
      min: 1,
      max: 365,
      ayuda: "Recibirás un correo esta cantidad de días antes y otro el día que vence.",
    },
    { nombre: "notas", etiqueta: "Notas", tipo: "area" },
  ];
}

export const NOMBRE_NIVEL = { alcaldia: "Alcaldía", gobernacion: "Gobernación", otro: "Otro" } as const;

export function idDe(valor: string | string[] | undefined): number | undefined {
  const n = Number(typeof valor === "string" ? valor : NaN);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}
