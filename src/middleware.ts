import { NextRequest, NextResponse } from "next/server";
import { extractSubdomain } from "@/lib/tenant";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const host = req.headers.get("host");
  const subdomain = extractSubdomain(host);

  // Skip Next internals and api routes for subdomain rewriting
  const path = url.pathname;
  if (
    path.startsWith("/_next") ||
    path.startsWith("/api") ||
    path.startsWith("/_sites") ||
    path.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  if (subdomain) {
    // Rewrite to the tenant route group
    const newUrl = new URL(`/_sites/${subdomain}${path === "/" ? "" : path}`, url);
    newUrl.search = url.search;
    return NextResponse.rewrite(newUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
