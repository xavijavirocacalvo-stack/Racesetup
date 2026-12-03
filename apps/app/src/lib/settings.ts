import { prisma } from "@/lib/db";

export type SiteSettings = {
  registrationOpen: boolean;
  maintenanceMode: boolean;
  announcement: string;
  supportEmail: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  registrationOpen: true,
  maintenanceMode: false,
  announcement: "",
  supportEmail: "soporte@racesetup.example",
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    registrationOpen: map.registrationOpen != null ? map.registrationOpen === "true" : DEFAULT_SETTINGS.registrationOpen,
    maintenanceMode: map.maintenanceMode === "true",
    announcement: map.announcement ?? DEFAULT_SETTINGS.announcement,
    supportEmail: map.supportEmail ?? DEFAULT_SETTINGS.supportEmail,
  };
}

export async function saveSettings(s: Partial<SiteSettings>) {
  await prisma.$transaction(
    Object.entries(s).map(([key, value]) =>
      prisma.siteSetting.upsert({ where: { key }, create: { key, value: String(value) }, update: { value: String(value) } }),
    ),
  );
}
