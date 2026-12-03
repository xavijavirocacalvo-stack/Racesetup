import { json, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";

export const PATCH = route<{ id: string }>(async ({ params }) => {
  await prisma.contactMessage.update({ where: { id: params.id }, data: { handled: true } });
  return json({ ok: true });
}, { admin: true });

export const DELETE = route<{ id: string }>(async ({ user, params }) => {
  await prisma.contactMessage.delete({ where: { id: params.id } });
  await audit("admin.message_delete", { actorId: user.id, target: params.id });
  return json({ ok: true });
}, { admin: true });
