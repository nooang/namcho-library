"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { AdminBookTable, BookWithRentals } from "@/components/AdminBookTable";
import { RentalHistoryModal, RentalLog } from "@/components/RentalHistoryModal";
import { RentModal } from "@/components/RentModal";
import { BookFormModal } from "@/components/BookFormModal";
import { Book } from "@/components/BookCard";
import { Shield, ArrowLeft, Calendar, Save, Loader2, RefreshCw, Plus } from "lucide-react";

export default function AdminPage() {
  const [books, setBooks] = useState<BookWithRentals[]>([]);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [examModeManual, setExamModeManual] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // History Modal State
  const [historyModal, setHistoryModal] = useState<{
    isOpen: boolean;
    title: string;
    rentals: RentalLog[];
  }>({
    isOpen: false,
    title: "",
    rentals: [],
  });

  // Action Rent Modal State
  const [rentModal, setRentModal] = useState<{
    isOpen: boolean;
    book: Book | null;
  }>({
    isOpen: false,
    book: null,
  });

  // Book CRUD Form Modal State
  const [bookFormModal, setBookFormModal] = useState<{
    isOpen: boolean;
    mode: "CREATE" | "EDIT" | null;
    book: Book | null;
  }>({
    isOpen: false,
    mode: null,
    book: null,
  });

  // Fetch Books
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/books");
      const json = await res.json();
      if (json.success) {
        setBooks(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch books:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Settings
  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/setting");
      const json = await res.json();
      if (json.success) {
        setExamStart(json.data.examStart || "");
        setExamEnd(json.data.examEnd || "");
        setExamModeManual(Boolean(json.data.examModeManual));
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
    fetchSettings();
  }, [fetchBooks, fetchSettings]);

  // Save Settings Handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/setting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examStart,
          examEnd,
          examModeManual,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "설정 저장 실패");
      }

      alert("시험기간 학사일정 설정이 저장되었습니다.");
    } catch (err: any) {
      alert(err.message || "오류가 발생했습니다.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Return Book Handler
  const handleReturn = async (bookId: number) => {
    if (!confirm("해당 도서를 반납 처리하시겠습니까?")) return;
    try {
      const res = await fetch("/api/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "반납 처리 실패");
      }
      alert("도서 반납 처리가 완료되었습니다.");
      fetchBooks();
    } catch (err: any) {
      alert(err.message || "오류가 발생했습니다.");
    }
  };

  // Expire Grace Handler
  const handleExpireGrace = async (bookId: number) => {
    if (!confirm("유예 기한을 만료시키고 다음 대기자로 승계/개방하시겠습니까?")) return;
    try {
      const res = await fetch("/api/admin/expire-grace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "대기 만료 처리 실패");
      }
      alert("유예 만료 처리가 완료되었습니다.");
      fetchBooks();
    } catch (err: any) {
      alert(err.message || "오류가 발생했습니다.");
    }
  };

  // Delete Book Handler
  const handleDeleteBook = async (bookId: number) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;

    if (!confirm(`‘${targetBook.title}’ 교재를 정말 삭제하시겠습니까?`)) return;

    try {
      const res = await fetch(`/api/admin/books?id=${bookId}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "도서 삭제 실패");
      }

      alert("도서가 성공적으로 삭제되었습니다.");
      fetchBooks();
    } catch (err: any) {
      alert(err.message || "삭제 실패");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Top Navbar Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600/30 border border-purple-500/40 rounded-xl text-purple-300">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base md:text-lg flex items-center gap-2">
                남초회 도서관 관리자 대시보드
              </h1>
              <p className="text-[11px] text-slate-400">통합 제어 및 학사 일정 관리</p>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg transition-colors border border-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            사용자 화면으로 돌아가기
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Exam Schedule Setting Card */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-600" />
              <h2 className="font-bold text-slate-800 text-base">시험기간 학사 일정 및 차단 설정</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">수동 강제 차단:</span>
              <button
                type="button"
                onClick={() => setExamModeManual(!examModeManual)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  examModeManual ? "bg-amber-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    examModeManual ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  examModeManual ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"
                }`}
              >
                {examModeManual ? "강제 활성화 ON" : "OFF"}
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">시험 시작일</label>
              <input
                type="date"
                value={examStart}
                onChange={(e) => setExamStart(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">시험 종료일</label>
              <input
                type="date"
                value={examEnd}
                onChange={(e) => setExamEnd(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={savingSettings}
                className="w-full py-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                일정 설정 저장
              </button>
            </div>
          </form>
        </section>

        {/* High-density Integrated Table Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">초고밀도 통합 도서 제어 현황</h2>
              <p className="text-xs text-slate-500">실시간 대출, 반납, 3일 유예 승계 및 신규 등록/수정/삭제</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setBookFormModal({ isOpen: true, mode: "CREATE", book: null })
                }
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 px-3.5 py-2 rounded-lg transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                신규 교재 등록
              </button>
              <button
                onClick={fetchBooks}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-lg transition-colors shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                새로고침
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3 bg-white rounded-xl border border-slate-200">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              <p className="text-sm font-medium">관리 데이터 로딩 중...</p>
            </div>
          ) : (
            <AdminBookTable
              books={books}
              onRentClick={(targetBook) => setRentModal({ isOpen: true, book: targetBook })}
              onReturnClick={handleReturn}
              onExpireGraceClick={handleExpireGrace}
              onViewHistoryClick={(targetBook) =>
                setHistoryModal({
                  isOpen: true,
                  title: targetBook.title,
                  rentals: targetBook.rentals || [],
                })
              }
              onEditClick={(targetBook) =>
                setBookFormModal({ isOpen: true, mode: "EDIT", book: targetBook })
              }
              onDeleteClick={handleDeleteBook}
            />
          )}
        </section>
      </main>

      {/* Rental History Modal */}
      <RentalHistoryModal
        isOpen={historyModal.isOpen}
        bookTitle={historyModal.title}
        rentals={historyModal.rentals}
        onClose={() => setHistoryModal({ isOpen: false, title: "", rentals: [] })}
      />

      {/* Manual Rent Approval Modal */}
      <RentModal
        isOpen={rentModal.isOpen}
        type="RENT"
        book={rentModal.book}
        onClose={() => setRentModal({ isOpen: false, book: null })}
        onSuccess={fetchBooks}
      />

      {/* Book Form Modal (Create & Edit) */}
      <BookFormModal
        isOpen={bookFormModal.isOpen}
        mode={bookFormModal.mode}
        book={bookFormModal.book}
        onClose={() => setBookFormModal({ isOpen: false, mode: null, book: null })}
        onSuccess={fetchBooks}
      />
    </div>
  );
}
