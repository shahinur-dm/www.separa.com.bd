import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createNextIntlPluginSafe();

function createNextIntlPluginSafe() {
  return createMiddleware(routing);
}

export default function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const localizedAdminMatch = pathname.match(/^\/(en|bn)(\/admin(?:\/.*)?)$/);
  if (localizedAdminMatch) {
    const targetPath = `${localizedAdminMatch[2]}${search}`;
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || request.nextUrl.protocol.replace(":", "") || "https";
    const targetUrl = host ? new URL(targetPath, `${proto}://${host}`) : new URL(targetPath, request.url);
    return NextResponse.redirect(targetUrl);
  }

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/site.webmanifest" ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/favicon-") ||
    pathname.startsWith("/apple-touch-icon") ||
    pathname.startsWith("/icon-")
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|admin|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
