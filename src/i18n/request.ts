import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

export const locales = ["fa", "en", "ar"] as const;
export const defaultLocale = "fa" as const;

export type Locale = (typeof locales)[number];

export function isRTL(locale: string) {
  return locale === "fa" || locale === "ar";
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const acceptLang = headerStore.get("accept-language") || "";
  const detected =
    cookieLocale && locales.includes(cookieLocale as Locale)
      ? cookieLocale
      : acceptLang.split(",").find((l) => locales.includes(l.split(";")[0].slice(0, 2) as Locale)) ||
        defaultLocale;

  const locale = (locales.includes(detected as Locale) ? detected : defaultLocale) as Locale;
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return { locale, messages };
});
