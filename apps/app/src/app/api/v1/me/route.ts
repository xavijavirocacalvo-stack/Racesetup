import { z } from "zod";
import { ApiError, json, readJson, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { checkPassword } from "@/lib/auth/service";
import { deleteAccount } from "@/lib/account";
import { clearSessionCookie } from "@/lib/auth/session";
import { audit } from "@/lib/audit";

export const GET = route(async ({ user }) => json({ user }));

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  locale: z.enum(["es", "en"]).optional(),
  pressureUnit: z.enum(["bar", "psi"]).optional(),
});

export const PATCH = route(async ({ req, user }) => {
  const data = profileSchema.parse(await readJson(req));
  const updated = await prisma.user.update({ where: { id: user.id }, data, select: { id: true, name: true, email: true, locale: true, pressureUnit: true } });
  return json({ user: updated });
});

export const DELETE = route(async ({ req, user }) => {
  const body = (await readJson(req)) as { password?: string; confirm?: string };
  if (body.confirm !== "ELIMINAR") throw new ApiError(400, "Escribe ELIMINAR para confirmar.");
  if (!(await checkPassword(user.id, body.password))) throw new ApiError(400, "Contraseña incorrecta.", { password: ["Incorrecta"] });
  await deleteAccount(user.id);
  await audit("user.self_deleted", { target: user.id });
  await clearSessionCookie();
  return json({ ok: true });
});
