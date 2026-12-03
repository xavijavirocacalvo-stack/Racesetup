import { z } from "zod";
import { json, readJson, route } from "@/lib/api";
import { getSettings, saveSettings } from "@/lib/settings";
import { audit } from "@/lib/audit";

const schema = z.object({
  registrationOpen: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
  announcement: z.string().max(300).optional(),
  supportEmail: z.string().email().max(200).optional(),
});

export const GET = route(async () => json({ settings: await getSettings() }), { admin: true });

export const PUT = route(async ({ req, user }) => {
  const data = schema.parse(await readJson(req));
  await saveSettings(data);
  await audit("admin.settings_update", { actorId: user.id, meta: data });
  return json({ settings: await getSettings() });
}, { admin: true });
