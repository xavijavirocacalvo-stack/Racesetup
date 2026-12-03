import { z } from "zod";

export const contentSchema = z.object({
  kind: z.enum(["faq", "announcement", "changelog"]),
  title: z.string().trim().min(2).max(200),
  body: z.string().trim().min(2).max(8000),
  published: z.boolean().default(true),
  position: z.coerce.number().int().min(0).max(9999).default(0),
});
