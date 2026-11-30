import React from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Printer,
  LogOut,
  Shield,
  CreditCard,
  CheckCircle2,
  Lock,
} from "lucide-react";

export function StudentPortal({ student, onLogout }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-md border-b-4 border-amber-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        <div className="flex items-center space-x-3.5">
          <img
            src={student.avatar}
            alt={student.name}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-md shrink-0"
          />
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Logged In • Student Portal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
              Welcome, {student.name}
            </h2>
            <p className="text-xs text-blue-200 font-mono mt-0.5">
              Roll No: <strong>{student.rollNo}</strong> • {student.branch}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <div className="hidden sm:flex items-center space-x-1 px-3 py-2 bg-blue-950/60 rounded-xl text-xs text-blue-200 border border-blue-800/60">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Profile Verified</span>
          </div>

          <button
            onClick={onLogout}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-rose-600/80 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Card View */}
      <div className="flex flex-col items-center space-y-4">
        <div className="w-full max-w-md flex items-center justify-between text-xs px-1 no-print">
          <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-blue-700" />
            <span>Your Official IET DAVV Identity Card</span>
          </span>
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-sm transition-transform active:scale-95 text-xs"
          >
            <Printer className="w-3.5 h-3.5 text-amber-300" />
            <span>Print ID Card</span>
          </button>
        </div>

        {/* OFFICIAL PVC IDENTITY CARD */}
        <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-300 printable-id-card">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white p-4 text-center border-b-4 border-amber-400 relative">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-9 h-9 rounded-xl bg-amber-400 text-blue-950 font-black text-sm flex items-center justify-center shadow-md">
                IET
              </div>
              <div>
                <h3 className="font-extrabold text-xs sm:text-sm tracking-tight uppercase leading-tight">
                  Institute of Engineering & Technology
                </h3>
                <p className="text-[10px] text-amber-300 font-semibold uppercase tracking-wider">
                  Devi Ahilya Vishwavidyalaya, Indore (M.P.)
                </p>
              </div>
            </div>
            <div className="mt-1.5 text-[8px] text-blue-200 font-mono tracking-wider border-t border-blue-800 pt-1">
              AUTONOMOUS INSTITUTE • AICTE APPROVED • NAAC A+ GRADE
            </div>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono bg-blue-100 text-blue-900 font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                STUDENT IDENTITY CARD
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-800">
                ACTIVE
              </span>
            </div>

            {/* Photo & Details */}
            <div className="flex gap-4 items-start">
              <div className="relative shrink-0">
                <img
                  src={student.avatar}
                  alt={student.name}
                  className="w-24 h-32 object-cover rounded-xl border-2 border-blue-900 shadow-sm"
                />
                <div className="absolute -bottom-1.5 inset-x-0 mx-auto w-max bg-amber-400 text-blue-950 text-[8px] font-black px-1.5 py-0.5 rounded border border-blue-900">
                  {student.batch ? student.batch.split(" - ")[0] : "IET"}
                </div>
              </div>

              <div className="flex-1 space-y-1.5 text-xs min-w-0">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Student Name:</span>
                  <h4 className="font-extrabold text-slate-900 text-base leading-tight truncate">
                    {student.name}
                  </h4>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Enrollment / Roll No:</span>
                  <span className="font-mono font-black text-blue-800 text-sm">
                    {student.rollNo}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Branch:</span>
                  <span className="font-bold text-slate-800 text-xs truncate block">
                    {student.branch}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1 pt-1 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[9px]">Blood Group:</span>
                    <span className="font-bold text-rose-700 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                      {student.bloodGroup}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px]">Valid Till:</span>
                    <span className="font-mono text-slate-700 font-semibold">
                      {student.validTill || "JUN-2026"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scannable Gate QR Code Section */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
              <div className="space-y-1 flex-1">
                <div className="flex items-center space-x-1 text-slate-800 font-bold text-xs">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Security Verification QR</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                  Official scannable identity QR for university gate access.
                </p>
                <div className="text-[9px] font-mono text-slate-400">
                  ID: {student.rollNo}
                </div>
              </div>

              <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm shrink-0">
                <QRCodeSVG
                  value={student.qrData || `IET-DAVV:${student.rollNo}:${student.name}`}
                  size={80}
                  level="H"
                />
              </div>
            </div>

            {/* Footer Seal & Signature */}
            <div className="flex items-end justify-between pt-2 border-t border-dashed border-slate-200 text-center">
              <div className="text-left text-[10px] text-slate-500">
                <div>Khandwa Road Campus</div>
                <div>Indore, M.P. - 452017</div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-xs text-blue-950 font-bold">
                  Dr. Sanjiv Tokekar
                </div>
                <div className="text-[9px] font-bold text-slate-500 uppercase">
                  Director, IET-DAVV
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Print Button below card */}
        <button
          onClick={handlePrint}
          className="w-full max-w-md py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-md text-xs sm:text-sm flex items-center justify-center space-x-2 transition-transform active:scale-98 no-print"
        >
          <Printer className="w-4 h-4 text-amber-300" />
          <span>Print Official ID Card</span>
        </button>

        {/* Admin authority notice */}
        <div className="max-w-md w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center no-print text-[11px] text-slate-500 flex items-center justify-center space-x-1.5">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Official Institutional Record: Only College Administration (Admin) is authorized to edit student profile and card data.</span>
        </div>
      </div>
    </div>
  );
}
