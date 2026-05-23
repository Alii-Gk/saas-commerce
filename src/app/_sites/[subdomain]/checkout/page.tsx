import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export default async function CheckoutPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const store = await prisma.store.findUnique({ where: { subdomain } });
  if (!store) notFound();
  return <CheckoutForm storeId={store.id} subdomain={subdomain} />;
}
