import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

export const config = { api: { bodyParser: false } };

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!sig || !secret || !stripeKey) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  const stripe = new Stripe(stripeKey);
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch (e) {
    return NextResponse.json({ error: `Invalid signature: ${(e as Error).message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await prisma.$transaction([
        prisma.payment.updateMany({
          where: { reference: session.id },
          data: { status: "SUCCEEDED", rawData: session as unknown as object },
        }),
        prisma.order.update({ where: { id: orderId }, data: { status: "PAID", paidAt: new Date() } }),
      ]);
    }
  }

  return NextResponse.json({ received: true });
}
