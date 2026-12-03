/** Uso: npm run admin:create -- email@dominio.com "Nombre" "ContraseñaSegura123" */
import { PrismaClient } from "@prisma/client";
import { hashPassword, passwordProblems } from "../src/lib/auth/password";

const prisma = new PrismaClient();

async function main() {
  const [email, name, password] = process.argv.slice(2);
  if (!email) throw new Error("Indica el email.");
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { role: "ADMIN", status: "ACTIVE" } });
    console.log(`✔ ${email} promovido a ADMIN`);
    return;
  }
  if (!name || !password) throw new Error("Para crear un usuario nuevo indica nombre y contraseña.");
  const p = passwordProblems(password);
  if (p) throw new Error(p);
  await prisma.user.create({ data: { email: email.toLowerCase(), name, passwordHash: await hashPassword(password), role: "ADMIN" } });
  console.log(`✔ Administrador ${email} creado`);
}

main().catch((e) => { console.error("✖", e.message); process.exit(1); }).finally(() => prisma.$disconnect());
