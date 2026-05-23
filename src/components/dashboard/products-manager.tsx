"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatIRR, slugify } from "@/lib/utils";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  active: boolean;
  images: { id: string; url: string }[];
  categories: { id: string; name: string }[];
};

type Category = { id: string; name: string };

export function ProductsManager({
  initialProducts,
  categories,
}: {
  initialProducts: ProductRow[];
  categories: Category[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDelete = async (id: string) => {
    if (!confirm("حذف محصول؟")) return;
    const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("حذف شد");
      router.refresh();
    } else toast.error("خطا در حذف");
  };

  const onCsvUpload = async (file: File) => {
    const text = await file.text();
    const res = await fetch("/api/products/bulk", { method: "POST", body: text });
    const data = await res.json();
    if (res.ok) {
      toast.success(`${data.created} محصول افزوده شد`);
      router.refresh();
    } else toast.error("خطا در آپلود");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">محصولات</h1>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            hidden
            onChange={(e) => e.target.files?.[0] && onCsvUpload(e.target.files[0])}
          />
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload className="w-4 h-4 me-2" /> CSV
          </Button>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}>
                <Plus className="w-4 h-4 me-2" /> افزودن محصول
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editing ? "ویرایش" : "محصول جدید"}</DialogTitle>
              </DialogHeader>
              <ProductForm
                product={editing}
                categories={categories}
                onDone={() => { setOpen(false); setEditing(null); router.refresh(); }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>قیمت</TableHead>
            <TableHead>موجودی</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {initialProducts.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">محصولی نیست</TableCell></TableRow>
          ) : (
            initialProducts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{formatIRR(p.price)}</TableCell>
                <TableCell>{p.stock}</TableCell>
                <TableCell>{p.active ? <Badge variant="success">فعال</Badge> : <Badge variant="secondary">غیرفعال</Badge>}</TableCell>
                <TableCell className="text-end">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setOpen(true); }}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(p.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function ProductForm({
  product,
  categories,
  onDone,
}: {
  product: ProductRow | null;
  categories: Category[];
  onDone: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name || "",
    slug: product?.slug || "",
    description: "",
    price: product?.price || 0,
    stock: product?.stock || 0,
    active: product?.active ?? true,
    categoryIds: product?.categories.map((c) => c.id) || [],
    imagesText: product?.images.map((i) => i.url).join("\n") || "",
  });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const body = {
      ...form,
      slug: form.slug || slugify(form.name),
      images: form.imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    const method = product ? "PUT" : "POST";
    const payload = product ? { id: product.id, ...body } : body;
    const res = await fetch("/api/products", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setLoading(false);
    if (res.ok) { toast.success("ذخیره شد"); onDone(); }
    else toast.error("خطا در ذخیره");
  };

  return (
    <form onSubmit={submit} className="space-y-3 max-h-[70vh] overflow-y-auto">
      <div><Label>نام</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div><Label>اسلاگ (خالی = خودکار)</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label>قیمت (ریال)</Label><Input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} /></div>
        <div><Label>موجودی</Label><Input type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} /></div>
      </div>
      <div><Label>توضیحات</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
      <div>
        <Label>دسته‌بندی‌ها</Label>
        <select
          multiple
          value={form.categoryIds}
          onChange={(e) => setForm({ ...form, categoryIds: Array.from(e.target.selectedOptions).map((o) => o.value) })}
          className="w-full border rounded-md h-24 px-2 bg-background"
        >
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div><Label>URL تصاویر (هر خط یک URL)</Label><Textarea value={form.imagesText} onChange={(e) => setForm({ ...form, imagesText: e.target.value })} /></div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        فعال
      </label>
      <Button type="submit" disabled={loading} className="w-full">{loading ? "..." : "ذخیره"}</Button>
    </form>
  );
}
