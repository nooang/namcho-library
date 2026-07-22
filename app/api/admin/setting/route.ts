import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.systemSetting.findMany();
    const settingsMap: Record<string, string> = {};

    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    return NextResponse.json({
      success: true,
      data: {
        examStart: settingsMap["exam_start"] || "",
        examEnd: settingsMap["exam_end"] || "",
        examModeManual: settingsMap["exam_mode_manual"] === "true",
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/setting Error:", error);
    return NextResponse.json(
      { success: false, error: "설정을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { examStart, examEnd, examModeManual } = body;

    const updates: Array<{ key: string; value: string }> = [];

    if (examStart !== undefined) {
      updates.push({ key: "exam_start", value: String(examStart) });
    }
    if (examEnd !== undefined) {
      updates.push({ key: "exam_end", value: String(examEnd) });
    }
    if (examModeManual !== undefined) {
      updates.push({ key: "exam_mode_manual", value: String(Boolean(examModeManual)) });
    }

    await prisma.$transaction(
      updates.map((item) =>
        prisma.systemSetting.upsert({
          where: { key: item.key },
          update: { value: item.value },
          create: { key: item.key, value: item.value },
        })
      )
    );

    const updatedSettings = await prisma.systemSetting.findMany();
    const settingsMap: Record<string, string> = {};

    updatedSettings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    return NextResponse.json({
      success: true,
      data: {
        examStart: settingsMap["exam_start"] || "",
        examEnd: settingsMap["exam_end"] || "",
        examModeManual: settingsMap["exam_mode_manual"] === "true",
      },
    });
  } catch (error: any) {
    console.error("POST /api/admin/setting Error:", error);
    return NextResponse.json(
      { success: false, error: "설정을 저장하는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
