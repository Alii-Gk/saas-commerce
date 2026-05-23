import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const ZP_BASE =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/request.json"
    : "https://api.zarinpal.com/pg/v4/payment/request.json";

const ZP_REDIRECT =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/StartPay"
    : "https://www.zarinpal.com/pg/StartPay";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { orderId } = (await req.json()) as { orderId: string };

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.customerId !== session.user.id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/zarinpal/verify?orderId=${order.id}`;
  const payload = {
    merchant_id: process.env.ZARINPAL_MERCHANT_ID,
    amount: Math.max(1000, Math.floor(order.total)),
    currency: "IRR",
    description: `Order ${order.id}`,
    callback_url: callbackUrl,
    metadata: { email: session.user.email || "" },
  };

  try {
    const res = await fetch(ZP_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    const authority = data?.data?.authority as string | undefined;
    if (!authority) {
      return NextResponse.json({ error: "ZarinPal request failed", details: data }, { status: 502 });
    }
    await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: "ZARINPAL",
        status: "PENDING",
        amount: order.total,
        currency: "IRR",
        reference: authority,
      },
    });
    return NextResponse.json({ url: `${ZP_REDIRECT}/${authority}`, authority });
  } catch (e) {
    return NextResponse.json({ error: "ZarinPal connection failed", message: (e as Error).message }, { status: 502 });
  }
}
