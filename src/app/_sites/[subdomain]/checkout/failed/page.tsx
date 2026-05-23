import Link from "next/link";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function FailedPage() {
  return (
    <div className="text-center py-20 max-w-md mx-auto space-y-4">
      <XCircle className="w-16 h-16 mx-auto text-destructive" />
      <h1 className="text-2xl font-bold">پرداخت ناموفق</h1>
      <p className="text-muted-foreground">متاسفانه پرداخت انجام نشد. لطفاً دوباره تلاش کنید.</p>
      <Button asChild>
        <Link href="/cart">بازگشت به سبد خرید</Link>
      </Button>
    </div>
  );
}
