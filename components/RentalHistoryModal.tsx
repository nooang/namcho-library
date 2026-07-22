import React from "react";
import { X, History, User, Calendar } from "lucide-react";

export interface RentalLog {
  id: number;
  userName: string;
  rentedAt: string;
  returnedAt: string;
}

interface RentalHistoryModalProps {
  isOpen: boolean;
  bookTitle: string;
  rentals: RentalLog[];
  onClose: () => void;
}

export const RentalHistoryModal: React.FC<RentalHistoryModalProps> = ({
  isOpen,
  bookTitle,
  rentals,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">누적 대여 이력</h3>
              <p className="text-xs text-slate-500 line-clamp-1">{bookTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History Table */}
        {rentals.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            대출 이력이 기록되지 않았습니다.
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">대출자</th>
                  <th className="py-2.5 px-3 font-semibold">대출 시작일</th>
                  <th className="py-2.5 px-3 font-semibold">실제 반납일</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rentals.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-slate-800 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {log.userName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {log.rentedAt}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {log.returnedAt === "-" ? (
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium text-[11px]">
                          대출 진행중
                        </span>
                      ) : (
                        <span className="text-slate-600">{log.returnedAt}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
