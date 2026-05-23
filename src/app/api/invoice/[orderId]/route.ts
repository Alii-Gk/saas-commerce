import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, store: true, customer: true },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (
    session.user.role !== "ADMIN" &&
    order.customerId !== session.user.id &&
    order.store.ownerId !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { height } = page.getSize();

  let y = height - 50;
  page.drawText(`Invoice - ${order.store.name}`, { x: 50, y, size: 20, font: bold, color: rgb(0, 0, 0) });
  y -= 30;
  page.drawText(`Order ID: ${order.id}`, { x: 50, y, size: 10, font });
  y -= 15;
  page.drawText(`Customer: ${order.customer.email}`, { x: 50, y, size: 10, font });
  y -= 15;
  page.drawText(`Date: ${order.createdAt.toISOString().slice(0, 10)}`, { x: 50, y, size: 10, font });
  y -= 15;
  page.drawText(`Status: ${order.status}`, { x: 50, y, size: 10, font });
  y -= 30;
  page.drawText("Items:", { x: 50, y, size: 12, font: bold });
  y -= 20;
  for (const it of order.items) {
    const line = `${it.product.name}  x${it.quantity}   ${it.price * it.quantity} ${order.currency}`;
    page.drawText(line, { x: 50, y, size: 10, font });
    y -= 15;
  }
  y -= 10;
  page.drawText(`Total: ${order.total} ${order.currency}`, { x: 50, y, size: 14, font: bold });

  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${order.id}.pdf"`,
    },
  });
}
