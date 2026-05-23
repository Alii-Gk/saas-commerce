import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/schemas";
import { slugify } from "@/lib/utils";

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
  });

  // Auto-provision a store for merchants
  if (role === "MERCHANT") {
    let sub = slugify(name) || `shop-${user.id.slice(0, 6)}`;
    let i = 0;
    while (await prisma.store.findUnique({ where: { subdomain: sub } })) {
      i += 1;
      sub = `${slugify(name) || "shop"}-${i}`;
    }
    await prisma.store.create({
      data: { name: `${name}'s Shop`, subdomain: sub, ownerId: user.id },
    });
  }

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
}
