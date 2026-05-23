import { NextResponse } from "next/server";
import Stripe from "stripe";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const stripeKey = process.env.STRIPE_SECRET_KEY;

export async function POST(req: Request) {
  if (!stripeKey) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderId } = (await req.json()) as { orderId: string };
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } },
  });
  if (!order || order.customerId !== session.user.id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const stripe = new Stripe(stripeKey);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: order.items.map((it) => ({
      price_data: {
        currency: "usd",
        product_data: { name: it.product.name },
        unit_amount: Math.max(50, Math.round(it.price / 100)),
      },
      quantity: it.quantity,
    })),
    success_url: `${appUrl}/checkout/success?orderId=${order.id}`,
    cancel_url: `${appUrl}/checkout/failed`,
    metadata: { orderId: order.id },
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      provider: "STRIPE",
      status: "PENDING",
      amount: order.total,
      currency: "USD",
      reference: checkout.id,
    },
  });

  return NextResponse.json({ url: checkout.url });
}
