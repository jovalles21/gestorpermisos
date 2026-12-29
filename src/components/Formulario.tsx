"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { EstadoForm } from "@/lib/validaciones";

export type Campo = {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "area" | "fecha" | "numero" | "correo" | "select";
  requerido?: boolean;
  opciones?: { valor: string; etiqueta: string }[];
  ayuda?: string;
  min?: number;
  max?: number;
};

type Props = {
  accion: (previo: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  campos: Campo[];
  inicial?: Record<string, string>;
  ocultos?: Record<string, string>;
  textoBoton: string;
  cancelarHref?: string;
};

export function Formulario({ accion, campos, inicial, ocultos, textoBoton, cancelarHref }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  const valor = (nombre: string) => estado.valores?.[nombre] ?? inicial?.[nombre] ?? "";

  return (
    <form action={enviar} className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      {Object.entries(ocultos ?? {}).map(([nombre, v]) => (
        <input key={nombre} type="hidden" name={nombre} value={v} />
      ))}
      {campos.map((c) => {
        const id = `campo-${c.nombre}`;
        const comunes = {
          id,
          name: c.nombre,
          required: c.requerido,
          defaultValue: valor(c.nombre),
          className: "campo",
          "aria-describedby": c.ayuda ? `${id}-ayuda` : undefined,
        };
        return (
          <div key={c.nombre} className={c.tipo === "area" ? "sm:col-span-2" : undefined}>
            <label htmlFor={id} className="etiqueta">
              {c.etiqueta}
              {c.requerido ? (
                <span className="text-red-700" aria-hidden>
                  {" "}
                  *
                </span>
              ) : (
                <span className="font-normal text-slate-600"> (opcional)</span>
              )}
            </label>
            {c.tipo === "area" ? (
              <textarea {...comunes} rows={3} />
            ) : c.tipo === "select" ? (
              <select {...comunes}>
                <option value="">Selecciona…</option>
                {c.opciones?.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.etiqueta}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...comunes}
                type={c.tipo === "fecha" ? "date" : c.tipo === "numero" ? "number" : c.tipo === "correo" ? "email" : "text"}
                min={c.min}
                max={c.max}
              />
            )}
            {c.ayuda ? (
              <p id={`${id}-ayuda`} className="secundario mt-1">
                {c.ayuda}
              </p>
            ) : null}
          </div>
        );
      })}
      {estado.error ? (
        <p role="alert" className="alerta sm:col-span-2">
          {estado.error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 pt-1 sm:col-span-2">
        <button type="submit" className="boton" disabled={pendiente}>
          {pendiente ? "Guardando…" : textoBoton}
        </button>
        {cancelarHref ? (
          <Link href={cancelarHref} className="boton-secundario">
            Cancelar
          </Link>
        ) : null}
      </div>
    </form>
  );
}
