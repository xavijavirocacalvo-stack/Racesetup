import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { getCurrentUser, type SafeUser } from "@/lib/auth/session";
import { logError } from "@/lib/audit";

import { ApiError } from "@/lib/api-error";
export { ApiError };

export const notFound = () => new ApiError(404, "No encontrado.");

export function json(data: unknown, status = 200, init: ResponseInit = {}) {
  return NextResponse.json(data, { status, ...init });
}

type Ctx<P> = { req: NextRequest; user: SafeUser; params: P };
type PublicCtx<P> = { req: NextRequest; user: SafeUser | null; params: P };

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** Protección CSRF: las mutaciones autenticadas por cookie deben venir del mismo origen. */
function checkOrigin(req: NextRequest) {
  if (!MUTATING.has(req.method)) return;
  if (req.headers.get("authorization")?.startsWith("Bearer ")) return; // clientes nativos/API
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin) {
    try {
      if (new URL(origin).host === host) return;
    } catch {
      /* origen inválido */
    }
    throw new ApiError(403, "Origen no permitido.");
  }
  if (site && site !== "same-origin" && site !== "none") throw new ApiError(403, "Origen no permitido.");
}

export function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

function toResponse(err: unknown, req: NextRequest, userId?: string | null) {
  if (err instanceof ApiError) return json({ error: err.message, details: err.details }, err.status);
  if (err instanceof ZodError) {
    return json({ error: "Datos no válidos.", details: err.flatten().fieldErrors }, 400);
  }
  if (err instanceof SyntaxError) return json({ error: "JSON no válido." }, 400);
  void logError(err, { path: `${req.method} ${req.nextUrl.pathname}`, userId });
  return json({ error: "Error interno. Se ha registrado para su revisión." }, 500);
}

export function route<P = Record<string, string>>(
  fn: (ctx: Ctx<P>) => Promise<Response>,
  opts: { admin?: boolean } = {},
) {
  return async (req: NextRequest, context: { params: Promise<P> }) => {
    let user: SafeUser | null = null;
    try {
      checkOrigin(req);
      user = await getCurrentUser();
      if (!user) throw new ApiError(401, "Debes iniciar sesión.");
      if (opts.admin && user.role !== "ADMIN") throw new ApiError(403, "Acceso restringido.");
      return await fn({ req, user, params: await context.params });
    } catch (err) {
      return toResponse(err, req, user?.id);
    }
  };
}

export function publicRoute<P = Record<string, string>>(fn: (ctx: PublicCtx<P>) => Promise<Response>, opts: { csrf?: boolean } = { csrf: true }) {
  return async (req: NextRequest, context: { params: Promise<P> }) => {
    try {
      if (opts.csrf !== false) checkOrigin(req);
      const user = await getCurrentUser();
      return await fn({ req, user, params: await context.params });
    } catch (err) {
      return toResponse(err, req);
    }
  };
}

export async function readJson(req: NextRequest, maxBytes = 512_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new ApiError(413, "Petición demasiado grande.");
  return text ? JSON.parse(text) : {};
}
