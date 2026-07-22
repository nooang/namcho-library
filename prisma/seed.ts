import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 기존 데이터 초기화 (재시딩 시 중복 방지)
  await prisma.reservation.deleteMany();
  await prisma.rentalLog.deleteMany();
  await prisma.book.deleteMany();
  await prisma.systemSetting.deleteMany();

  // 1. 목업 도서 생성
  const book1 = await prisma.book.create({
    data: {
      title: "재배학원론",
      grade: "1학년",
      semester: "1학기",
      imageUrl: "/assets/book_crop_science.png",
      status: "AVAILABLE",
      borrower: null,
      rentDate: null,
      dueDate: null,
      holdUntil: null,
    },
  });

  const book2 = await prisma.book.create({
    data: {
      title: "식물생리학",
      grade: "2학년",
      semester: "1학기",
      imageUrl: "/assets/book_plant_physiology.png",
      status: "RENTED",
      borrower: "김농부",
      rentDate: "2026-07-01",
      dueDate: "2026-07-31",
      holdUntil: null,
      reservations: {
        create: [
          { userName: "박예약", queueOrder: 1 },
          { userName: "최대기", queueOrder: 2 },
        ],
      },
      rentals: {
        create: [
          {
            userName: "김농부",
            rentedAt: "2026-07-01",
            returnedAt: "-",
          },
        ],
      },
    },
  });

  const book3 = await prisma.book.create({
    data: {
      title: "토양학",
      grade: "3학년",
      semester: "2학기",
      imageUrl: "/assets/book_soil_science.png",
      status: "HOLDING",
      borrower: "이학사",
      rentDate: null,
      dueDate: null,
      holdUntil: "2026-07-24",
      reservations: {
        create: [{ userName: "정순번", queueOrder: 1 }],
      },
      rentals: {
        create: [
          {
            userName: "강전대출",
            rentedAt: "2026-06-15",
            returnedAt: "2026-07-21",
          },
        ],
      },
    },
  });

  const book4 = await prisma.book.create({
    data: {
      title: "잡초방제학",
      grade: "4학년",
      semester: "2학기",
      imageUrl: "/assets/book_weed_control.png",
      status: "AVAILABLE",
      borrower: null,
      rentDate: null,
      dueDate: null,
      holdUntil: null,
    },
  });

  // 2. 초기 시스템 설정 (시험기간 및 패스워드 등)
  await prisma.systemSetting.createMany({
    data: [
      { key: "admin_password", value: "admin123" },
      { key: "exam_start", value: "" },
      { key: "exam_end", value: "" },
      { key: "exam_mode_manual", value: "false" },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
