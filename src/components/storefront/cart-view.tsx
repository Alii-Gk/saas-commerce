"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { formatIRR } from "@/lib/utils";

export function CartView({ subdomain }: { subdomain: string }) {
  const items = useCart((s) => s.itemsFor(subdomain));
  const total = useCart((s) => s.totalFor(subdomain));
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-4">سبد خرید شما خالی است</p>
        <Button asChild>
          <Link href="/products">مشاهده محصولات</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-6">
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={`${it.productId}-${it.variant ?? ""}`} className="flex items-center gap-4 border rounded-lg p-3">
            {it.image && (
              <div className="w-20 h-20 relative bg-muted rounded">
                <Image src={it.image} alt={it.name} fill className="object-cover rounded" sizes="80px" />
              </div>
            )}
            <div className="flex-1">
              <h3 className="font-medium">{it.name}</h3>
              {it.variant && <p className="text-xs text-muted-foreground">{it.variant}</p>}
              <p className="text-sm text-primary mt-1">{formatIRR(it.price)}</p>
            </div>
            <div className="flex items-center border rounded-md">
              <button className="px-2 py-1" onClick={() => setQty(it.productId, it.quantity - 1, it.variant)}>-</button>
              <span className="px-3">{it.quantity}</span>
              <button className="px-2 py-1" onClick={() => setQty(it.productId, it.quantity + 1, it.variant)}>+</button>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(it.productId, it.variant)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </li>
        ))}
      </ul>
      <aside className="border rounded-lg p-4 h-fit space-y-3">
        <div className="flex justify-between font-semibold">
          <span>جمع کل</span>
          <span>{formatIRR(total)}</span>
        </div>
        <Button asChild className="w-full" size="lg">
          <Link href="/checkout">ادامه و پرداخت</Link>
        </Button>
      </aside>
    </div>
  );
}
