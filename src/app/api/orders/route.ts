import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { orderCreateSchema, orderStatusSchema } from "@/lib/schemas";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");

  const where =
    session.user.role === "ADMIN"
      ? storeId
        ? { storeId }
        : {}
      : session.user.role === "MERCHANT"
      ? { store: { ownerId: session.user.id } }
      : { customerId: session.user.id };

  const orders = await prisma.order.findMany({
    where,
    include: { items: { include: { product: true } }, payments: true, customer: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = orderCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { storeId, items, shippingAddress } = parsed.data;

  const order = await prisma.$transaction(async (tx) => {
    let total = 0;
    const orderItems: { productId: string; quantity: number; price: number; variant?: string }[] = [];
    for (const it of items) {
      const product = await tx.product.findFirst({ where: { id: it.productId, storeId } });
      if (!product) throw new Error(`Product ${it.productId} not found`);
      if (product.stock < it.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: it.quantity } } });
      total += product.price * it.quantity;
      orderItems.push({ productId: product.id, quantity: it.quantity, price: product.price, variant: it.variant });
    }
    return tx.order.create({
      data: {
        storeId,
        customerId: session.user.id,
        total,
        shippingAddress,
        items: { create: orderItems },
      },
      include: { items: true },
    });
  });

  return NextResponse.json(order, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { id, ...rest } = body as { id: string };
  const parsed = orderStatusSchema.safeParse(rest);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const order = await prisma.order.findUnique({ where: { id }, include: { store: true } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.user.role !== "ADMIN" && order.store.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: parsed.data.status,
      paidAt: parsed.data.status === "PAID" ? new Date() : order.paidAt,
    },
  });
  return NextResponse.json(updated);
}
