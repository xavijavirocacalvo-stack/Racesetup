import { ApiError, clientIp, json, publicRoute, readJson } from "@/lib/api";
import { rateLimit, underLimit } from "@/lib/rate-limit";
import { authenticate } from "@/lib/auth/service";
import { createSession, setSessionCookie } from "@/lib/auth/session";

export const POST = publicRoute(async ({ req }) => {
  const ip = clientIp(req);
  const body = (await readJson(req)) as { email?: string; password?: string; client?: string };
  const emailKey = String(body.email ?? "").toLowerCase().slice(0, 200);
  // Por IP cuentan todos los intentos; por email solo los fallidos (frena fuerza bruta sin bloquear al usuario legítimo).
  if (!(await rateLimit(`login:ip:${ip}`, 60, 900)) || !(await underLimit(`login:email:${emailKey}`, 8))) {
    throw new ApiError(429, "Demasiados intentos de acceso. Espera 15 minutos.");
  }
  let user;
  try {
    user = await authenticate(body.email, body.password, ip);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) await rateLimit(`login:email:${emailKey}`, 8, 900);
    throw e;
  }
  const { token, expiresAt } = await createSession(user.id, { userAgent: req.headers.get("user-agent"), ip });
  // Clientes nativos (futuro) reciben el token en el cuerpo; el navegador solo usa la cookie httpOnly.
  if (body.client === "native") return json({ token, expiresAt, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  await setSessionCookie(token, expiresAt);
  return json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});
