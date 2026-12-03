import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashToken, newToken } from "./tokens";

export const SESSION_COOKIE = "rs_session";
const SESSION_DAYS = 30;

export type SafeUser = Pick<User, "id" | "email" | "name" | "role" | "status" | "locale" | "pressureUnit" | "createdAt">;

const safeSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  status: true,
  locale: true,
  pressureUnit: true,
  createdAt: true,
} as const;

export async function createSession(userId: string, meta: { userAgent?: string | null; ip?: string | null } = {}) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt, userAgent: meta.userAgent?.slice(0, 300), ip: meta.ip ?? null },
  });
  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Resuelve el usuario a partir de un token (cookie o cabecera Bearer para futura app nativa). */
export async function userFromToken(token: string | undefined | null): Promise<SafeUser | null> {
  if (!token || token.length > 200) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: safeSelect } },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  if (session.user.status !== "ACTIVE") return null;
  return session.user;
}

export async function currentToken(): Promise<string | null> {
  const h = await headers();
  const auth = h.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  return userFromToken(await currentToken());
});

/** Para páginas de servidor: redirige a /login si no hay sesión. */
export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdminPage(): Promise<SafeUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/app");
  return user;
}

export async function destroyCurrentSession() {
  const token = await currentToken();
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  await clearSessionCookie();
}
