import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search");
    const grade = searchParams.get("grade");
    const semester = searchParams.get("semester");
    const status = searchParams.get("status");

    // 필터 조건 동적 구성
    const where: any = {};

    if (search) {
      where.title = {
        contains: search,
      };
    }

    if (grade && grade !== "ALL") {
      where.grade = grade;
    }

    if (semester && semester !== "ALL") {
      where.semester = semester;
    }

    if (status && status !== "ALL") {
      where.status = status;
    }

    // 시험기간 모드 여부 확인
    const settings = await prisma.systemSetting.findMany({
      where: { key: { in: ["exam_mode_manual", "exam_start", "exam_end"] } },
    });
    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    const todayStr = new Date().toISOString().split("T")[0];
    const examModeManual = settingsMap["exam_mode_manual"] === "true";
    const examStart = settingsMap["exam_start"] || "";
    const examEnd = settingsMap["exam_end"] || "";
    const isPeriodExam =
      Boolean(examStart && examEnd) &&
      todayStr >= examStart &&
      todayStr <= examEnd;
    const isExamMode = examModeManual || isPeriodExam;

    const books = await prisma.book.findMany({
      where,
      include: {
        reservations: {
          orderBy: {
            queueOrder: "asc",
          },
        },
        rentals: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    // 시험기간 모드일 때 예약자 명단을 빈 배열로 마스킹 (DB 데이터 보존)
    const maskedBooks = isExamMode
      ? books.map((book) => ({ ...book, reservations: [] }))
      : books;

    return NextResponse.json({ success: true, data: maskedBooks });
  } catch (error: any) {
    console.error("GET /api/books Error:", error);
    return NextResponse.json(
      { success: false, error: "도서 목록을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
