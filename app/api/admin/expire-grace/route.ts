import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookId } = body;

    if (!bookId) {
      return NextResponse.json(
        { success: false, error: "도서 ID가 필요합니다." },
        { status: 400 }
      );
    }

    const today = new Date();
    const holdUntilStr = formatDate(addDays(today, 2));

    // 1. 도서 및 상태 확인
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

    if (book.status !== "HOLDING") {
      return NextResponse.json(
        { success: false, error: "현재 예약 대기 중인(HOLDING) 도서만 대기 만료 처리가 가능합니다." },
        { status: 400 }
      );
    }

    // 2. 다음 대기 예약자 탐색
    const nextReservation = book.reservations.find((r) => r.queueOrder === 1);

    await prisma.$transaction(async (tx) => {
      if (nextReservation) {
        // 2-1. 다음 대기자가 있는 경우: 대기 승계 (HOLDING 유지 및 다음 대상자로 승계)
        await tx.reservation.delete({
          where: { id: nextReservation.id },
        });

        const remainingReservations = book.reservations.filter(
          (r) => r.id !== nextReservation.id
        );

        for (let i = 0; i < remainingReservations.length; i++) {
          await tx.reservation.update({
            where: { id: remainingReservations[i].id },
            data: { queueOrder: i + 1 },
          });
        }

        await tx.book.update({
          where: { id: book.id },
          data: {
            status: "HOLDING",
            borrower: nextReservation.userName,
            holdUntil: holdUntilStr,
          },
        });
      } else {
        // 2-2. 대기자가 없는 경우: 대출가능(AVAILABLE) 상태로 오픈
        await tx.book.update({
          where: { id: book.id },
          data: {
            status: "AVAILABLE",
            borrower: null,
            holdUntil: null,
          },
        });
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        bookId: book.id,
        status: nextReservation ? "HOLDING" : "AVAILABLE",
        nextBorrower: nextReservation ? nextReservation.userName : null,
        holdUntil: nextReservation ? holdUntilStr : null,
      },
    });
  } catch (error: any) {
    console.error("POST /api/admin/expire-grace Error:", error);
    return NextResponse.json(
      { success: false, error: "대기 만료 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
