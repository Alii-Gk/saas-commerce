import { prisma } from "@/lib/prisma";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function AdminUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { stores: true, orders: true } } },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">کاربران</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ایمیل</TableHead>
            <TableHead>نام</TableHead>
            <TableHead>نقش</TableHead>
            <TableHead>فروشگاه</TableHead>
            <TableHead>سفارش</TableHead>
            <TableHead>عضویت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.name || "—"}</TableCell>
              <TableCell><Badge>{u.role}</Badge></TableCell>
              <TableCell>{u._count.stores}</TableCell>
              <TableCell>{u._count.orders}</TableCell>
              <TableCell className="text-xs">{u.createdAt.toLocaleDateString("fa-IR")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
