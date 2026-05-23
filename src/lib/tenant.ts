import { prisma } from "./prisma";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

/** Extract subdomain from a Host header. Returns null if root domain. */
export function extractSubdomain(host: string | null): string | null {
  if (!host) return null;
  const cleanHost = host.split(":")[0];
  const rootHost = ROOT_DOMAIN.split(":")[0];
  if (cleanHost === rootHost || cleanHost === "www." + rootHost) return null;
  if (!cleanHost.endsWith(rootHost)) return null;
  const sub = cleanHost.slice(0, -rootHost.length - 1);
  if (!sub || sub === "www") return null;
  return sub;
}

export async function getStoreBySubdomain(subdomain: string) {
  return prisma.store.findUnique({ where: { subdomain } });
}

/** Build a where clause scoped to a tenant. */
export function withTenant<T extends Record<string, unknown>>(
  storeId: string,
  where: T = {} as T
): T & { storeId: string } {
  return { ...where, storeId };
}
