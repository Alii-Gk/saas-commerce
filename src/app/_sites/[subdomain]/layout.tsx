import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TenantHeader } from "@/components/storefront/tenant-header";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const store = await prisma.store.findUnique({ where: { subdomain } });
  if (!store) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <TenantHeader storeName={store.name} subdomain={store.subdomain} />
      <main className="flex-1 container py-6">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {store.name} ·{" "}
          <Link href="/" className="underline">
            Powered by SaaS Commerce
          </Link>
        </p>
      </footer>
    </div>
  );
}
