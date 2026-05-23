import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";

export default async function Analytics() {
  const session = await auth();
  if (!session?.user) return null;
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return <p>فروشگاهی یافت نشد</p>;

  const orders = await prisma.order.findMany({
    where: { storeId: store.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "asc" },
  });

  // Revenue per day (last 30 days)
  const map = new Map<string, { date: string; revenue: number; orders: number }>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    map.set(key, { date: key, revenue: 0, orders: 0 });
  }
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const cur = map.get(key);
    if (cur) {
      cur.orders += 1;
      if (o.status === "PAID") cur.revenue += o.total;
    }
  }

  const topMap = new Map<string, { name: string; qty: number }>();
  for (const o of orders) {
    for (const it of o.items) {
      const cur = topMap.get(it.productId) || { name: it.product.name, qty: 0 };
      cur.qty += it.quantity;
      topMap.set(it.productId, cur);
    }
  }
  const topProducts = Array.from(topMap.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);

  return <AnalyticsCharts daily={Array.from(map.values())} topProducts={topProducts} />;
}
