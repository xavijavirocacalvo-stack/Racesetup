import { ApiError, clientIp, json, publicRoute, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { resetPassword } from "@/lib/auth/service";

export const POST = publicRoute(async ({ req }) => {
  const ip = clientIp(req);
  if (!(await rateLimit(`reset:${ip}`, 10, 3600))) throw new ApiError(429, "Demasiados intentos.");
  const body = (await readJson(req)) as { token?: string; password?: string };
  await resetPassword(body.token, body.password, ip);
  return json({ ok: true });
});
