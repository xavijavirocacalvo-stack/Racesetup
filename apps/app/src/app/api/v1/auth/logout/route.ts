import { json, publicRoute } from "@/lib/api";
import { destroyCurrentSession } from "@/lib/auth/session";

export const POST = publicRoute(async () => {
  await destroyCurrentSession();
  return json({ ok: true });
});
