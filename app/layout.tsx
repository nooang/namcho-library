import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "남초회 도서관리 시스템",
  description: "방송대 농학과 스터디 남초회 도서관리 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
