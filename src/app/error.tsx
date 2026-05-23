"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen grid place-items-center text-center p-4">
      <div>
        <h1 className="text-2xl font-bold">خطایی رخ داد</h1>
        <p className="text-muted-foreground mt-2 mb-4 text-sm">{error.message}</p>
        <Button onClick={() => reset()}>تلاش مجدد</Button>
      </div>
    </div>
  );
}
