import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  QrCode,
  UserCheck,
  ClipboardList,
  Clock,
  RotateCcw,
  Settings,
  Menu,
  X,
  MapPin,
  User,
} from "lucide-react";
import { getGuardSettings } from "../utils/storage";

export function Header({ activeTab, setActiveTab, onResetData, onOpenSettings }) {
  const [time, setTime] = useState(new Date());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState(getGuardSettings());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      setSettings(getGuardSettings());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    {
      id: "scanner",
      label: "Gate Scanner",
      sublabel: "Camera & ID Card Match",
      icon: ShieldCheck,
    },
    {
      id: "visitors",
      label: "Visitor Counter",
      sublabel: "Separate E-Pass Desk",
      icon: UserCheck,
    },
    {
      id: "idcards",
      label: "Student Directory",
      sublabel: "Edit Records & PVC Cards",
      icon: QrCode,
    },
    {
      id: "logs",
      label: "Movement Logs",
      sublabel: "Audit Trail & CSV Export",
      icon: ClipboardList,
    },
  ];

  return (
    <>
      <header className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white shadow-lg sticky top-0 z-40 border-b border-blue-900/60">
        {/* Top Mini Operational Bar */}
        <div className="bg-black/30 border-b border-white/5 py-1 px-4 sm:px-6 lg:px-8 text-[11px] text-blue-200/90 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-x-auto whitespace-nowrap">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-amber-400" />
              <span className="text-white font-medium">{settings.gateName}</span>
            </span>
            <span className="text-blue-400">•</span>
            <span className="flex items-center space-x-1">
              <User className="w-3 h-3 text-emerald-400" />
              <span>{settings.guardName}</span>
            </span>
            <span className="hidden sm:inline-block text-blue-400">•</span>
            <span className="hidden sm:inline-block text-blue-300 font-mono">{settings.shift}</span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-mono text-emerald-300 font-bold">
              {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* College Crest & Title */}
            <div
              className="flex items-center space-x-3 cursor-pointer select-none"
              onClick={() => setActiveTab("scanner")}
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-200 flex items-center justify-center shadow-md text-blue-950 font-black text-lg tracking-tighter border-2 border-white/90 shrink-0">
                IET
              </div>
              <div>
                <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-white leading-tight flex items-center gap-1.5">
                  IET-DAVV <span className="text-amber-400 font-semibold text-sm sm:text-base">Campus GatePass</span>
                </h1>
                <p className="text-[11px] text-blue-200/80 hidden sm:block">
                  Institute of Engineering & Technology • Devi Ahilya Vishwavidyalaya, Indore
                </p>
                <p className="text-[10px] text-blue-200/90 sm:hidden">
                  Real-time Gate Verification Terminal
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
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 border border-blue-400/40"
                        : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-amber-300" : "text-blue-300"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Quick Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenSettings}
                className="flex items-center space-x-1.5 bg-white/10 hover:bg-white/15 text-blue-100 hover:text-white font-semibold px-3 py-1.5 rounded-xl text-xs border border-white/10 transition-colors"
                title="Gate Terminal Settings"
              >
                <Settings className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">Settings</span>
              </button>

              <button
                onClick={onResetData}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-blue-200 hover:text-white border border-white/10 transition-colors"
                title="Reset Database to Defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              {/* Mobile Menu Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-white/10 text-white"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-slate-950/95 border-t border-slate-800 px-4 pt-3 pb-4 space-y-1.5 backdrop-blur-md">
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
                    isActive ? "bg-blue-600 text-white" : "text-blue-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-300" />
                  <div className="text-left">
                    <div>{item.label}</div>
                    <div className="text-[10px] text-blue-300 font-normal">{item.sublabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-2xl safe-area-bottom">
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
