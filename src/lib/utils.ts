import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIRR(amount: number) {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ﷼";
}

export function formatCurrency(amount: number, currency = "IRR", locale = "fa-IR") {
  if (currency === "IRR") return formatIRR(amount);
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 100);
}

export function slugify(input: string) {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
