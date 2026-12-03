import { z } from "zod";
import { NextResponse, type NextRequest } from "next/server";
import { ApiError, clientIp, json, publicRoute, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2, "Indica tu nombre").max(80),
  email: z.string().trim().toLowerCase().email("Email no válido").max(200),
  subject: z.string().trim().max(120).optional().nullable(),
  message: z.string().trim().min(10, "El mensaje es demasiado corto").max(4000),
  website: z.string().max(0).optional(), // honeypot anti-spam: debe venir vacío
  privacy: z.literal(true, { errorMap: () => ({ message: "Debes aceptar la política de privacidad" }) }),
});

function allowedOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const allowed = [process.env.WEB_URL, process.env.APP_URL, req.nextUrl.origin].filter(Boolean);
  return origin && allowed.includes(origin) ? origin : null;
}

function cors(req: NextRequest, res: Response) {
  const o = allowedOrigin(req);
  if (o) {
    res.headers.set("Access-Control-Allow-Origin", o);
    res.headers.set("Vary", "Origin");
  }
  return res;
}

export async function OPTIONS(req: NextRequest) {
  const res = new NextResponse(null, { status: 204 });
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  res.headers.set("Access-Control-Max-Age", "86400");
  return cors(req, res);
}

const handler = publicRoute(async ({ req }) => {
  if (req.headers.get("origin") && !allowedOrigin(req)) throw new ApiError(403, "Origen no permitido.");
  if (!(await rateLimit(`contact:${clientIp(req)}`, 5, 3600))) throw new ApiError(429, "Has enviado varios mensajes. Inténtalo más tarde.");
  const data = schema.parse(await readJson(req, 20_000));
  await prisma.contactMessage.create({ data: { name: data.name, email: data.email, subject: data.subject ?? null, message: data.message } });
  return json({ ok: true, message: "Mensaje recibido. Te responderemos lo antes posible." }, 201);
}, { csrf: false });

export async function POST(req: NextRequest, ctx: { params: Promise<Record<string, string>> }) {
  return cors(req, await handler(req, ctx));
}
