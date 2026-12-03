import { json, route } from "@/lib/api";
import { prisma } from "@/lib/db";

export const PATCH = route<{ id: string }>(async ({ params }) => {
  await prisma.errorLog.update({ where: { id: params.id }, data: { resolved: true } });
  return json({ ok: true });
}, { admin: true });
