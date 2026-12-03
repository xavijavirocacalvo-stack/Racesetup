import { NextResponse, type NextRequest } from "next/server";

/** Filtro rápido: sin cookie de sesión no se entra en zonas privadas. La validación real se hace en servidor. */
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has("rs_session");
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = req.nextUrl.pathname.startsWith("/app") ? `?next=${encodeURIComponent(req.nextUrl.pathname)}` : "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/admin/:path*"] };
