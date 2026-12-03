import { z } from "zod";
import { ApiError, json, readJson, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { deleteAccount } from "@/lib/account";

const schema = z.object({ role: z.enum(["USER", "ADMIN"]).optional(), status: z.enum(["ACTIVE", "SUSPENDED"]).optional() });

export const PATCH = route<{ id: string }>(async ({ req, user, params }) => {
  const data = schema.parse(await readJson(req));
  if (params.id === user.id) throw new ApiError(400, "No puedes modificar tu propio rol o estado.");
  const target = await prisma.user.findUnique({ where: { id: params.id } });
  if (!target) throw new ApiError(404, "Usuario no encontrado.");
  const updated = await prisma.user.update({ where: { id: params.id }, data, select: { id: true, role: true, status: true } });
  if (data.status === "SUSPENDED") await prisma.session.deleteMany({ where: { userId: params.id } });
  await audit("admin.user_update", { actorId: user.id, target: params.id, meta: data });
  return json({ user: updated });
}, { admin: true });

export const DELETE = route<{ id: string }>(async ({ user, params }) => {
  if (params.id === user.id) throw new ApiError(400, "Para eliminar tu propia cuenta usa la sección Perfil.");
  const target = await prisma.user.findUnique({ where: { id: params.id } });
  if (!target) throw new ApiError(404, "Usuario no encontrado.");
  await deleteAccount(params.id);
  await audit("admin.user_delete", { actorId: user.id, target: params.id, meta: { email: target.email } });
  return json({ ok: true });
}, { admin: true });
