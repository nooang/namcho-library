import React, { useState, useEffect } from "react";
import { X, BookOpen, Plus, Edit2, Loader2 } from "lucide-react";
import { Book } from "./BookCard";

interface BookFormModalProps {
  isOpen: boolean;
  mode: "CREATE" | "EDIT" | null;
  book: Book | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  isOpen,
  mode,
  book,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState("1학년");
  const [semester, setSemester] = useState("1학기");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (mode === "EDIT" && book) {
      setTitle(book.title);
      setGrade(book.grade);
      setSemester(book.semester);
      setImageUrl(book.imageUrl || "");
    } else {
      setTitle("");
      setGrade("1학년");
      setSemester("1학기");
      setImageUrl("");
    }
    setErrorMsg("");
  }, [mode, book, isOpen]);

  if (!isOpen || !mode) return null;

  const isCreate = mode === "CREATE";
  const titleText = isCreate ? "신규 교재 등록" : "교재 정보 수정";
  const buttonText = isCreate ? "등록 완료" : "수정 완료";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("교재명을 입력해 주세요.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const endpoint = "/api/admin/books";
      const method = isCreate ? "POST" : "PUT";
      const payload = isCreate
        ? { title: title.trim(), grade, semester, imageUrl: imageUrl.trim() }
        : { id: book?.id, title: title.trim(), grade, semester, imageUrl: imageUrl.trim() };

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "처리에 실패했습니다.");
      }

      alert(isCreate ? "신규 교재가 성공적으로 등록되었습니다." : "교재 정보가 수정되었습니다.");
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
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-50 text-purple-700 rounded-lg">
              {isCreate ? <Plus className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </div>
            <h3 className="font-bold text-slate-800 text-base">{titleText}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg font-medium">
              {errorMsg}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              교재명 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 재배학원론"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800"
            />
          </div>

          {/* Grade & Semester */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">학년</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                <option value="1학년">1학년</option>
                <option value="2학년">2학년</option>
                <option value="3학년">3학년</option>
                <option value="4학년">4학년</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">학기</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                <option value="1학기">1학기</option>
                <option value="2학기">2학기</option>
              </select>
            </div>
          </div>

          {/* Image URL */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              표지 이미지 URL (선택)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/assets/book_crop_science.png 또는 이미지 링크"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 placeholder:text-slate-400"
            />
            <p className="text-[11px] text-slate-400">
              미입력 시 농학과 기본 표지 이미지가 자동 지정됩니다.
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : buttonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
