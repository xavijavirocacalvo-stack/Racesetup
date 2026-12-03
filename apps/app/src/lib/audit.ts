import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function audit(action: string, opts: { actorId?: string | null; target?: string; meta?: Prisma.InputJsonValue; ip?: string | null } = {}) {
  try {
    await prisma.auditLog.create({
      data: { action, actorId: opts.actorId ?? null, target: opts.target, meta: opts.meta, ip: opts.ip ?? null },
    });
  } catch (e) {
    console.error("[audit] fallo al registrar", e);
  }
}

export async function logError(err: unknown, ctx: { path?: string; userId?: string | null; level?: string } = {}) {
  const e = err instanceof Error ? err : new Error(String(err));
  console.error("[error]", ctx.path ?? "", e);
  try {
    await prisma.errorLog.create({
      data: {
        level: ctx.level ?? "error",
        message: e.message.slice(0, 2000),
        stack: e.stack?.slice(0, 8000),
        path: ctx.path,
        userId: ctx.userId ?? null,
      },
    });
  } catch {
    /* la BD puede no estar disponible */
  }
}
