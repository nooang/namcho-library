import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { success: false, error: "비밀번호를 입력해주세요." },
        { status: 400 }
      );
    }

    // DB에서 관리자 비밀번호 조회
    const adminPasswordSetting = await prisma.systemSetting.findUnique({
      where: { key: "admin_password" },
    });

    const validPassword = adminPasswordSetting ? adminPasswordSetting.value : "admin123";

    if (password !== validPassword) {
      return NextResponse.json(
        { success: false, error: "비밀번호가 일치하지 않습니다." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "관리자 인증에 성공했습니다.",
    });

    // httpOnly 쿠키 설정
    response.cookies.set({
      name: "admin_token",
      value: "namcho_admin_authenticated_session",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7일 유지
    });

    return response;
  } catch (error: any) {
    console.error("POST /api/admin/login Error:", error);
    return NextResponse.json(
      { success: false, error: "로그인 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
