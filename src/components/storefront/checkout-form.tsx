"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatIRR } from "@/lib/utils";

export function CheckoutForm({ storeId, subdomain }: { storeId: string; subdomain: string }) {
  const items = useCart((s) => s.itemsFor(subdomain));
  const total = useCart((s) => s.totalFor(subdomain));
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const [provider, setProvider] = useState<"ZARINPAL" | "STRIPE">("ZARINPAL");
  const [loading, setLoading] = useState(false);
  const [addr, setAddr] = useState({
    fullName: "",
    phone: "",
    country: "Iran",
    city: "",
    postalCode: "",
    street: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          provider,
          shippingAddress: addr,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, variant: i.variant })),
        }),
      });
      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.error?.formErrors?.join?.(", ") || err.error || "خطا در ثبت سفارش");
      }
      const order = await orderRes.json();
      const path = provider === "ZARINPAL" ? "/api/payment/zarinpal/create" : "/api/payment/stripe/create";
      const payRes = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const pay = await payRes.json();
      if (!pay.url) throw new Error(pay.error || "خطای درگاه پرداخت");
      clear(subdomain);
      window.location.href = pay.url;
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <p className="text-center py-12 text-muted-foreground">سبد خرید خالی است</p>;
  }

  return (
    <form onSubmit={submit} className="grid md:grid-cols-[1fr_320px] gap-6">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">آدرس ارسال</h2>
        {(["fullName", "phone", "city", "postalCode", "street"] as const).map((k) => (
          <div key={k}>
            <Label className="mb-1 block">
              {k === "fullName" ? "نام و نام خانوادگی" : k === "phone" ? "تلفن" : k === "city" ? "شهر" : k === "postalCode" ? "کد پستی" : "آدرس"}
            </Label>
            <Input
              required
              value={addr[k]}
              onChange={(e) => setAddr((a) => ({ ...a, [k]: e.target.value }))}
            />
          </div>
        ))}
        <div>
          <Label className="mb-1 block">درگاه پرداخت</Label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 border rounded-md p-3 flex-1 cursor-pointer">
              <input type="radio" name="provider" checked={provider === "ZARINPAL"} onChange={() => setProvider("ZARINPAL")} />
              زرین‌پال (ریال)
            </label>
            <label className="flex items-center gap-2 border rounded-md p-3 flex-1 cursor-pointer">
              <input type="radio" name="provider" checked={provider === "STRIPE"} onChange={() => setProvider("STRIPE")} />
              Stripe (USD)
            </label>
          </div>
        </div>
      </div>
      <aside className="border rounded-lg p-4 h-fit space-y-3">
        <div className="flex justify-between font-semibold">
          <span>جمع کل</span>
          <span>{formatIRR(total)}</span>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "در حال انتقال..." : "پرداخت"}
        </Button>
      </aside>
    </form>
  );
}
