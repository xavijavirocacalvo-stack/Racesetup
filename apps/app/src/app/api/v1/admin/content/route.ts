import { contentSchema } from "@/lib/content";
import { json, readJson, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";


export const GET = route(async () => json({ items: await prisma.contentBlock.findMany({ orderBy: [{ kind: "asc" }, { position: "asc" }] }) }), { admin: true });

export const POST = route(async ({ req, user }) => {
  const data = contentSchema.parse(await readJson(req));
  const item = await prisma.contentBlock.create({ data });
  await audit("admin.content_create", { actorId: user.id, target: item.id });
  return json({ item }, 201);
}, { admin: true });
