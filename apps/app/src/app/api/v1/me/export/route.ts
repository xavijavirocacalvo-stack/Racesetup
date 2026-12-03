import { route } from "@/lib/api";
import { exportUserData, lapsCsv } from "@/lib/account";
import { audit } from "@/lib/audit";

export const GET = route(async ({ req, user }) => {
  const format = req.nextUrl.searchParams.get("format");
  await audit("user.export", { actorId: user.id, meta: { format: format ?? "json" } });
  const date = new Date().toISOString().slice(0, 10);
  if (format === "csv") {
    return new Response(await lapsCsv(user.id), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="racesetup-vueltas-${date}.csv"` },
    });
  }
  return new Response(JSON.stringify(await exportUserData(user.id), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="racesetup-export-${date}.json"` },
  });
});
