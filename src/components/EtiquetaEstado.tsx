import type { Estado } from "@/lib/fechas";

export const ESTADOS: Estado[] = ["vencido", "por_vencer", "vigente"];

export const ESTILO_ESTADO: Record<
  Estado,
  { texto: string; plural: string; chip: string; punto: string; borde: string; numero: string }
> = {
  vencido: {
    texto: "Vencido",
    plural: "Vencidos",
    chip: "bg-red-100 text-red-900",
    punto: "bg-red-600",
    borde: "border-l-red-600",
    numero: "text-red-800",
  },
  por_vencer: {
    texto: "Por vencer",
    plural: "Por vencer",
    chip: "bg-amber-100 text-amber-950",
    punto: "bg-amber-500",
    borde: "border-l-amber-500",
    numero: "text-amber-800",
  },
  vigente: {
    texto: "Vigente",
    plural: "Vigentes",
    chip: "bg-emerald-100 text-emerald-900",
    punto: "bg-emerald-600",
    borde: "border-l-emerald-600",
    numero: "text-emerald-800",
  },
};

export function EtiquetaEstado({ estado }: { estado: Estado }) {
  const estilo = ESTILO_ESTADO[estado];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${estilo.chip}`}
    >
      <span aria-hidden className={`size-2 rounded-full ${estilo.punto}`} />
      {estilo.texto}
    </span>
  );
}
