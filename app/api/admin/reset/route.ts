import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await prisma.$transaction([
      // 1. 모든 예약 대기열 삭제
      prisma.reservation.deleteMany(),

      // 2. 모든 도서 대출 상태 초기화 (AVAILABLE 복원)
      prisma.book.updateMany({
        data: {
          status: "AVAILABLE",
          borrower: null,
          rentDate: null,
          dueDate: null,
          holdUntil: null,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message:
        "전체 초기화가 완료되었습니다. 모든 대출/예약 상태가 초기화되었습니다.",
    });
  } catch (error: any) {
    console.error("POST /api/admin/reset Error:", error);
    return NextResponse.json(
      { success: false, error: "초기화 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
