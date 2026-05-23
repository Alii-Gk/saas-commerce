import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["MERCHANT", "CUSTOMER"]).default("CUSTOMER"),
});

export const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  price: z.coerce.number().int().nonnegative(),
  stock: z.coerce.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
  categoryIds: z.array(z.string()).optional(),
  images: z.array(z.string().url()).optional(),
  variants: z
    .array(
      z.object({
        size: z.string().optional(),
        color: z.string().optional(),
        sku: z.string().optional(),
        stock: z.coerce.number().int().nonnegative().default(0),
        priceDiff: z.coerce.number().int().default(0),
      })
    )
    .optional(),
});

export const orderCreateSchema = z.object({
  storeId: z.string(),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.coerce.number().int().positive(),
      variant: z.string().optional(),
    })
  ).min(1),
  shippingAddress: z.object({
    fullName: z.string(),
    phone: z.string(),
    country: z.string(),
    city: z.string(),
    postalCode: z.string(),
    street: z.string(),
  }),
  provider: z.enum(["ZARINPAL", "STRIPE"]),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
});

export const storeSchema = z.object({
  name: z.string().min(2),
  subdomain: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]).optional(),
});
