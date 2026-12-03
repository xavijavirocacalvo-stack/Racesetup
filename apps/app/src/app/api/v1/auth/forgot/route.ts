import { ApiError, clientIp, json, publicRoute, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { requestPasswordReset } from "@/lib/auth/service";

export const POST = publicRoute(async ({ req }) => {
  const ip = clientIp(req);
  if (!(await rateLimit(`forgot:${ip}`, 5, 3600))) throw new ApiError(429, "Demasiadas solicitudes. Inténtalo más tarde.");
  const body = (await readJson(req)) as { email?: string };
  const appUrl = process.env.APP_URL || req.nextUrl.origin;
  await requestPasswordReset(body.email, appUrl, ip);
  return json({ ok: true, message: "Si existe una cuenta con ese email, recibirás un enlace para restablecer la contraseña." });
});
