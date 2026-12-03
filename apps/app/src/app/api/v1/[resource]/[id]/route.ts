import { json, readJson, route } from "@/lib/api";
import { deleteResource, getResourceItem, updateResource } from "@/lib/resources/service";

type P = { resource: string; id: string };

export const GET = route<P>(async ({ user, params }) => json({ item: await getResourceItem(user.id, params.resource, params.id) }));

export const PATCH = route<P>(async ({ req, user, params }) =>
  json({ item: await updateResource(user.id, params.resource, params.id, await readJson(req)) }),
);

export const DELETE = route<P>(async ({ user, params }) => {
  await deleteResource(user.id, params.resource, params.id);
  return json({ ok: true });
});
