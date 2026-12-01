import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminConfigured, verifySession } from "@/lib/adminAuth";
import { ADMIN_PANEL } from "@/lib/adminPath";

// Gate the staff panel (except its login page) and every /api/admin call. The route handlers check the session again.
// The matcher below must list the same panel path as ADMIN_PANEL; Next reads that list as plain text.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/admin");
  if (pathname === `${ADMIN_PANEL}/login` || pathname === "/api/admin/login") return NextResponse.next();

  if (!adminConfigured()) {
    return isApi
      ? NextResponse.json({ error: "Admin login is not configured" }, { status: 503 })
      : new NextResponse("Admin login is not configured (set ADMIN_USERNAME and ADMIN_PASSWORD).", { status: 503 });
  }
  if (await verifySession(req.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = `${ADMIN_PANEL}/login`;
  url.search = pathname === ADMIN_PANEL ? "" : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/nkt-admin", "/nkt-admin/:path*", "/api/admin/:path*"],
};
