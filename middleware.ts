import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref || !/^ref_[a-f0-9]{8,16}$/.test(ref)) return NextResponse.next();
  const response = NextResponse.next();
  response.cookies.set("floika_ref", ref, { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico|icon.svg).*)"],
};
