import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  QrCode,
  UserCheck,
  ClipboardList,
  Clock,
  RotateCcw,
  BookOpen,
  Menu,
  X,
} from "lucide-react";

export function Navbar({ activeTab, setActiveTab, onResetData, onOpenGuide }) {
  const [time, setTime] = useState(new Date());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    {
      id: "scanner",
      label: "Guard Scanner",
      icon: ShieldCheck,
    },
    {
      id: "visitors",
      label: "Visiting Counter",
      icon: UserCheck,
    },
    {
      id: "idcards",
      label: "Student Directory",
      icon: QrCode,
    },
    {
      id: "logs",
      label: "Gate Activity Logs",
      icon: ClipboardList,
    },
  ];

  return (
    <>
      <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white shadow-md sticky top-0 z-40 border-b border-blue-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* College Logo & Title */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => setActiveTab("scanner")}
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center shadow-md text-blue-950 font-black text-lg tracking-tighter border-2 border-white/90 shrink-0">
                IET
              </div>
              <div>
                <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-white leading-tight">
                  IET-DAVV <span className="text-amber-300 font-semibold">GatePass</span>
                </h1>
                <p className="text-[11px] text-blue-200/80 hidden sm:block">
                  Institute of Engineering & Technology, Devi Ahilya Vishwavidyalaya, Indore
                </p>
                <p className="text-[10px] text-blue-200/90 sm:hidden">
                  Campus Security & Verification
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30 border border-blue-400/30"
                        : "text-blue-100/90 hover:bg-blue-800/60 hover:text-white"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-amber-300" : "text-blue-300"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Clock & Deployment Docs */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Live Clock */}
              <div className="hidden md:flex items-center space-x-1.5 bg-blue-950/70 border border-blue-800/60 rounded-xl px-3 py-1.5 text-xs text-blue-200 font-mono">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              </div>

              {/* Deployment & Project Documentation Button */}
              <button
                onClick={onOpenGuide}
                className="flex items-center space-x-1.5 bg-blue-800/70 hover:bg-blue-700 text-blue-100 hover:text-white font-semibold px-3 py-1.5 rounded-xl text-xs border border-blue-700/60 transition-colors"
                title="System Architecture & Deployment Guide"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">Deployment Guide</span>
                <span className="sm:hidden">Guide</span>
              </button>

              {/* Reset Data Button */}
              <button
                onClick={onResetData}
                className="p-1.5 rounded-xl bg-blue-800/50 hover:bg-blue-700 text-blue-200 hover:text-white border border-blue-700/50 transition-colors"
                title="Reset Database to Defaults"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Mobile Menu Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-blue-800/60 text-white"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-blue-950/95 border-t border-blue-800 px-4 pt-3 pb-4 space-y-1.5 backdrop-blur-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive ? "bg-blue-600 text-white" : "text-blue-100 hover:bg-blue-900"
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-300" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-xl safe-area-bottom">
        <div className="grid grid-cols-4 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2 px-1 text-center transition-all ${
                  isActive ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600 font-medium"
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-all ${
                    isActive ? "bg-blue-50 text-blue-600" : ""
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 line-clamp-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
