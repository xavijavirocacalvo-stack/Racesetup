import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

type Mail = { to: string; subject: string; text: string };

/**
 * Envío de email. Si hay SMTP configurado (p. ej. plan gratuito de Resend/Brevo) se usa nodemailer.
 * Sin SMTP: en desarrollo se guarda en .mail-outbox/ y se muestra en consola (sin coste ni servicios externos).
 */
export async function sendMail(mail: Mail): Promise<void> {
  if (process.env.SMTP_HOST) {
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({ from: process.env.MAIL_FROM || "RACESETUP <no-reply@localhost>", ...mail });
    return;
  }
  if (process.env.NODE_ENV === "production") {
    console.warn("[mailer] SMTP no configurado: email no enviado a", mail.to);
    return;
  }
  const dir = path.join(process.cwd(), ".mail-outbox");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${Date.now()}-${mail.to.replace(/[^a-z0-9@.]/gi, "_")}.txt`);
  await writeFile(file, `To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
  console.info(`[mailer:dev] ${mail.subject} → ${mail.to}\n${mail.text}`);
}
