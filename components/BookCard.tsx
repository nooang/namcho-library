import React from "react";
import { BookOpen, Calendar, Clock, User, Users, CheckCircle, AlertCircle, Bookmark } from "lucide-react";

export interface Reservation {
  id: number;
  userName: string;
  queueOrder: number;
}

export interface Book {
  id: number;
  title: string;
  grade: string;
  semester: string;
  imageUrl: string;
  status: "AVAILABLE" | "RENTED" | "HOLDING" | string;
  borrower: string | null;
  rentDate: string | null;
  dueDate: string | null;
  holdUntil: string | null;
  reservations?: Reservation[];
}

interface BookCardProps {
  book: Book;
  isExamMode: boolean;
  onRentClick: (book: Book) => void;
  onReserveClick: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isExamMode,
  onRentClick,
  onReserveClick,
}) => {
  const reservations = book.reservations || [];
  const reservationCount = reservations.length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      {/* Upper Area: Image & Badges */}
      <div>
        {/* Cover Image Wrapper */}
        <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center border-b border-slate-100">
          {book.imageUrl ? (
            <img
              src={book.imageUrl}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <BookOpen className="w-12 h-12 text-slate-300" />
          )}

          {/* Academic Tag (Top Left) */}
          <div className="absolute top-3 left-3 flex gap-1">
            <span className="bg-slate-900/75 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-md">
              {book.grade} {book.semester}
            </span>
          </div>

          {/* Status Badge (Top Right) */}
          <div className="absolute top-3 right-3">
            {book.status === "AVAILABLE" && (
              <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                <CheckCircle className="w-3 h-3" /> 대출가능
              </span>
            )}
            {book.status === "RENTED" && (
              <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                <Clock className="w-3 h-3" /> 대출중
              </span>
            )}
            {book.status === "HOLDING" && (
              <span className="inline-flex items-center gap-1 bg-purple-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                <AlertCircle className="w-3 h-3" /> 대기중
              </span>
            )}
          </div>
        </div>

        {/* Info Content Area */}
        <div className="p-5 space-y-3">
          <h3 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-primary-600 transition-colors">
            {book.title}
          </h3>

          {/* Detailed Status Info Box */}
          <div className="bg-slate-50 rounded-lg p-3 space-y-1.5 text-xs text-slate-600 border border-slate-100">
            {book.status === "RENTED" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-500">
                    <User className="w-3.5 h-3.5" /> 대출자:
                  </span>
                  <span className="font-semibold text-slate-800">{book.borrower}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" /> 반납 예정일:
                  </span>
                  <span className="font-semibold text-amber-600">{book.dueDate}</span>
                </div>
              </>
            )}

            {book.status === "HOLDING" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-500">
                    <User className="w-3.5 h-3.5" /> 1순위 대기자:
                  </span>
                  <span className="font-semibold text-purple-700">{book.borrower}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> 대기 만료일:
                  </span>
                  <span className="font-semibold text-purple-600">{book.holdUntil}</span>
                </div>
              </>
            )}

            {book.status === "AVAILABLE" && (
              <div className="text-slate-500 py-1 text-center font-medium">
                즉시 대출 가능한 상태입니다.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Area: Reservation Count & Action Button */}
      <div className={`px-5 pb-5 pt-0 flex gap-3 ${book.status === "HOLDING" && !isExamMode ? "flex-col" : "items-center justify-between"}`}>
        {/* Reservation Hover Tooltip */}
        <div className="relative group/tooltip">
          <div className="flex items-center gap-1 text-xs text-slate-500 cursor-pointer hover:text-slate-700 font-medium">
            <Users className="w-4 h-4 text-slate-400" />
            <span>예약 <strong className="text-slate-800">{reservationCount}</strong>명</span>
          </div>

          {/* Hover Popup Tooltip Content */}
          {reservationCount > 0 && (
            <div className="absolute bottom-full left-0 mb-2 hidden group-hover/tooltip:block z-20 w-48 bg-slate-900 text-white text-xs rounded-lg p-3 shadow-xl">
              <div className="font-bold text-slate-300 border-b border-slate-700 pb-1.5 mb-1.5 flex items-center justify-between">
                <span>예약 대기열 명단</span>
                <span className="text-[10px] text-slate-400">순번순</span>
              </div>
              <ul className="space-y-1">
                {reservations.map((r) => (
                  <li key={r.id} className="flex justify-between items-center text-slate-300">
                    <span>{r.queueOrder}순위: {r.userName}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Button(s) */}
        {isExamMode ? (
          <button
            disabled
            className="bg-slate-100 text-slate-400 text-xs font-semibold px-4 py-2 rounded-lg cursor-not-allowed border border-slate-200"
          >
            시험기간 차단
          </button>
        ) : book.status === "AVAILABLE" ? (
          <button
            onClick={() => onRentClick(book)}
            className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            대출 신청
          </button>
        ) : book.status === "HOLDING" ? (
          <div className="flex gap-2 w-full">
            <button
              onClick={() => onRentClick(book)}
              className="flex-1 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm whitespace-nowrap"
            >
              대출 확정
            </button>
            <button
              onClick={() => onReserveClick(book)}
              className="flex-1 bg-slate-800 hover:bg-slate-900 active:bg-black text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Bookmark className="w-3 h-3" /> 예약 신청
            </button>
          </div>
        ) : (
          <button
            onClick={() => onReserveClick(book)}
            className="bg-slate-800 hover:bg-slate-900 active:bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center gap-1"
          >
            <Bookmark className="w-3 h-3" /> 예약 신청
          </button>
        )}
      </div>
    </div>
  );
};
