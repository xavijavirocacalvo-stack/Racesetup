import { ApiError, route } from "@/lib/api";
import { compareReport, setupReport, tireReport, trackdayReport } from "@/lib/reports/reports";

export const GET = route<{ kind: string }>(async ({ req, user, params }) => {
  const q = req.nextUrl.searchParams;
  const need = (k: string) => {
    const v = q.get(k);
    if (!v || !/^[a-z0-9]+$/i.test(v)) throw new ApiError(400, `Falta el parámetro ${k}.`);
    return v;
  };
  let out: { bytes: Uint8Array; filename: string };
  switch (params.kind) {
    case "setup":
      out = await setupReport(user.id, need("id"));
      break;
    case "trackday":
      out = await trackdayReport(user.id, need("id"));
      break;
    case "compare":
      out = await compareReport(user.id, need("a"), need("b"));
      break;
    case "tires":
      out = await tireReport(user.id);
      break;
    default:
      throw new ApiError(404, "Tipo de informe desconocido.");
  }
  const disposition = q.get("inline") ? "inline" : "attachment";
  return new Response(Buffer.from(out.bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${out.filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
});
