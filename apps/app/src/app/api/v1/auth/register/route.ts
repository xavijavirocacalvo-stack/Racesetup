import { ApiError, clientIp, json, publicRoute, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { registerUser } from "@/lib/auth/service";
import { createSession, setSessionCookie } from "@/lib/auth/session";

export const POST = publicRoute(async ({ req }) => {
  const ip = clientIp(req);
  if (!(await rateLimit(`register:${ip}`, 10, 3600))) throw new ApiError(429, "Demasiados intentos. Espera un poco.");
  const user = await registerUser(await readJson(req), ip);
  const { token, expiresAt } = await createSession(user.id, { userAgent: req.headers.get("user-agent"), ip });
  await setSessionCookie(token, expiresAt);
  return json({ user: { id: user.id, name: user.name, email: user.email } }, 201);
});
