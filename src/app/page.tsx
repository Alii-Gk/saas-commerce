import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container flex justify-between items-center h-16">
          <Link href="/" className="font-bold text-lg">SaaS Commerce</Link>
          <nav className="flex gap-2">
            <Button asChild variant="ghost"><Link href="/login">ورود</Link></Button>
            <Button asChild><Link href="/register">شروع رایگان</Link></Button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container py-20 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          پلتفرم چندفروشگاهی برای کسب‌وکارها
        </h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          فروشگاه آنلاین خود را با ساب‌دامین اختصاصی، پرداخت زرین‌پال و Stripe، و پنل مدیریت کامل راه‌اندازی کنید.
        </p>
        <div className="flex gap-3 justify-center">
          <Button asChild size="lg"><Link href="/register">ایجاد فروشگاه</Link></Button>
          <Button asChild variant="outline" size="lg">
            <a href="http://demo.localhost:3000">مشاهده دمو</a>
          </Button>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          ادمین: admin@example.com / admin123 · فروشنده: merchant@example.com / merchant123
        </p>
      </main>
    </div>
  );
}
