import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Package, ShoppingBag, BarChart3, Store, Users } from "lucide-react";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = session.user.role;
  if (role !== "MERCHANT" && role !== "ADMIN") redirect("/");

  const merchantLinks = [
    { href: "/dashboard", label: "خلاصه", icon: LayoutDashboard },
    { href: "/dashboard/products", label: "محصولات", icon: Package },
    { href: "/dashboard/orders", label: "سفارش‌ها", icon: ShoppingBag },
    { href: "/dashboard/analytics", label: "آنالیتیکس", icon: BarChart3 },
    { href: "/dashboard/store", label: "تنظیمات فروشگاه", icon: Store },
  ];
  const adminLinks = [{ href: "/admin", label: "پنل مدیر", icon: Users }];

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 border-e bg-muted/30 p-4 hidden md:flex flex-col">
        <Link href="/" className="font-bold text-lg mb-6">SaaS Commerce</Link>
        <nav className="space-y-1 flex-1">
          {merchantLinks.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-2 px-3 py-2 rounded hover:bg-accent">
              <l.icon className="w-4 h-4" />
              {l.label}
            </Link>
          ))}
          {role === "ADMIN" && adminLinks.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-2 px-3 py-2 rounded hover:bg-accent">
              <l.icon className="w-4 h-4" />
              {l.label}
            </Link>
          ))}
        </nav>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
          <Button type="submit" variant="outline" className="w-full">خروج</Button>
        </form>
        <p className="text-xs text-muted-foreground mt-3 text-center">{session.user.email}</p>
      </aside>
      <main className="flex-1 p-6 overflow-x-auto">{children}</main>
    </div>
  );
}
