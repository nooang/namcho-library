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

    // 필터 조건 동적 동구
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

    return NextResponse.json({ success: true, data: books });
  } catch (error: any) {
    console.error("GET /api/books Error:", error);
    return NextResponse.json(
      { success: false, error: "도서 목록을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
