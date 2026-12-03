import { readFileSync } from "node:fs";
import path from "node:path";
import { vi } from "vitest";

// Base de datos de pruebas aislada (racesetup_test)
for (const line of readFileSync(path.join(__dirname, "../../.env.test"), "utf8").split("\n")) {
  const m = line.match(/^(\w+)="?(.*?)"?$/);
  if (m) process.env[m[1]] = m[2];
}
vi.mock("server-only", () => ({}));
