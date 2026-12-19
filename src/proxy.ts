import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLocale, negotiateLocale } from "@/i18n/config";

// Sends locale-less paths ("/", "/build") to the visitor's language.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1] ?? "";
  if (isLocale(firstSegment)) return;

  const locale = negotiateLocale(request.headers.get("accept-language"));
  request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals and any path with a file extension (favicon, images, fonts).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
