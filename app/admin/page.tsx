"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { AdminBookTable, BookWithRentals } from "@/components/AdminBookTable";
import { RentalHistoryModal, RentalLog } from "@/components/RentalHistoryModal";
import { RentModal } from "@/components/RentModal";
import { BookFormModal } from "@/components/BookFormModal";
import { Book } from "@/components/BookCard";
import { Shield, ArrowLeft, Calendar, Save, Loader2, RefreshCw, Plus, AlertTriangle, Trash2 } from "lucide-react";

export default function AdminPage() {
  const [books, setBooks] = useState<BookWithRentals[]>([]);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [examModeManual, setExamModeManual] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Reset State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);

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

  // Reset Handler
  const handleReset = async () => {
    if (resetConfirmText !== "초기화") return;
    setResetting(true);
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "초기화 실패");
      }
      alert("전체 초기화가 완료되었습니다. 모든 대출/예약 상태가 초기화되었습니다.");
      setShowResetModal(false);
      setResetConfirmText("");
      fetchBooks();
    } catch (err: any) {
      alert(err.message || "오류가 발생했습니다.");
    } finally {
      setResetting(false);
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

        {/* Danger Zone Section */}
        <section className="border-2 border-red-200 bg-red-50/50 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-red-200 pb-3">
            <div className="p-1.5 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-red-800 text-base">위험 구역 (Danger Zone)</h2>
              <p className="text-xs text-red-500">아래 작업은 되돌릴 수 없습니다. 신중하게 진행하세요.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-red-200 rounded-xl p-4">
            <div>
              <p className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-red-500" />
                전체 데이터 초기화
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                모든 도서의 대출자, 예약 대기열이 삭제됩니다.<br />
                도서 목록 및 시스템 설정은 유지됩니다.
              </p>
            </div>
            <button
              onClick={() => { setShowResetModal(true); setResetConfirmText(""); }}
              className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 px-4 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              전체 초기화
            </button>
          </div>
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

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-red-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
              <div className="p-2 bg-red-100 text-red-600 rounded-xl shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">전체 초기화 확인</h3>
                <p className="text-xs text-slate-500 mt-1">이 작업은 되돌릴 수 없습니다. 정말로 진행하시겠습니까?</p>
              </div>
            </div>

            {/* Warning List */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-red-700 mb-2">삭제되는 데이터:</p>
              <div className="space-y-1">
                {[
                  "모든 도서의 대출 상태 → AVAILABLE 초기화",
                  "모든 예약 대기열 전체 삭제",
                ].map((item) => (
                  <p key={item} className="text-xs text-red-600 flex items-center gap-1.5">
                    <span className="text-red-400">•</span> {item}
                  </p>
                ))}
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-3 pt-2 border-t border-red-200">
                ✅ 유지되는 항목: 도서 목록, 대출 이력, 시스템 설정(비밀번호, 시험기간)
              </p>
            </div>

            {/* Confirm Input */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                확인을 위해 아래 입력창에 <span className="text-red-600 font-bold">"초기화"</span>를 입력하세요.
              </label>
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="초기화"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400 text-slate-800"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => { setShowResetModal(false); setResetConfirmText(""); }}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={resetConfirmText !== "초기화" || resetting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {resetting ? "초기화 중..." : "전체 초기화 실행"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
