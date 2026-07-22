import { BookOpen, Sprout } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen p-8 flex flex-col items-center justify-center bg-slate-50">
      <div className="text-center space-y-4 max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-center gap-2 text-primary-600">
          <Sprout className="w-8 h-8" />
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">
          남초회 도서관리 시스템
        </h1>
        <p className="text-slate-600 text-sm">
          App Router 기반 Next.js + TailwindCSS + Lucide React 설정이 완료되었습니다.
        </p>
      </div>
    </main>
  );
}
