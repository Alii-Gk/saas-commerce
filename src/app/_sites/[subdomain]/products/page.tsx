import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatIRR } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 12;

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ subdomain: string }>;
  searchParams: Promise<{ q?: string; category?: string; min?: string; max?: string; page?: string }>;
}) {
  const { subdomain } = await params;
  const sp = await searchParams;
  const store = await prisma.store.findUnique({
    where: { subdomain },
    include: { categories: true },
  });
  if (!store) notFound();

  const page = Math.max(1, parseInt(sp.page || "1", 10));
  const where: Record<string, unknown> = { storeId: store.id, active: true };
  if (sp.q) where.name = { contains: sp.q, mode: "insensitive" };
  if (sp.category) where.categories = { some: { slug: sp.category } };
  if (sp.min || sp.max) {
    const priceFilter: Record<string, number> = {};
    if (sp.min) priceFilter.gte = parseInt(sp.min, 10);
    if (sp.max) priceFilter.lte = parseInt(sp.max, 10);
    where.price = priceFilter;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: true },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid md:grid-cols-[260px_1fr] gap-6">
      <aside className="space-y-4">
        <form className="space-y-3">
          <div>
            <label className="text-sm font-medium block mb-1">جستجو</label>
            <Input name="q" defaultValue={sp.q} placeholder="نام محصول..." />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">دسته‌بندی</label>
            <select name="category" defaultValue={sp.category || ""} className="w-full h-10 border rounded-md px-2 bg-background">
              <option value="">همه</option>
              {store.categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input name="min" type="number" defaultValue={sp.min} placeholder="حداقل" />
            <Input name="max" type="number" defaultValue={sp.max} placeholder="حداکثر" />
          </div>
          <Button type="submit" className="w-full">اعمال فیلتر</Button>
        </form>
      </aside>
      <section>
        <p className="text-muted-foreground mb-4">{total} محصول</p>
        {products.length === 0 ? (
          <p className="text-center py-12 text-muted-foreground">محصولی یافت نشد</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="overflow-hidden hover:shadow-lg transition h-full">
                  {p.images[0] && (
                    <div className="aspect-square relative bg-muted">
                      <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="(max-width:768px) 50vw, 33vw" />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <h3 className="font-medium line-clamp-1">{p.name}</h3>
                    <p className="text-primary font-semibold mt-2">{formatIRR(p.price)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: pages }).map((_, i) => {
              const n = i + 1;
              const params = new URLSearchParams();
              if (sp.q) params.set("q", sp.q);
              if (sp.category) params.set("category", sp.category);
              if (sp.min) params.set("min", sp.min);
              if (sp.max) params.set("max", sp.max);
              params.set("page", String(n));
              return (
                <Link
                  key={n}
                  href={`?${params.toString()}`}
                  className={`px-3 py-1 rounded border ${n === page ? "bg-primary text-primary-foreground" : ""}`}
                >
                  {n}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
