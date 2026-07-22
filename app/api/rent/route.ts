import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// 날짜 포맷 유틸리티 (YYYY-MM-DD)
function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function subDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookId, borrowerName } = body;

    if (!bookId || !borrowerName || typeof borrowerName !== "string" || !borrowerName.trim()) {
      return NextResponse.json(
        { success: false, error: "도서 ID와 대출자 이름을 정확히 입력해주세요." },
        { status: 400 }
      );
    }

    const today = new Date();
    const todayStr = formatDate(today);

    // 1. 시험기간 시스템 설정 조회 및 대출 가능 여부 검증
    const settings = await prisma.systemSetting.findMany({
      where: {
        key: {
          in: ["exam_start", "exam_end", "exam_mode_manual"],
        },
      },
    });

    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    const examStart = settingsMap["exam_start"] || "";
    const examEnd = settingsMap["exam_end"] || "";
    const isManualExamMode = settingsMap["exam_mode_manual"] === "true";

    const isPeriodExamMode =
      Boolean(examStart && examEnd) &&
      todayStr >= examStart &&
      todayStr <= examEnd;

    if (isManualExamMode || isPeriodExamMode) {
      return NextResponse.json(
        {
          success: false,
          error: "현재 시험기간 모드가 활성화되어 있어 신규 대출이 차단되었습니다.",
        },
        { status: 403 }
      );
    }

    // 2. 도서 및 상태 검증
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

    if (book.status === "RENTED") {
      return NextResponse.json(
        { success: false, error: "이미 대출 중인 도서입니다." },
        { status: 400 }
      );
    }

    if (book.status === "HOLDING") {
      if (book.borrower !== borrowerName.trim()) {
        return NextResponse.json(
          {
            success: false,
            error: `현재 이 도서는 1순위 예약자(${book.borrower})를 위한 3일 대기 상태입니다.`,
          },
          { status: 403 }
        );
      }
    }

    // 3. 반납 예정일 연산 (기본 30일 vs 시험기간 겹침 단축)
    let defaultDueDate = addDays(today, 30);
    let finalDueDateStr = formatDate(defaultDueDate);

    if (examStart) {
      const examStartDate = new Date(examStart);
      // 대출 30일 후 반납예정일이 시험 시작일과 겹치거나 이후인 경우
      if (defaultDueDate >= examStartDate && today < examStartDate) {
        const cappedDueDate = subDays(examStartDate, 1);
        finalDueDateStr = formatDate(cappedDueDate);
      }
    }

    // 4. Prisma 트랜잭션 수행
    await prisma.$transaction(async (tx) => {
      // 대출자 본인의 기존 예약 데이터가 있다면 삭제 및 나머지 예약 순번 조정
      const userReservation = book.reservations.find(
        (r) => r.userName === borrowerName.trim()
      );

      if (userReservation) {
        await tx.reservation.delete({
          where: { id: userReservation.id },
        });

        // 후순위 대기자들의 queueOrder 1씩 차감
        const remainingReservations = book.reservations.filter(
          (r) => r.id !== userReservation.id
        );

        for (let i = 0; i < remainingReservations.length; i++) {
          await tx.reservation.update({
            where: { id: remainingReservations[i].id },
            data: { queueOrder: i + 1 },
          });
        }
      }

      // 도서 상태 update
      await tx.book.update({
        where: { id: book.id },
        data: {
          status: "RENTED",
          borrower: borrowerName.trim(),
          rentDate: todayStr,
          dueDate: finalDueDateStr,
          holdUntil: null,
        },
      });

      // 누적 대여 로그 생성
      await tx.rentalLog.create({
        data: {
          bookId: book.id,
          userName: borrowerName.trim(),
          rentedAt: todayStr,
          returnedAt: "-",
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: {
        bookId: book.id,
        borrower: borrowerName.trim(),
        rentDate: todayStr,
        dueDate: finalDueDateStr,
      },
    });
  } catch (error: any) {
    console.error("POST /api/rent Error:", error);
    return NextResponse.json(
      { success: false, error: "대출 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
