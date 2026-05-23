import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/schemas";

async function getMerchantStoreId() {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" as const, status: 401 };
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return { error: "No store" as const, status: 404 };
  return { storeId: store.id, role: session.user.role };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const products = await prisma.product.findMany({
    where: { storeId, active: true },
    include: { images: true, variants: true, categories: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const ctx = await getMerchantStoreId();
  if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const body = await req.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { categoryIds, images, variants, ...data } = parsed.data;

  const created = await prisma.product.create({
    data: {
      ...data,
      storeId: ctx.storeId,
      categories: categoryIds ? { connect: categoryIds.map((id) => ({ id })) } : undefined,
      images: images ? { create: images.map((url, i) => ({ url, position: i })) } : undefined,
      variants: variants ? { create: variants } : undefined,
    },
    include: { images: true, variants: true, categories: true },
  });
  return NextResponse.json(created, { status: 201 });
}

export async function PUT(req: Request) {
  const ctx = await getMerchantStoreId();
  if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const body = await req.json();
  const { id, ...rest } = body as { id: string } & Record<string, unknown>;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await prisma.product.findFirst({ where: { id, storeId: ctx.storeId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = productSchema.partial().safeParse(rest);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { categoryIds, images, variants, ...data } = parsed.data;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      ...(categoryIds && { categories: { set: categoryIds.map((cid) => ({ id: cid })) } }),
    },
    include: { images: true, variants: true, categories: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const ctx = await getMerchantStoreId();
  if ("error" in ctx) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await prisma.product.findFirst({ where: { id, storeId: ctx.storeId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
