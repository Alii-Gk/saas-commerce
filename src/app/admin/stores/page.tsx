import { prisma } from "@/lib/prisma";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function AdminStores() {
  const stores = await prisma.store.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: true,
      _count: { select: { products: true, orders: true } },
    },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">فروشگاه‌ها</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>ساب‌دامین</TableHead>
            <TableHead>مالک</TableHead>
            <TableHead>پلن</TableHead>
            <TableHead>محصول</TableHead>
            <TableHead>سفارش</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stores.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="font-medium">{s.name}</TableCell>
              <TableCell>
                <a className="underline" href={`http://${s.subdomain}.localhost:3000`} target="_blank" rel="noreferrer">
                  {s.subdomain}
                </a>
              </TableCell>
              <TableCell>{s.owner.email}</TableCell>
              <TableCell><Badge variant="secondary">{s.plan}</Badge></TableCell>
              <TableCell>{s._count.products}</TableCell>
              <TableCell>{s._count.orders}</TableCell>
              <TableCell className="text-xs">{s.createdAt.toLocaleDateString("fa-IR")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
