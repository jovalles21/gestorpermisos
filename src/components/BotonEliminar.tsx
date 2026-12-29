"use client";

import { useActionState } from "react";
import type { EstadoForm } from "@/lib/validaciones";

type Props = {
  accion: (previo: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  id: number;
  confirmacion: string;
  texto?: string;
};

export function BotonEliminar({ accion, id, confirmacion, texto = "Eliminar" }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  return (
    <form
      action={enviar}
      onSubmit={(e) => {
        if (!window.confirm(confirmacion)) e.preventDefault();
      }}
      className="inline"
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="boton-peligro" disabled={pendiente}>
        {pendiente ? "Eliminando…" : texto}
      </button>
      {estado.error ? (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {estado.error}
        </p>
      ) : null}
    </form>
  );
}
