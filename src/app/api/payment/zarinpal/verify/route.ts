import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ZP_VERIFY =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
    : "https://api.zarinpal.com/pg/v4/payment/verify.json";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const orderId = searchParams.get("orderId");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!authority || !orderId) {
    return NextResponse.redirect(`${appUrl}/checkout/failed`);
  }
  if (status !== "OK") {
    await prisma.payment.updateMany({ where: { reference: authority }, data: { status: "FAILED" } });
    return NextResponse.redirect(`${appUrl}/checkout/failed`);
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return NextResponse.redirect(`${appUrl}/checkout/failed`);

  try {
    const res = await fetch(ZP_VERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        merchant_id: process.env.ZARINPAL_MERCHANT_ID,
        amount: Math.max(1000, Math.floor(order.total)),
        authority,
      }),
    });
    const data = await res.json();
    const code = data?.data?.code;
    if (code === 100 || code === 101) {
      await prisma.$transaction([
        prisma.payment.updateMany({
          where: { reference: authority },
          data: { status: "SUCCEEDED", rawData: data },
        }),
        prisma.order.update({
          where: { id: orderId },
          data: { status: "PAID", paidAt: new Date() },
        }),
      ]);
      return NextResponse.redirect(`${appUrl}/checkout/success?orderId=${orderId}`);
    }
    await prisma.payment.updateMany({ where: { reference: authority }, data: { status: "FAILED", rawData: data } });
    return NextResponse.redirect(`${appUrl}/checkout/failed`);
  } catch {
    return NextResponse.redirect(`${appUrl}/checkout/failed`);
  }
}
