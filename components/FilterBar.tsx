import React from "react";
import { Search, Filter } from "lucide-react";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  grade: string;
  onGradeChange: (value: string) => void;
  semester: string;
  onSemesterChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  search,
  onSearchChange,
  grade,
  onGradeChange,
  semester,
  onSemesterChange,
  status,
  onStatusChange,
}) => {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
      {/* 도서 검색어 인풋 */}
      <div className="relative flex-1">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="교재명으로 검색해보세요..."
          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
        />
      </div>

      {/* 필터 셀렉트 박스 모음 */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className="flex items-center gap-1 text-slate-500 font-medium mr-1">
          <Filter className="w-4 h-4" />
          <span>필터:</span>
        </div>

        {/* 학년 필터 */}
        <select
          value={grade}
          onChange={(e) => onGradeChange(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
        >
          <option value="ALL">전체 학년</option>
          <option value="1학년">1학년</option>
          <option value="2학년">2학년</option>
          <option value="3학년">3학년</option>
          <option value="4학년">4학년</option>
        </select>

        {/* 학기 필터 */}
        <select
          value={semester}
          onChange={(e) => onSemesterChange(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
        >
          <option value="ALL">전체 학기</option>
          <option value="1학기">1학기</option>
          <option value="2학기">2학기</option>
        </select>

        {/* 상태 필터 */}
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
        >
          <option value="ALL">전체 상태</option>
          <option value="AVAILABLE">대출가능</option>
          <option value="RENTED">대출중</option>
          <option value="HOLDING">예약 유예중</option>
        </select>
      </div>
    </div>
  );
};
