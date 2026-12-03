import { z } from "zod";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { hashPassword, passwordProblems, verifyPassword } from "./password";
import { hashToken, newToken } from "./tokens";
import { sendMail } from "@/lib/mailer";
import { audit } from "@/lib/audit";
import { getSettings } from "@/lib/settings";

export const emailSchema = z.string().trim().toLowerCase().email("Email no válido").max(200);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nombre demasiado corto").max(80),
  email: emailSchema,
  password: z.string().max(200),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: "Debes aceptar las condiciones y la política de privacidad" }) }),
});

// Hash ficticio para igualar tiempos cuando el email no existe (evita enumeración de usuarios por tiempo).
let dummyHash: Promise<string> | null = null;
const getDummy = () => (dummyHash ??= hashPassword("racesetup-dummy-password-1"));

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export async function registerUser(input: unknown, ip?: string) {
  const data = registerSchema.parse(input);
  const settings = await getSettings();
  if (!settings.registrationOpen) throw new ApiError(403, "El registro está cerrado temporalmente.");
  const problem = passwordProblems(data.password);
  if (problem) throw new ApiError(400, problem, { password: [problem] });
  const exists = await prisma.user.findUnique({ where: { email: data.email } });
  if (exists) throw new ApiError(409, "Ya existe una cuenta con ese email.", { email: ["Ya registrado"] });
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      role: adminEmails().includes(data.email) ? "ADMIN" : "USER",
    },
  });
  await audit("user.register", { actorId: user.id, ip });
  return user;
}

export async function authenticate(emailRaw: unknown, password: unknown, ip?: string) {
  const email = emailSchema.safeParse(emailRaw);
  if (!email.success || typeof password !== "string" || password.length > 200) throw new ApiError(400, "Credenciales no válidas.");
  const user = await prisma.user.findUnique({ where: { email: email.data } });
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummy()));
  if (!user || !ok) {
    await audit("auth.login_failed", { target: email.data, ip });
    throw new ApiError(401, "Email o contraseña incorrectos.");
  }
  if (user.status !== "ACTIVE") throw new ApiError(403, "Cuenta suspendida. Contacta con soporte.");
  const settings = await getSettings();
  if (settings.maintenanceMode && user.role !== "ADMIN") throw new ApiError(503, "RACESETUP está en mantenimiento. Vuelve a intentarlo más tarde.");
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit("auth.login", { actorId: user.id, ip });
  return user;
}

/** Siempre responde igual exista o no el email (no revela qué cuentas existen). */
export async function requestPasswordReset(emailRaw: unknown, appUrl: string, ip?: string) {
  const email = emailSchema.safeParse(emailRaw);
  if (!email.success) return;
  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user || user.status !== "ACTIVE") return;
  const token = newToken();
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
  await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
  const link = `${appUrl.replace(/\/$/, "")}/restablecer?token=${encodeURIComponent(token)}`;
  await sendMail({
    to: user.email,
    subject: "RACESETUP · Restablecer contraseña",
    text: `Hola ${user.name},\n\nHemos recibido una solicitud para restablecer tu contraseña. Usa este enlace (válido 1 hora):\n\n${link}\n\nSi no lo has solicitado, ignora este mensaje: tu contraseña no cambiará.\n\n— RACESETUP`,
  });
  await audit("auth.reset_requested", { actorId: user.id, ip });
  return token; // solo para pruebas internas; la API nunca lo devuelve
}

export async function resetPassword(token: unknown, password: unknown, ip?: string) {
  if (typeof token !== "string" || typeof password !== "string") throw new ApiError(400, "Datos no válidos.");
  const problem = passwordProblems(password);
  if (problem) throw new ApiError(400, problem, { password: [problem] });
  const row = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!row || row.usedAt || row.expiresAt < new Date()) throw new ApiError(400, "El enlace no es válido o ha caducado. Solicita uno nuevo.");
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(password) } }),
    prisma.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    // Cierra todas las sesiones abiertas tras cambiar la contraseña.
    prisma.session.deleteMany({ where: { userId: row.userId } }),
  ]);
  await audit("auth.reset_done", { actorId: row.userId, ip });
}

export async function changePassword(userId: string, current: unknown, next: unknown) {
  if (typeof current !== "string" || typeof next !== "string") throw new ApiError(400, "Datos no válidos.");
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(current, user.passwordHash))) throw new ApiError(400, "La contraseña actual no es correcta.", { current: ["Incorrecta"] });
  const problem = passwordProblems(next);
  if (problem) throw new ApiError(400, problem, { password: [problem] });
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(next) } });
  await audit("auth.password_changed", { actorId: userId });
}

export async function checkPassword(userId: string, password: unknown) {
  if (typeof password !== "string") return false;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return !!user && verifyPassword(password, user.passwordHash);
}
