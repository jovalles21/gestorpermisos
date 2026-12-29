type Correo = { para: string[]; subject: string; html: string; text: string };

/** Envía un correo transaccional con la API de Brevo. Lanza error si Brevo no lo acepta. */
export async function enviarCorreo({ para, subject, html, text }: Correo): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const remitente = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !remitente) throw new Error("Faltan BREVO_API_KEY o BREVO_SENDER_EMAIL");

  const respuesta = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: remitente, name: "Gestor de permisos" },
      to: para.map((email) => ({ email })),
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text().catch(() => "");
    throw new Error(`Brevo respondió ${respuesta.status}: ${detalle.slice(0, 300)}`);
  }
}
