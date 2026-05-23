import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getLocale, getMessages } from "next-intl/server";
import { isRTL } from "@/i18n/request";

export const metadata: Metadata = {
  title: "SaaS Commerce",
  description: "Multi-tenant e-commerce platform",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  const dir = isRTL(locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers locale={locale} messages={messages}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
