import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center text-center p-4">
      <div>
        <h1 className="text-6xl font-bold">404</h1>
        <p className="text-muted-foreground mt-2 mb-6">صفحه یافت نشد</p>
        <Button asChild><Link href="/">بازگشت</Link></Button>
      </div>
    </div>
  );
}
