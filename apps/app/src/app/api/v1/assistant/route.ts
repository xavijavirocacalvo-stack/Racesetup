import { z } from "zod";
import { ApiError, json, readJson, route } from "@/lib/api";
import { getAssistant } from "@/lib/assistant";
import { rateLimit } from "@/lib/rate-limit";

const id = z.string().regex(/^[a-z0-9]+$/i).max(40).optional();
const schema = z.object({
  intent: z.enum(["explain", "diff", "incomplete", "history", "daySummary", "free"]),
  question: z.string().max(1000).optional(),
  term: z.string().max(200).optional(),
  setupA: id,
  setupB: id,
  trackdayId: id,
  circuitId: id,
});

export const POST = route(async ({ req, user }) => {
  if (!(await rateLimit(`assistant:${user.id}`, 120, 3600))) throw new ApiError(429, "Has hecho muchas consultas seguidas. Espera un poco.");
  const input = schema.parse(await readJson(req));
  return json(await getAssistant().answer(input, user.id));
});
