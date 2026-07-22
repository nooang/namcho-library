import React from "react";
import { AlertTriangle } from "lucide-react";

interface ExamBannerProps {
  isVisible: boolean;
  examStart?: string;
  examEnd?: string;
}

export const ExamBanner: React.FC<ExamBannerProps> = ({
  isVisible,
  examStart,
  examEnd,
}) => {
  if (!isVisible) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 p-4 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-amber-800 text-sm md:text-base font-medium">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            <strong>[시험기간 안내]</strong>{" "}
            {examStart && examEnd
              ? `${examStart} ~ ${examEnd} 시험기간 집중 열람 기간입니다.`
              : "현재 시험기간 모드가 활성화되었습니다."}{" "}
            시험공부 독점 방지를 위해 신규 대출 및 예약이 전면 차단됩니다.
          </span>
        </div>
      </div>
    </div>
  );
};
