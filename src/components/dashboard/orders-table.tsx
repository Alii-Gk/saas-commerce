"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatIRR } from "@/lib/utils";

const STATUSES = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"] as const;

type Row = { id: string; customer: string; total: number; status: string; createdAt: string; items: number };

export function OrdersTable({ orders }: { orders: Row[] }) {
  const router = useRouter();

  const update = async (id: string, status: string) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast.success("به‌روزرسانی شد");
      router.refresh();
    } else toast.error("خطا");
  };

  const statusVariant = (s: string): "default" | "success" | "secondary" | "destructive" | "warning" =>
    s === "PAID" || s === "DELIVERED" ? "success" : s === "CANCELLED" || s === "REFUNDED" ? "destructive" : s === "PENDING" ? "warning" : "secondary";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">سفارش‌ها</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>شناسه</TableHead>
            <TableHead>مشتری</TableHead>
            <TableHead>اقلام</TableHead>
            <TableHead>مبلغ</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>تاریخ</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">سفارشی نیست</TableCell></TableRow>
          ) : (
            orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono text-xs">{o.id.slice(0, 8)}</TableCell>
                <TableCell>{o.customer}</TableCell>
                <TableCell>{o.items}</TableCell>
                <TableCell>{formatIRR(o.total)}</TableCell>
                <TableCell><Badge variant={statusVariant(o.status)}>{o.status}</Badge></TableCell>
                <TableCell className="text-xs">{new Date(o.createdAt).toLocaleDateString("fa-IR")}</TableCell>
                <TableCell className="flex gap-2 items-center">
                  <select
                    defaultValue={o.status}
                    onChange={(e) => update(o.id, e.target.value)}
                    className="h-8 border rounded px-1 text-xs bg-background"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <Button asChild variant="ghost" size="icon">
                    <a href={`/api/invoice/${o.id}`} target="_blank" rel="noreferrer">
                      <Download className="w-4 h-4" />
                    </a>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
