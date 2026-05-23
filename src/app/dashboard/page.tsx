import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatIRR } from "@/lib/utils";

export default async function DashboardHome() {
  const session = await auth();
  if (!session?.user) return null;

  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">داشبورد</h1>
        <p className="text-muted-foreground">شما هنوز فروشگاهی ندارید. به /dashboard/store بروید.</p>
      </div>
    );
  }

  const [productCount, orderCount, revenue, recentOrders] = await Promise.all([
    prisma.product.count({ where: { storeId: store.id } }),
    prisma.order.count({ where: { storeId: store.id } }),
    prisma.order.aggregate({
      where: { storeId: store.id, status: "PAID" },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      where: { storeId: store.id },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    }),
  ]);

  const stats = [
    { label: "محصولات", value: productCount.toString() },
    { label: "سفارش‌ها", value: orderCount.toString() },
    { label: "درآمد", value: formatIRR(revenue._sum.total || 0) },
    { label: "فروشگاه", value: store.subdomain },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">داشبورد</h1>
        <p className="text-muted-foreground text-sm">
          فروشگاه: <a className="underline" href={`http://${store.subdomain}.localhost:3000`}>{store.subdomain}.localhost:3000</a>
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-normal text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{s.value}</p></CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>سفارش‌های اخیر</CardTitle></CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">سفارشی ثبت نشده</p>
          ) : (
            <ul className="divide-y">
              {recentOrders.map((o) => (
                <li key={o.id} className="py-2 flex justify-between text-sm">
                  <span>{o.customer.email}</span>
                  <span>{formatIRR(o.total)} · {o.status}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
