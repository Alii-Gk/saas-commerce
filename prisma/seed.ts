import { PrismaClient, Role, Plan } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const adminHash = await bcrypt.hash("admin123", 10);
  const merchantHash = await bcrypt.hash("merchant123", 10);
  const customerHash = await bcrypt.hash("customer123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Site Admin",
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const merchant = await prisma.user.upsert({
    where: { email: "merchant@example.com" },
    update: {},
    create: {
      email: "merchant@example.com",
      name: "Demo Merchant",
      passwordHash: merchantHash,
      role: Role.MERCHANT,
    },
  });

  await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      name: "Demo Customer",
      passwordHash: customerHash,
      role: Role.CUSTOMER,
    },
  });

  const store = await prisma.store.upsert({
    where: { subdomain: "demo" },
    update: {},
    create: {
      name: "Demo Shop",
      subdomain: "demo",
      description: "فروشگاه نمونه برای دموی پلتفرم",
      ownerId: merchant.id,
      plan: Plan.PRO,
    },
  });

  const cats = await Promise.all(
    [
      { name: "پوشاک", slug: "clothing" },
      { name: "الکترونیک", slug: "electronics" },
      { name: "خانه و آشپزخانه", slug: "home" },
    ].map((c) =>
      prisma.category.upsert({
        where: { storeId_slug: { storeId: store.id, slug: c.slug } },
        update: {},
        create: { ...c, storeId: store.id },
      })
    )
  );

  const products = [
    {
      slug: "tshirt-classic",
      name: "تی‌شرت کلاسیک",
      description: "تی‌شرت نخی با کیفیت بالا",
      price: 450000,
      stock: 50,
      cat: cats[0].id,
      img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    },
    {
      slug: "wireless-headphones",
      name: "هدفون بی‌سیم",
      description: "هدفون بلوتوثی با کیفیت صدای بالا",
      price: 2800000,
      stock: 25,
      cat: cats[1].id,
      img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    },
    {
      slug: "smart-watch",
      name: "ساعت هوشمند",
      description: "ساعت هوشمند ضد آب با نمایشگر AMOLED",
      price: 5200000,
      stock: 15,
      cat: cats[1].id,
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    },
    {
      slug: "ceramic-mug",
      name: "ماگ سرامیکی",
      description: "ماگ سرامیکی ۳۵۰ میلی‌لیتری",
      price: 180000,
      stock: 100,
      cat: cats[2].id,
      img: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600",
    },
    {
      slug: "denim-jacket",
      name: "ژاکت جین",
      description: "ژاکت جین مردانه",
      price: 1200000,
      stock: 30,
      cat: cats[0].id,
      img: "https://images.unsplash.com/photo-1559551409-dadc959f76b8?w=600",
    },
    {
      slug: "desk-lamp",
      name: "چراغ مطالعه LED",
      description: "چراغ رومیزی LED قابل تنظیم",
      price: 680000,
      stock: 40,
      cat: cats[2].id,
      img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600",
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { storeId_slug: { storeId: store.id, slug: p.slug } },
      update: {},
      create: {
        storeId: store.id,
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        categories: { connect: [{ id: p.cat }] },
        images: { create: [{ url: p.img, position: 0 }] },
        variants: {
          create: [
            { size: "S", color: "Black", stock: 10 },
            { size: "M", color: "Black", stock: 15 },
            { size: "L", color: "White", stock: 10 },
          ],
        },
      },
    });
  }

  console.log("✅ Seeded:", { admin: admin.email, merchant: merchant.email, store: store.subdomain });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
