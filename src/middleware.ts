import { NextResponse, type NextRequest } from "next/server";

// Only checks that a session cookie exists. The API validates it, and the
// client redirects on a 401 if the session turns out to be stale.
export function middleware(request: NextRequest) {
  if (request.cookies.has("ca_session")) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/auth";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*"],
};
