"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  variant?: string;
  storeId: string;
  subdomain: string;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: string, variant?: string) => void;
  setQty: (productId: string, qty: number, variant?: string) => void;
  clear: (subdomain?: string) => void;
  totalFor: (subdomain: string) => number;
  itemsFor: (subdomain: string) => CartItem[];
  countFor: (subdomain: string) => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const idx = s.items.findIndex(
            (i) => i.productId === item.productId && i.variant === item.variant && i.subdomain === item.subdomain
          );
          if (idx >= 0) {
            const next = [...s.items];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
            return { items: next };
          }
          return { items: [...s.items, item] };
        }),
      remove: (productId, variant) =>
        set((s) => ({ items: s.items.filter((i) => !(i.productId === productId && i.variant === variant)) })),
      setQty: (productId, qty, variant) =>
        set((s) => ({
          items: s.items
            .map((i) =>
              i.productId === productId && i.variant === variant ? { ...i, quantity: Math.max(0, qty) } : i
            )
            .filter((i) => i.quantity > 0),
        })),
      clear: (subdomain) =>
        set((s) => ({ items: subdomain ? s.items.filter((i) => i.subdomain !== subdomain) : [] })),
      totalFor: (subdomain) =>
        get().items.filter((i) => i.subdomain === subdomain).reduce((sum, i) => sum + i.price * i.quantity, 0),
      itemsFor: (subdomain) => get().items.filter((i) => i.subdomain === subdomain),
      countFor: (subdomain) =>
        get().items.filter((i) => i.subdomain === subdomain).reduce((s, i) => s + i.quantity, 0),
    }),
    {
      name: "saas-commerce-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
