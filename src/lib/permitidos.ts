/** Correos autorizados a entrar, definidos en ALLOWED_EMAILS (separados por coma). */
export function correosPermitidos(): string[] {
  return (process.env.ALLOWED_EMAILS ?? "")
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
}

export function esPermitido(correo: string | null | undefined): boolean {
  if (!correo) return false;
  return correosPermitidos().includes(correo.trim().toLowerCase());
}
