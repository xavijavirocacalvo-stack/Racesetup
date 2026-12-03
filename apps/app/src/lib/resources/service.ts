import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { getResource, refFields, type ResourceConfig } from "./registry";
import { buildSchema } from "./schema";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Delegate = {
  findMany: (a: any) => Promise<any[]>;
  findFirst: (a: any) => Promise<any | null>;
  count: (a: any) => Promise<number>;
  create: (a: any) => Promise<any>;
  updateMany: (a: any) => Promise<{ count: number }>;
  deleteMany: (a: any) => Promise<{ count: number }>;
};

function delegate(model: string): Delegate {
  return (prisma as any)[model] as Delegate;
}

function config(resource: string): ResourceConfig {
  const c = getResource(resource);
  if (!c) throw new ApiError(404, "Recurso desconocido.");
  return c;
}

/**
 * Comprueba que cada id referenciado pertenece al mismo usuario.
 * Impide enlazar (y por tanto leer) datos de otra cuenta adivinando ids.
 */
async function assertRefsOwned(userId: string, resource: string, data: Record<string, unknown>) {
  for (const [field, refResource] of Object.entries(refFields(resource))) {
    const id = data[field];
    if (id == null) continue;
    const ref = config(refResource);
    const n = await delegate(ref.model).count({ where: { id, userId } });
    if (n !== 1) throw new ApiError(400, `Referencia no válida: ${field}.`, { [field]: ["No existe o no te pertenece."] });
  }
}

export async function listResource(userId: string, resource: string, filters: Record<string, string | null | undefined> = {}, take = 500) {
  const c = config(resource);
  const where: Record<string, unknown> = { userId };
  for (const f of c.filters) if (filters[f]) where[f] = filters[f];
  return delegate(c.model).findMany({ where, orderBy: c.orderBy, include: c.include, take: Math.min(take, 2000) });
}

export async function getResourceItem(userId: string, resource: string, id: string) {
  const c = config(resource);
  const item = await delegate(c.model).findFirst({ where: { id, userId }, include: c.include });
  if (!item) throw new ApiError(404, "No encontrado.");
  return item;
}

export async function createResource(userId: string, resource: string, input: unknown, extra: Record<string, unknown> = {}) {
  const c = config(resource);
  const data = buildSchema(resource, "create").parse(input) as Record<string, unknown>;
  await assertRefsOwned(userId, resource, data);
  return delegate(c.model).create({ data: { ...data, ...extra, userId } });
}

export async function updateResource(userId: string, resource: string, id: string, input: unknown) {
  const c = config(resource);
  const data = buildSchema(resource, "update").parse(input) as Record<string, unknown>;
  await assertRefsOwned(userId, resource, data);
  const res = await delegate(c.model).updateMany({ where: { id, userId }, data });
  if (res.count === 0) throw new ApiError(404, "No encontrado.");
  return getResourceItem(userId, resource, id);
}

export async function deleteResource(userId: string, resource: string, id: string) {
  const c = config(resource);
  try {
    const res = await delegate(c.model).deleteMany({ where: { id, userId } });
    if (res.count === 0) throw new ApiError(404, "No encontrado.");
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2003" || e.code === "P2014")) {
      throw new ApiError(409, "No se puede eliminar porque tiene registros asociados (p. ej. jornadas en este circuito).");
    }
    throw e;
  }
}
