import { json, readJson, route } from "@/lib/api";
import { addLaps } from "@/lib/laps";

export const POST = route<{ id: string }>(async ({ req, user, params }) => json({ count: await addLaps(user.id, params.id, await readJson(req)) }, 201));
