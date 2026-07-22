import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "로그아웃 되었습니다.",
  });

  // 쿠키 만료 삭제
  response.cookies.set({
    name: "admin_token",
    value: "",
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  return response;
}
