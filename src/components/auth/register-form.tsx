"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "MERCHANT" as "MERCHANT" | "CUSTOMER" });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      setLoading(false);
      const err = await res.json().catch(() => ({}));
      toast.error(typeof err.error === "string" ? err.error : "خطا در ثبت‌نام");
      return;
    }
    await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setLoading(false);
    toast.success("ثبت‌نام موفق");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ثبت‌نام</CardTitle>
        <CardDescription>یک حساب جدید بسازید</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label className="mb-1 block">نام</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">ایمیل</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">رمز عبور</Label>
            <Input type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1 block">نوع حساب</Label>
            <select
              className="w-full h-10 border rounded-md px-2 bg-background"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as "MERCHANT" | "CUSTOMER" })}
            >
              <option value="MERCHANT">فروشنده (با فروشگاه)</option>
              <option value="CUSTOMER">خریدار</option>
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "..." : "ثبت‌نام"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            حساب دارید؟{" "}
            <Link href="/login" className="text-primary underline">ورود</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
