import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatIRR } from "@/lib/utils";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ subdomain: string; slug: string }>;
}) {
  const { subdomain, slug } = await params;
  const store = await prisma.store.findUnique({ where: { subdomain } });
  if (!store) notFound();

  const product = await prisma.product.findFirst({
    where: { storeId: store.id, slug, active: true },
    include: {
      images: true,
      variants: true,
      reviews: { include: { user: true }, orderBy: { createdAt: "desc" } },
      categories: true,
    },
  });
  if (!product) notFound();

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        {product.images[0] ? (
          <div className="aspect-square relative bg-muted rounded-lg overflow-hidden">
            <Image src={product.images[0].url} alt={product.name} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
          </div>
        ) : (
          <div className="aspect-square bg-muted rounded-lg" />
        )}
        <div className="grid grid-cols-4 gap-2 mt-2">
          {product.images.slice(1).map((img) => (
            <div key={img.id} className="aspect-square relative bg-muted rounded">
              <Image src={img.url} alt={img.alt || ""} fill className="object-cover" sizes="120px" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-2xl text-primary font-semibold">{formatIRR(product.price)}</p>
        {product.description && <p className="text-muted-foreground">{product.description}</p>}
        <p className="text-sm">موجودی: {product.stock}</p>
        <AddToCartButton
          product={{
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0]?.url,
            storeId: store.id,
            subdomain: store.subdomain,
          }}
          variants={product.variants}
        />
        {product.reviews.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold mb-3">نظرات</h2>
            <ul className="space-y-3">
              {product.reviews.map((r) => (
                <li key={r.id} className="border rounded-md p-3">
                  <p className="text-sm font-medium">{r.user.name || r.user.email}</p>
                  <p className="text-xs text-muted-foreground">امتیاز: {r.rating}/5</p>
                  {r.comment && <p className="text-sm mt-1">{r.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
