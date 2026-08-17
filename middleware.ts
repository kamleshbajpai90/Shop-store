import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "session";
const PROTECTED_PAGE_PREFIXES = ["/customers", "/products", "/purchases", "/admin"];
const PROTECTED_API_PREFIXES = ["/api/customers", "/api/products", "/api/purchases", "/api/admin"];

type Session = { sub: string; role: string; status: string };

async function verify(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(process.env.AUTH_SECRET)
    );
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verify(request.cookies.get(COOKIE_NAME)?.value);
  const isProtectedApi = PROTECTED_API_PREFIXES.some((p) => pathname.startsWith(p));
  const isProtectedPage = PROTECTED_PAGE_PREFIXES.some((p) => pathname.startsWith(p));
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");

  if (isProtectedApi) {
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (session.status !== "APPROVED")
      return NextResponse.json({ error: "Account not approved" }, { status: 403 });
    if (isAdminRoute && session.role !== "ADMIN")
      return NextResponse.json({ error: "Admins only" }, { status: 403 });
    return NextResponse.next();
  }

  if (pathname === "/") {
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
    if (session.status !== "APPROVED")
      return NextResponse.redirect(new URL("/pending-approval", request.url));
    return NextResponse.redirect(
      new URL(session.role === "ADMIN" ? "/admin" : "/customers", request.url)
    );
  }

  if (isProtectedPage) {
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
    if (session.status !== "APPROVED")
      return NextResponse.redirect(new URL("/pending-approval", request.url));
    if (isAdminRoute && session.role !== "ADMIN")
      return NextResponse.redirect(new URL("/customers", request.url));
    return NextResponse.next();
  }

  if ((pathname === "/login" || pathname === "/signup") && session?.status === "APPROVED") {
    return NextResponse.redirect(
      new URL(session.role === "ADMIN" ? "/admin" : "/customers", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/customers/:path*",
    "/products/:path*",
    "/purchases/:path*",
    "/admin/:path*",
    "/api/customers/:path*",
    "/api/products/:path*",
    "/api/purchases/:path*",
    "/api/admin/:path*",
  ],
};
