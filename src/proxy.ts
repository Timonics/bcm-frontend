import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicRoutes = ["/", "/login", "/verify-otp", "/welcome"];

const isPublicPath = (path: string) => {
  return (
    publicRoutes.some((route) => path === route) ||
    path.startsWith("/_next") ||
    path.includes(".")
  );
};

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Allow public routes and assets
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // ✅ Special bypass for freshly logged-in users
  if (searchParams.has("fresh_login")) {
    // Remove the parameter to clean the URL
    const url = request.nextUrl.clone();
    url.searchParams.delete("fresh_login");
    return NextResponse.redirect(url);
  }

  // Normal cookie check
  const sessionCookie = request.cookies.get("bcm_access_token")?.value;
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|backend).*)",
  ],
};
