import { auth } from "@/auth";
import { esPermitido } from "@/lib/permitidos";

export default auth((req) => {
  if (!esPermitido(req.auth?.user?.email)) {
    return Response.redirect(new URL("/login", req.nextUrl.origin));
  }
});

export const config = {
  matcher: ["/((?!login|api/auth|api/cron|_next/static|_next/image|favicon.ico).*)"],
};
