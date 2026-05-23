import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { OrdersTable } from "@/components/dashboard/orders-table";

export default async function DashboardOrders() {
  const session = await auth();
  if (!session?.user) return null;
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return <p>فروشگاهی یافت نشد</p>;

  const orders = await prisma.order.findMany({
    where: { storeId: store.id },
    include: { items: { include: { product: true } }, customer: true, payments: true },
    orderBy: { createdAt: "desc" },
  });

  return <OrdersTable orders={orders.map((o) => ({
    id: o.id,
    customer: o.customer.email,
    total: o.total,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    items: o.items.length,
  }))} />;
}
