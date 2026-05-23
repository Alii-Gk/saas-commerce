import { CartView } from "@/components/storefront/cart-view";

export default async function CartPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  return <CartView subdomain={subdomain} />;
}
