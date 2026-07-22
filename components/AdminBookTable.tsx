import React from "react";
import { Book } from "./BookCard";
import { RentalLog } from "./RentalHistoryModal";
import { CheckCircle, Clock, AlertCircle, History, RotateCcw, AlertTriangle, Edit3, Trash2 } from "lucide-react";

export interface BookWithRentals extends Book {
  rentals?: RentalLog[];
}

interface AdminBookTableProps {
  books: BookWithRentals[];
  onRentClick: (book: Book) => void;
  onReturnClick: (bookId: number) => void;
  onExpireGraceClick: (bookId: number) => void;
  onViewHistoryClick: (book: BookWithRentals) => void;
  onEditClick: (book: Book) => void;
  onDeleteClick: (bookId: number) => void;
}

export const AdminBookTable: React.FC<AdminBookTableProps> = ({
  books,
  onRentClick,
  onReturnClick,
  onExpireGraceClick,
  onViewHistoryClick,
  onEditClick,
  onDeleteClick,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100/80 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4 w-16">표지</th>
              <th className="py-3 px-4 min-w-[160px]">도서명 / 학년학기</th>
              <th className="py-3 px-4 w-28">현재 상태</th>
              <th className="py-3 px-4 w-28">대출/대기자</th>
              <th className="py-3 px-4 min-w-[130px]">반납/대기예정일</th>
              <th className="py-3 px-4 min-w-[180px]">예약 대기열 전체</th>
              <th className="py-3 px-4 text-right min-w-[240px]">동작 제어</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {books.map((book) => {
              const reservations = book.reservations || [];
              return (
                <tr key={book.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Thumbnail */}
                  <td className="py-2.5 px-4">
                    <div className="w-10 h-12 bg-slate-100 rounded overflow-hidden border border-slate-200 flex-shrink-0">
                      {book.imageUrl && (
                        <img
                          src={book.imageUrl}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </td>

                  {/* Title & Grade */}
                  <td className="py-2.5 px-4">
                    <div className="font-bold text-slate-800 text-sm line-clamp-1">
                      {book.title}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {book.grade} {book.semester}
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-2.5 px-4">
                    {book.status === "AVAILABLE" && (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" /> 대출가능
                      </span>
                    )}
                    {book.status === "RENTED" && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[11px] font-bold px-2.5 py-1 rounded-full">
                        <Clock className="w-3 h-3" /> 대출중
                      </span>
                    )}
                    {book.status === "HOLDING" && (
                      <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-[11px] font-bold px-2.5 py-1 rounded-full">
                        <AlertCircle className="w-3 h-3" /> 대기중
                      </span>
                    )}
                  </td>

                  {/* Current Borrower */}
                  <td className="py-2.5 px-4 font-medium text-slate-800">
                    {book.borrower ? book.borrower : <span className="text-slate-400">-</span>}
                  </td>

                  {/* Due / Hold Date */}
                  <td className="py-2.5 px-4 text-slate-600 font-medium">
                    {book.status === "RENTED" && (
                      <span className="text-amber-700">{book.dueDate}</span>
                    )}
                    {book.status === "HOLDING" && (
                      <span className="text-purple-700">{book.holdUntil} 만료</span>
                    )}
                    {book.status === "AVAILABLE" && <span className="text-slate-400">-</span>}
                  </td>

                  {/* All Queue List */}
                  <td className="py-2.5 px-4">
                    {reservations.length === 0 ? (
                      <span className="text-slate-400 text-[11px]">대기자 없음</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {reservations.map((r) => (
                          <span
                            key={r.id}
                            className="bg-slate-100 border border-slate-200 text-slate-700 text-[11px] px-2 py-0.5 rounded font-medium"
                          >
                            {r.queueOrder}순위: {r.userName}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-2.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1 flex-wrap">
                      {book.status === "RENTED" && (
                        <button
                          onClick={() => onReturnClick(book.id)}
                          className="bg-slate-800 hover:bg-black text-white text-[11px] font-semibold px-2 py-1 rounded transition-colors flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> 반납
                        </button>
                      )}

                      {book.status === "HOLDING" && (
                        <>
                          <button
                            onClick={() => onRentClick(book)}
                            className="bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-semibold px-2 py-1 rounded transition-colors"
                          >
                            대기자 대출
                          </button>
                          <button
                            onClick={() => onExpireGraceClick(book.id)}
                            className="bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold px-2 py-1 rounded transition-colors flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3 h-3" /> 만료
                          </button>
                        </>
                      )}

                      {book.status === "AVAILABLE" && (
                        <button
                          onClick={() => onRentClick(book)}
                          className="bg-primary-600 hover:bg-primary-700 text-white text-[11px] font-semibold px-2 py-1 rounded transition-colors"
                        >
                          대출
                        </button>
                      )}

                      <button
                        onClick={() => onViewHistoryClick(book)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 transition-colors flex items-center gap-1"
                      >
                        <History className="w-3 h-3 text-slate-500" /> 이력
                      </button>

                      {/* Edit & Delete Buttons */}
                      <button
                        onClick={() => onEditClick(book)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold px-2 py-1 rounded border border-blue-200 transition-colors flex items-center gap-0.5"
                        title="교재 정보 수정"
                      >
                        <Edit3 className="w-3 h-3" /> 수정
                      </button>

                      <button
                        onClick={() => onDeleteClick(book.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold px-2 py-1 rounded border border-red-200 transition-colors flex items-center gap-0.5"
                        title="도서 삭제"
                      >
                        <Trash2 className="w-3 h-3" /> 삭제
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
