import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function StoreSettings() {
  const session = await auth();
  if (!session?.user) return null;
  const store = await prisma.store.findFirst({ where: { ownerId: session.user.id } });
  if (!store) return <p>فروشگاهی یافت نشد</p>;

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold">تنظیمات فروشگاه</h1>
      <Card>
        <CardHeader><CardTitle>{store.name}</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><b>ساب‌دامین:</b> {store.subdomain}.localhost:3000</p>
          <p><b>پلن:</b> {store.plan}</p>
          <p><b>توضیحات:</b> {store.description || "—"}</p>
          <p className="text-muted-foreground">
            برای تغییر تنظیمات از API <code>/api/store</code> استفاده کنید (در نسخه بعدی فرم اضافه می‌شود).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
