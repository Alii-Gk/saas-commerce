import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIRR } from "@/lib/utils";

export default async function StoreHome({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const store = await prisma.store.findUnique({
    where: { subdomain },
    include: {
      products: {
        where: { active: true },
        take: 6,
        include: { images: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!store) notFound();

  return (
    <div className="space-y-12">
      <section className="text-center py-16 bg-gradient-to-b from-muted/50 to-background rounded-lg">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{store.name}</h1>
        {store.description && <p className="text-muted-foreground max-w-xl mx-auto">{store.description}</p>}
        <Button asChild size="lg" className="mt-6">
          <Link href="/products">مشاهده محصولات</Link>
        </Button>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6">محصولات منتخب</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {store.products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`}>
              <Card className="overflow-hidden hover:shadow-lg transition">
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
      </section>
    </div>
  );
}
