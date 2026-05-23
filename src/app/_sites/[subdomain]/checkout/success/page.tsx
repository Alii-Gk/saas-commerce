import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  return (
    <div className="text-center py-20 max-w-md mx-auto space-y-4">
      <CheckCircle2 className="w-16 h-16 mx-auto text-green-600" />
      <h1 className="text-2xl font-bold">پرداخت موفق</h1>
      {orderId && <p className="text-muted-foreground">شماره سفارش: {orderId}</p>}
      <div className="flex gap-3 justify-center">
        <Button asChild>
          <Link href="/">بازگشت به فروشگاه</Link>
        </Button>
        {orderId && (
          <Button asChild variant="outline">
            <a href={`/api/invoice/${orderId}`}>دانلود فاکتور</a>
          </Button>
        )}
      </div>
    </div>
  );
}
