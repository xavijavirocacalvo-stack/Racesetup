import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

export default function () {
  const env: Record<string, string> = { ...process.env } as Record<string, string>;
  for (const line of readFileSync(path.join(__dirname, "../../.env.test"), "utf8").split("\n")) {
    const m = line.match(/^(\w+)="?(.*?)"?$/);
    if (m) env[m[1]] = m[2];
  }
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: env as NodeJS.ProcessEnv });
}
