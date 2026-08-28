import React from "react";
import { Activity } from "lucide-react";

interface NavbarProps {
  activeView: "home" | "chat";
  onNavigate: (view: "home" | "chat") => void;
  onOpenPricing: () => void;
  userPlan: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView: _activeView,
  onNavigate,
  onOpenPricing: _onOpenPricing,
  userPlan: _userPlan,
}) => {
  return (
    <header id="main-header" className="sticky top-0 z-30 bg-[#0f0f12]/95 backdrop-blur border-b border-[#26262b] text-[#e0e0e0] shadow-md" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo & Tagline */}
          <div
            id="brand-logo-btn"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#16161a] border border-[#26262b] group-hover:border-blue-500/50 flex items-center justify-center text-blue-400 font-bold shadow-sm transition">
              <Activity className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <span className="font-black text-base sm:text-lg tracking-tight text-[#f3f3f5]">
                AQT
              </span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};
