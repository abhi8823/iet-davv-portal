import React, { useState } from "react";
import { Lock, User, Eye, EyeOff, ShieldCheck, X, AlertCircle } from "lucide-react";

export function AdminLoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  // Default credentials:
  // Admin ID: admin
  // Password: admin123
  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage("");

    const cleanId = adminId.trim().toLowerCase();
    const cleanPass = password.trim();

    if (
      (cleanId === "admin" || cleanId === "admin@ietdavv.edu.in" || cleanId === "ietadmin") &&
      cleanPass === "admin123"
    ) {
      onLoginSuccess();
      onClose();
      setAdminId("");
      setPassword("");
    } else {
      setErrorMessage("Invalid Admin ID or Password. Please check credentials.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-blue-100 text-blue-900 rounded-2xl">
              <Lock className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                Admin Panel Login
              </h3>
              <p className="text-xs text-slate-500">IET DAVV Institutional Security</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="mt-4 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Admin Username / ID</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="Enter Admin ID (e.g. admin)"
                className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Admin Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-bold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-950 hover:to-indigo-950 text-white rounded-xl font-bold shadow-md shadow-blue-950/20 flex items-center justify-center space-x-1.5 transition-transform active:scale-95"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Login to Admin Panel</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
