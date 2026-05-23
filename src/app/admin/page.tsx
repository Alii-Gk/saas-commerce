import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatIRR } from "@/lib/utils";

export default async function AdminHome() {
  const [users, stores, orders, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: "PAID" }, _sum: { total: true } }),
  ]);

  const stats = [
    { label: "کل کاربران", value: users },
    { label: "کل فروشگاه‌ها", value: stores },
    { label: "کل سفارش‌ها", value: orders },
    { label: "درآمد کل", value: formatIRR(revenue._sum.total || 0) },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">پنل مدیر</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-normal text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{s.value}</p></CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
