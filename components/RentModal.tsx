import React, { useState } from "react";
import { X, BookOpen, Bookmark, User, Loader2 } from "lucide-react";
import { Book } from "./BookCard";

interface ActionModalProps {
  isOpen: boolean;
  type: "RENT" | "RESERVE" | null;
  book: Book | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RentModal: React.FC<ActionModalProps> = ({
  isOpen,
  type,
  book,
  onClose,
  onSuccess,
}) => {
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !book || !type) return null;

  const isRent = type === "RENT";
  const titleText = isRent ? "도서 대출 신청" : "도서 대기 예약 신청";
  const buttonText = isRent ? "대출 확정하기" : "예약 등록하기";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      setErrorMsg("성명을 입력해 주세요.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const endpoint = isRent ? "/api/rent" : "/api/reserve";
      const payload = isRent
        ? { bookId: book.id, borrowerName: userName.trim() }
        : { bookId: book.id, userName: userName.trim() };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "처리에 실패했습니다.");
      }

      alert(
        isRent
          ? `[${book.title}] 대출이 정상 등록되었습니다.\n반납 예정일: ${result.data.dueDate}`
          : `[${book.title}] 예약이 신청되었습니다.\n대기 순번: ${result.data.queueOrder}순위`
      );

      setUserName("");
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div
              className={`p-2 rounded-lg ${
                isRent ? "bg-primary-50 text-primary-600" : "bg-slate-100 text-slate-800"
              }`}
            >
              {isRent ? <BookOpen className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
            </div>
            <h2 className="text-lg font-bold text-slate-800">{titleText}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Book Info Summary */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60 flex items-center gap-3">
          <div className="w-12 h-14 bg-slate-200 rounded overflow-hidden flex-shrink-0">
            {book.imageUrl && (
              <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover" />
            )}
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">
              {book.grade} {book.semester}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">{book.title}</h4>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg font-medium">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              신청자 성명 (이름) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="예: 홍길동"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-slate-800"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {isRent
                ? "농학과 스터디 회원 실명을 정확히 입력해주세요."
                : "대출자가 반납 시 대기 순번으로 알림이 등록됩니다."}
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-2.5 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors flex items-center justify-center gap-1.5 ${
                isRent
                  ? "bg-primary-600 hover:bg-primary-700"
                  : "bg-slate-900 hover:bg-black"
              }`}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : buttonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
