"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/store/cart";

type Variant = { id: string; size: string | null; color: string | null; stock: number };

export function AddToCartButton({
  product,
  variants,
}: {
  product: Omit<CartItem, "quantity" | "variant">;
  variants: Variant[];
}) {
  const add = useCart((s) => s.add);
  const [variantId, setVariantId] = useState<string | "">("");
  const [qty, setQty] = useState(1);

  const onAdd = () => {
    const v = variants.find((x) => x.id === variantId);
    const variantLabel = v ? `${v.size || ""}/${v.color || ""}`.replace(/^\/|\/$/g, "") : undefined;
    add({ ...product, quantity: qty, variant: variantLabel || undefined });
    toast.success("به سبد خرید افزوده شد");
  };

  return (
    <div className="space-y-3">
      {variants.length > 0 && (
        <div>
          <label className="text-sm font-medium block mb-1">انتخاب نوع</label>
          <select
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
            className="w-full h-10 border rounded-md px-2 bg-background"
          >
            <option value="">پیش‌فرض</option>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {[v.size, v.color].filter(Boolean).join(" / ")} — موجود: {v.stock}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="flex items-center border rounded-md">
          <button className="px-3 py-1" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
          <span className="px-4">{qty}</span>
          <button className="px-3 py-1" onClick={() => setQty((q) => q + 1)}>+</button>
        </div>
        <motion.div whileTap={{ scale: 0.95 }} className="flex-1">
          <Button className="w-full" size="lg" onClick={onAdd}>
            افزودن به سبد
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
