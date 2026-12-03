import { json, readJson, route } from "@/lib/api";
import { importLaps } from "@/lib/laps";

export const POST = route<{ id: string }>(async ({ req, user, params }) => json(await importLaps(user.id, params.id, await readJson(req, 1_100_000))));
