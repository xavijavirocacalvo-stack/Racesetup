import { json, readJson, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { contentSchema } from "@/lib/content";

export const PATCH = route<{ id: string }>(async ({ req, user, params }) => {
  const data = contentSchema.partial().parse(await readJson(req));
  const item = await prisma.contentBlock.update({ where: { id: params.id }, data });
  await audit("admin.content_update", { actorId: user.id, target: item.id });
  return json({ item });
}, { admin: true });

export const DELETE = route<{ id: string }>(async ({ user, params }) => {
  await prisma.contentBlock.delete({ where: { id: params.id } });
  await audit("admin.content_delete", { actorId: user.id, target: params.id });
  return json({ ok: true });
}, { admin: true });
