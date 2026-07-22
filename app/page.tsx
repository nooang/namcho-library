"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { ExamBanner } from "@/components/ExamBanner";
import { FilterBar } from "@/components/FilterBar";
import { BookCard, Book } from "@/components/BookCard";
import { RentModal } from "@/components/RentModal";
import { Shield, Key, Loader2, X, RefreshCw } from "lucide-react";

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  // 필터 상태
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("ALL");
  const [semester, setSemester] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  // 시험기간 설정 상태
  const [setting, setSetting] = useState({
    examStart: "",
    examEnd: "",
    examModeManual: false,
  });

  // 관리자 인증 상태
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState("");

  // 대출/예약 모달 상태
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    type: "RENT" | "RESERVE" | null;
    book: Book | null;
  }>({
    isOpen: false,
    type: null,
    book: null,
  });

  const router = useRouter();

  // 1. 도서 데이터 페칭
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (grade !== "ALL") params.set("grade", grade);
      if (semester !== "ALL") params.set("semester", semester);
      if (status !== "ALL") params.set("status", status);

      const res = await fetch(`/api/books?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setBooks(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch books:", err);
    } finally {
      setLoading(false);
    }
  }, [search, grade, semester, status]);

  // 2. 시스템 설정 페칭
  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/setting");
      const json = await res.json();
      if (json.success) {
        setSetting(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // 시험기간 발효 여부 연산
  const todayStr = new Date().toISOString().split("T")[0];
  const isPeriodExam =
    Boolean(setting.examStart && setting.examEnd) &&
    todayStr >= setting.examStart &&
    todayStr <= setting.examEnd;
  const isExamMode = setting.examModeManual || isPeriodExam;

  // 관리자 로그인 핸들러
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthLoading(true);
    setAdminAuthError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "비밀번호가 올바르지 않습니다.");
      }

      setIsAdminLoggedIn(true);
      setShowAdminModal(false);
      setAdminPassword("");
      router.push("/admin");
    } catch (err: any) {
      setAdminAuthError(err.message);
    } finally {
      setAdminAuthLoading(false);
    }
  };

  // 관리자 로그아웃 핸들러
  const handleAdminLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAdminLoggedIn(false);
    alert("로그아웃 되었습니다.");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header Navbar */}
      <Navbar
        onAdminClick={() => setShowAdminModal(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogoutClick={handleAdminLogout}
      />

      {/* Exam Danger Warning Banner */}
      <ExamBanner
        isVisible={isExamMode}
        examStart={setting.examStart}
        examEnd={setting.examEnd}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* Top Description Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              방송대 농학과 교재 대여 목록
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              남초회 회원들이 기부한 교재입니다. 대출 기간은 기본 30일이며 반납 시 1순위 예약자에게 3일 대기기간이 부여됩니다.
            </p>
          </div>
          <button
            onClick={() => {
              fetchBooks();
              fetchSettings();
            }}
            className="self-start md:self-auto flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            새로고침
          </button>
        </div>

        {/* Filter Bar */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          grade={grade}
          onGradeChange={setGrade}
          semester={semester}
          onSemesterChange={setSemester}
          status={status}
          onStatusChange={setStatus}
        />

        {/* Books Grid List */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            <p className="text-sm font-medium">도서 목록을 불러오는 중입니다...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-2">
            <p className="text-slate-700 font-bold">조건에 해당하는 도서가 없습니다.</p>
            <p className="text-xs text-slate-400">검색어나 필터 조건을 변경해 보세요.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isExamMode={isExamMode}
                onRentClick={(targetBook) =>
                  setActionModal({ isOpen: true, type: "RENT", book: targetBook })
                }
                onReserveClick={(targetBook) =>
                  setActionModal({ isOpen: true, type: "RESERVE", book: targetBook })
                }
              />
            ))}
          </div>
        )}
      </main>

      {/* Rent / Reserve Modal */}
      <RentModal
        isOpen={actionModal.isOpen}
        type={actionModal.type}
        book={actionModal.book}
        onClose={() => setActionModal({ isOpen: false, type: null, book: null })}
        onSuccess={fetchBooks}
      />

      {/* Admin Login Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-50 text-purple-700 rounded-lg">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800">관리자 인증</h3>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              {adminAuthError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg font-medium">
                  {adminAuthError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  관리자 비밀번호
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="비밀번호 입력 (기본: admin123)"
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white text-slate-800"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={adminAuthLoading}
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5"
                >
                  {adminAuthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "인증하기"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
