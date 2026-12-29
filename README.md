# Gestor de permisos

App privada para llevar el control de permisos ante alcaldías y gobernaciones, por cliente, y avisar por correo antes de que venzan.

- Entra solo quien tenga un correo de Google listado en `ALLOWED_EMAILS`.
- Catálogos: clientes, instituciones y tipos de permiso.
- Cada permiso pertenece a un cliente, una institución y un tipo; lleva fecha de vencimiento y días de anticipación del aviso.
- Avisos: un correo al entrar en la ventana de anticipación y otro el día que vence.
- Renovar un permiso guarda las fechas anteriores en un historial y reprograma los avisos.

Stack: Next.js 16, Auth.js (Google), Drizzle, Neon (Postgres), Tailwind, Brevo. Pensado para Vercel Hobby + Neon gratis.

## Puesta en marcha

Requiere Node 22 (`.node-version`).

1. **Neon**: crea un proyecto y copia la cadena de conexión *pooled* en `DATABASE_URL`.
2. **Google Cloud Console** → APIs y servicios → Credenciales → ID de cliente OAuth (aplicación web). URIs de redirección autorizados:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://TU-DOMINIO.vercel.app/api/auth/callback/google`
3. **Brevo**: crea una API key (SMTP y API → Claves API) y verifica el remitente (Remitentes, dominios e IP).
4. Copia `.env.example` a `.env.local` y completa los valores. `AUTH_SECRET` se genera con `npx auth secret`; `CRON_SECRET` con `openssl rand -hex 32`.
5. Crea las tablas y arranca:

```bash
npm install
npm run db:migrate
npm run dev
```

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Carga las mismas variables de `.env.example` (con `APP_URL` apuntando al dominio público).
3. Despliega. `vercel.json` programa el cron diario `/api/cron/avisos` a las 12:00 UTC (08:00 en Caracas). En el plan Hobby la hora es aproximada, dentro de esa hora.

Vercel envía `Authorization: Bearer $CRON_SECRET` al cron por su cuenta. Para probarlo a mano:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://TU-DOMINIO.vercel.app/api/cron/avisos
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm test` | Tests de la lógica de fechas y avisos |
| `npm run db:generate` | Genera una migración tras cambiar `src/db/schema.ts` |
| `npm run db:migrate` | Aplica migraciones a la base de `DATABASE_URL` |

## Cómo se decide un aviso

La lógica vive en `src/lib/avisos.ts`. Con "hoy" calculado en `APP_TIMEZONE`:

- **Anticipado**: faltan entre 1 y `dias_aviso` días y aún no se envió.
- **Vencimiento**: el permiso vence hoy o ya venció y aún no se envió.

Si el cron falla un día, el aviso sale al siguiente. Los permisos se marcan como avisados solo cuando Brevo acepta el correo. Editar el vencimiento o los días de anticipación, o renovar, reinicia los avisos.
