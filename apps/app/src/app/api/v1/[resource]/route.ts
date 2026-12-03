import { json, readJson, route } from "@/lib/api";
import { createResource, listResource } from "@/lib/resources/service";

type P = { resource: string };

export const GET = route<P>(async ({ req, user, params }) => {
  const filters = Object.fromEntries(req.nextUrl.searchParams.entries());
  return json({ items: await listResource(user.id, params.resource, filters) });
});

export const POST = route<P>(async ({ req, user, params }) => {
  const item = await createResource(user.id, params.resource, await readJson(req));
  return json({ item }, 201);
});
