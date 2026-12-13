import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ART = new Set([
  "/cast/gold-god.webp",
  "/cast/forest-warden.webp",
  "/cast/fox-ears.webp",
  "/scenes/hero.webp",
  "/scenes/sky.webp",
]);

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if ((path.startsWith("/cast/") || path.startsWith("/scenes/")) && !PUBLIC_ART.has(path)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref || !/^ref_[a-f0-9]{8,16}$/.test(ref)) return NextResponse.next();
  const response = NextResponse.next();
  response.cookies.set("floika_ref", ref, { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico|icon.svg).*)"],
};
