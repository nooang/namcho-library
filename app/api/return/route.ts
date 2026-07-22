import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
    const todayStr = formatDate(today);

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

    if (book.status !== "RENTED") {
      return NextResponse.json(
        { success: false, error: "현재 대출 중인 도서만 반납 처리할 수 있습니다." },
        { status: 400 }
      );
    }

    // 2. 1순위 예약자 탐색 및 대기/개방 분기 연산
    const nextReservation = book.reservations.find((r) => r.queueOrder === 1);
    const holdUntilStr = formatDate(addDays(today, 2)); // 오늘 포함 3일간 보호

    await prisma.$transaction(async (tx) => {
      // 2-1. RentalLog 대여 기록 반납 완료 처리
      const activeLog = await tx.rentalLog.findFirst({
        where: {
          bookId: book.id,
          returnedAt: "-",
        },
        orderBy: { id: "desc" },
      });

      if (activeLog) {
        await tx.rentalLog.update({
          where: { id: activeLog.id },
          data: { returnedAt: todayStr },
        });
      }

      // 2-2. 예약자가 있는 경우 ➔ HOLDING (대기)
      if (nextReservation) {
        // 1순위 예약 데이터 삭제
        await tx.reservation.delete({
          where: { id: nextReservation.id },
        });

        // remaining 예약 대기자 queueOrder 1씩 당김
        const remainingReservations = book.reservations.filter(
          (r) => r.id !== nextReservation.id
        );

        for (let i = 0; i < remainingReservations.length; i++) {
          await tx.reservation.update({
            where: { id: remainingReservations[i].id },
            data: { queueOrder: i + 1 },
          });
        }

        // 도서 상태 update ➔ HOLDING
        await tx.book.update({
          where: { id: book.id },
          data: {
            status: "HOLDING",
            borrower: nextReservation.userName,
            rentDate: null,
            dueDate: null,
            holdUntil: holdUntilStr,
          },
        });
      } else {
        // 2-3. 예약자가 없는 경우 ➔ AVAILABLE (대출가능)
        await tx.book.update({
          where: { id: book.id },
          data: {
            status: "AVAILABLE",
            borrower: null,
            rentDate: null,
            dueDate: null,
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
    console.error("POST /api/return Error:", error);
    return NextResponse.json(
      { success: false, error: "반납 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
