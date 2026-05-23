import { NextResponse } from "next/server";
import Papa from "papaparse";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

type CsvRow = {
  name?: string;
  slug?: string;
  price?: string;
  stock?: string;
  description?: string;
  images?: string;
  category?: string;
};

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return NextResponse.json({ error: "No store" }, { status: 404 });

  const text = await req.text();
  const result = Papa.parse<CsvRow>(text, { header: true, skipEmptyLines: true });
  if (result.errors.length) return NextResponse.json({ error: result.errors }, { status: 400 });

  const created: string[] = [];
  for (const row of result.data) {
    if (!row.name || !row.price) continue;
    const slug = row.slug?.trim() || slugify(row.name);
    const images = (row.images || "")
      .split(";")
      .map((u) => u.trim())
      .filter(Boolean);
    let categoryConnect: { id: string }[] | undefined;
    if (row.category) {
      const cat = await prisma.category.upsert({
        where: { storeId_slug: { storeId: store.id, slug: slugify(row.category) } },
        update: {},
        create: { storeId: store.id, name: row.category, slug: slugify(row.category) },
      });
      categoryConnect = [{ id: cat.id }];
    }
    try {
      const p = await prisma.product.create({
        data: {
          storeId: store.id,
          name: row.name,
          slug,
          description: row.description || null,
          price: parseInt(row.price, 10) || 0,
          stock: parseInt(row.stock || "0", 10) || 0,
          categories: categoryConnect ? { connect: categoryConnect } : undefined,
          images: images.length ? { create: images.map((url, i) => ({ url, position: i })) } : undefined,
        },
      });
      created.push(p.id);
    } catch {
      // skip duplicates
    }
  }
  return NextResponse.json({ created: created.length });
}
