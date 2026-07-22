import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookId, userName } = body;

    if (!bookId || !userName || typeof userName !== "string" || !userName.trim()) {
      return NextResponse.json(
        { success: false, error: "도서 ID와 예약자 성명을 정확히 입력해주세요." },
        { status: 400 }
      );
    }

    const book = await prisma.book.findUnique({
      where: { id: Number(bookId) },
      include: {
        reservations: {
          orderBy: { queueOrder: "asc" },
        },
      },
    });

    if (!book) {
      return NextResponse.json(
        { success: false, error: "해당 도서를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (book.status === "AVAILABLE") {
      return NextResponse.json(
        { success: false, error: "현재 대출 가능한 도서입니다. 바로 대출 신청을 이용해주세요." },
        { status: 400 }
      );
    }

    // 중복 예약 확인
    const alreadyReserved = book.reservations.some(
      (r) => r.userName === userName.trim()
    );

    if (alreadyReserved) {
      return NextResponse.json(
        { success: false, error: "이미 해당 도서에 예약 신청이 등록되어 있습니다." },
        { status: 400 }
      );
    }

    // 현재 대출자가 본인인 경우 예약 불가
    if (book.borrower === userName.trim()) {
      return NextResponse.json(
        { success: false, error: "본인이 현재 대출/대기 중인 도서에는 예약 신청을 할 수 없습니다." },
        { status: 400 }
      );
    }

    const nextOrder = book.reservations.length + 1;

    const reservation = await prisma.reservation.create({
      data: {
        bookId: book.id,
        userName: userName.trim(),
        queueOrder: nextOrder,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: reservation.id,
        bookId: book.id,
        userName: reservation.userName,
        queueOrder: reservation.queueOrder,
      },
    });
  } catch (error: any) {
    console.error("POST /api/reserve Error:", error);
    return NextResponse.json(
      { success: false, error: "예약 신청 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
