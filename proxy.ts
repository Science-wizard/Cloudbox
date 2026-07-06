import { NextRequest, NextResponse } from "next/server";
import { expectedSessionToken, SESSION_COOKIE } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token === expectedSessionToken()) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith("/api/files")) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/drive/:path*", "/api/files/:path*"],
};
