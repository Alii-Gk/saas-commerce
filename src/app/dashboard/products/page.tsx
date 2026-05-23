import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProductsManager } from "@/components/dashboard/products-manager";

export default async function DashboardProducts() {
  const session = await auth();
  if (!session?.user) return null;
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return <p>فروشگاهی یافت نشد</p>;

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { storeId: store.id },
      include: { images: true, categories: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { storeId: store.id } }),
  ]);

  return <ProductsManager initialProducts={products} categories={categories} />;
}
