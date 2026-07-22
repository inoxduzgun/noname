import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/** /admin altındaki tüm sayfalar ADMIN rolü gerektirir */
export async function middleware(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  if (!token || token.role !== "ADMIN") {
    const url = new URL("/giris", req.url);
    url.searchParams.set("yonlendir", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
