import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 border-e bg-muted/30 p-4 hidden md:flex flex-col">
        <Link href="/" className="font-bold text-lg mb-6">Admin Panel</Link>
        <nav className="space-y-1 flex-1">
          <Link href="/admin" className="block px-3 py-2 rounded hover:bg-accent">خلاصه</Link>
          <Link href="/admin/users" className="block px-3 py-2 rounded hover:bg-accent">کاربران</Link>
          <Link href="/admin/stores" className="block px-3 py-2 rounded hover:bg-accent">فروشگاه‌ها</Link>
          <Link href="/dashboard" className="block px-3 py-2 rounded hover:bg-accent">داشبورد فروشنده</Link>
        </nav>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
          <Button type="submit" variant="outline" className="w-full">خروج</Button>
        </form>
      </aside>
      <main className="flex-1 p-6 overflow-x-auto">{children}</main>
    </div>
  );
}
