import React from "react";
import { Sprout, Shield, LogOut } from "lucide-react";

interface NavbarProps {
  onAdminClick: () => void;
  isAdminLoggedIn: boolean;
  onLogoutClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onAdminClick,
  isAdminLoggedIn,
  onLogoutClick,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-xs">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight flex items-center gap-1.5">
              남초회 도서관
              <span className="text-[10px] font-semibold bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                농학과
              </span>
            </h1>
            <p className="text-[11px] text-slate-500">방송통신대학교 스터디 교재 관리</p>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex items-center gap-2">
          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2">
              <span className="text-xs bg-purple-50 text-purple-700 font-semibold px-2.5 py-1 rounded-full border border-purple-200 hidden sm:inline-block">
                관리자 모드
              </span>
              <button
                onClick={onLogoutClick}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors border border-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                로그아웃
              </button>
            </div>
          ) : (
            <button
              onClick={onAdminClick}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-primary-700 bg-slate-100 hover:bg-primary-50 px-3.5 py-2 rounded-lg transition-colors border border-slate-200"
            >
              <Shield className="w-3.5 h-3.5 text-slate-500" />
              관리자 로그인
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
