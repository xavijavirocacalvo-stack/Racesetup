import { json, readJson, route } from "@/lib/api";
import { changePassword } from "@/lib/auth/service";

export const POST = route(async ({ req, user }) => {
  const body = (await readJson(req)) as { current?: string; password?: string };
  await changePassword(user.id, body.current, body.password);
  return json({ ok: true });
});
