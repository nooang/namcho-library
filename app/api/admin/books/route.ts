import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// 1. [POST] 신규 도서 등록
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, grade, semester, imageUrl } = body;

    if (!title || !title.trim() || !grade || !semester) {
      return NextResponse.json(
        { success: false, error: "교재명, 학년, 학기 정보를 정확히 입력해주세요." },
        { status: 400 }
      );
    }

    const defaultImage = "/assets/book_crop_science.png";

    const newBook = await prisma.book.create({
      data: {
        title: title.trim(),
        grade,
        semester,
        imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : defaultImage,
        status: "AVAILABLE",
        borrower: null,
        rentDate: null,
        dueDate: null,
        holdUntil: null,
      },
    });

    return NextResponse.json({
      success: true,
      data: newBook,
    });
  } catch (error: any) {
    console.error("POST /api/admin/books Error:", error);
    return NextResponse.json(
      { success: false, error: "도서 등록 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

// 2. [PUT] 기존 도서 정보 수정
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, grade, semester, imageUrl } = body;

    if (!id || !title || !title.trim() || !grade || !semester) {
      return NextResponse.json(
        { success: false, error: "수정할 도서 ID와 필수 정보를 정확히 입력해주세요." },
        { status: 400 }
      );
    }

    const existingBook = await prisma.book.findUnique({
      where: { id: Number(id) },
    });

    if (!existingBook) {
      return NextResponse.json(
        { success: false, error: "수정할 대상 도서를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const updatedBook = await prisma.book.update({
      where: { id: Number(id) },
      data: {
        title: title.trim(),
        grade,
        semester,
        imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : existingBook.imageUrl,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedBook,
    });
  } catch (error: any) {
    console.error("PUT /api/admin/books Error:", error);
    return NextResponse.json(
      { success: false, error: "도서 수정 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

// 3. [DELETE] 도서 삭제 (대출중/대기중 삭제 원천 차단)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");

    if (!idParam) {
      return NextResponse.json(
        { success: false, error: "삭제할 도서 ID가 필요합니다." },
        { status: 400 }
      );
    }

    const bookId = Number(idParam);
    const book = await prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      return NextResponse.json(
        { success: false, error: "삭제할 대상 도서를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // 대출중 또는 대기중인 도서는 실수 삭제 차단
    if (book.status === "RENTED" || book.status === "HOLDING") {
      return NextResponse.json(
        {
          success: false,
          error: `현재 ${
            book.status === "RENTED" ? "대출" : "예약 대기"
          } 중인 도서입니다. 반납 또는 대기 만료 처리 후 삭제해 주세요.`,
        },
        { status: 400 }
      );
    }

    await prisma.book.delete({
      where: { id: bookId },
    });

    return NextResponse.json({
      success: true,
      message: "도서가 성공적으로 삭제되었습니다.",
      deletedId: bookId,
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/books Error:", error);
    return NextResponse.json(
      { success: false, error: "도서 삭제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
