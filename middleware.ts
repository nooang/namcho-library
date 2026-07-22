import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 관리자 인증 보호 경로 검사 (/api/admin/*)
  if (pathname.startsWith("/api/admin")) {
    // 로그인 및 로그아웃 경로는 검사에서 제외
    if (pathname === "/api/admin/login" || pathname === "/api/admin/logout") {
      return NextResponse.next();
    }

    const adminToken = request.cookies.get("admin_token");

    // 인증 쿠키가 없거나 값이 올바르지 않은 경우 401 차단
    if (!adminToken || adminToken.value !== "namcho_admin_authenticated_session") {
      return NextResponse.json(
        { success: false, error: "관리자 권한이 필요합니다. 먼저 로그인해주세요." },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
