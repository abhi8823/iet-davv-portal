import React, { useState, useEffect } from "react";
import {
  Lock,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  X,
} from "lucide-react";
import { StudentLogin } from "./components/StudentLogin";
import { StudentRegister } from "./components/StudentRegister";
import { StudentPortal } from "./components/StudentPortal";
import { AdminExcelSheet } from "./components/AdminExcelSheet";
import { AdminLoginModal } from "./components/AdminLoginModal";
import { QRCodeSVG } from "qrcode.react";
import "./App.css";

const STORAGE_KEY = "iet_davv_registered_students";
const AUTH_STORAGE_KEY = "iet_davv_auth_session";

export default function App() {
  const [savedStudents, setSavedStudents] = useState([]);
  const [currentUser, setCurrentUser] = useState(null); // null | { role: 'student', data: student } | { role: 'admin' }
  const [authView, setAuthView] = useState("login"); // 'login' | 'register'
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [previewCardModal, setPreviewCardModal] = useState(null);

  // Initialize students & session from server and storage with auto-sync
  const syncStudents = (updatedList) => {
    setSavedStudents(updatedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      fetch("/api/registered-students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedList),
      }).catch(() => {});
    } catch {}
  };

  useEffect(() => {
    let localList = [];
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        localList = Array.isArray(parsed)
          ? parsed.filter((s) => !(s.rollNo === "0801CS221001" && s.password === "123456"))
          : [];
        setSavedStudents(localList);
      }
    } catch {}

    // Fetch latest shared data from server
    const fetchServerStudents = () => {
      fetch("/api/registered-students")
        .then((res) => {
          if (!res.ok) throw new Error("Sync endpoint unavailable");
          const initialized = res.headers.get("X-Store-Initialized") === "true";
          return res.json().then((serverList) => ({ initialized, serverList }));
        })
        .then(({ initialized, serverList }) => {
          if (Array.isArray(serverList)) {
            if (initialized || serverList.length > 0) {
              setSavedStudents(serverList);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(serverList));
            } else if (localList.length > 0) {
              // Seed server only when server file has not been initialized yet
              fetch("/api/registered-students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localList),
              }).catch(() => {});
            }
          }
        })
        .catch(() => {});
    };

    fetchServerStudents();
    const interval = setInterval(fetchServerStudents, 3000);
    window.addEventListener("focus", fetchServerStudents);

    const session = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (session) {
      try {
        setCurrentUser(JSON.parse(session));
      } catch {}
    }

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", fetchServerStudents);
    };
  }, []);

  // Save session helper
  const setSession = (user) => {
    setCurrentUser(user);
    if (user) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  // Student Registration Success
  const handleRegisterSuccess = (newStudent) => {
    const updated = [newStudent, ...savedStudents];
    syncStudents(updated);

    // Auto login as the registered student
    const studentUser = { role: "student", data: newStudent };
    setSession(studentUser);

    setSuccessMessage(`Registration successful! Welcome, ${newStudent.name}. Your ID Card is generated.`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Student Login Success
  const handleStudentLoginSuccess = (student) => {
    const studentUser = { role: "student", data: student };
    setSession(studentUser);
    setSuccessMessage(`Welcome back, ${student.name}!`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Student Profile Update (supports Roll No edit without duplicating)
  const handleUpdateStudentProfile = (updatedStudent, previousRollNo = null) => {
    const matchRoll = (previousRollNo || updatedStudent.rollNo || "").toUpperCase();
    const newRoll = (updatedStudent.rollNo || "").toUpperCase();
    const exists = savedStudents.some((s) => s.rollNo.toUpperCase() === matchRoll);
    let updatedList;
    if (exists) {
      updatedList = savedStudents
        .filter((s) => matchRoll === newRoll || s.rollNo.toUpperCase() !== newRoll)
        .map((s) => (s.rollNo.toUpperCase() === matchRoll ? updatedStudent : s));
    } else if (savedStudents.some((s) => s.rollNo.toUpperCase() === newRoll)) {
      updatedList = savedStudents.map((s) =>
        s.rollNo.toUpperCase() === newRoll ? updatedStudent : s
      );
    } else {
      updatedList = [updatedStudent, ...savedStudents];
    }
    syncStudents(updatedList);

    if (
      currentUser &&
      currentUser.role === "student" &&
      currentUser.data.rollNo.toUpperCase() === matchRoll
    ) {
      const updatedUser = { role: "student", data: updatedStudent };
      setSession(updatedUser);
    }

    setSuccessMessage(`Profile for ${updatedStudent.name} (${updatedStudent.rollNo}) saved successfully!`);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Student Password Reset
  const handleResetPassword = (rollNo, newPassword) => {
    const cleanRoll = rollNo.trim().toUpperCase();
    const updated = savedStudents.map((s) => {
      if (
        (s.rollNo && s.rollNo.toUpperCase() === cleanRoll) ||
        (s.appNo && s.appNo.toString() === cleanRoll)
      ) {
        return { ...s, password: newPassword };
      }
      return s;
    });

    syncStudents(updated);
    return true;
  };

  // Admin Login Success
  const handleAdminLoginSuccess = () => {
    const adminUser = { role: "admin" };
    setSession(adminUser);
    setShowAdminModal(false);
    setSuccessMessage("Admin authenticated! Welcome to the Master Excel Data Panel.");
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Logout
  const handleLogout = () => {
    setSession(null);
    setAuthView("login");
    setSuccessMessage("Logged out successfully.");
    setTimeout(() => setSuccessMessage(null), 2500);
  };

  // Admin delete student
  const handleDeleteStudentByAdmin = (rollNo) => {
    if (window.confirm(`Are you sure you want to delete student with Roll No "${rollNo}"?`)) {
      const updated = savedStudents.filter((s) => s.rollNo !== rollNo);
      syncStudents(updated);
    }
  };

  // Admin edit student
  const handleEditStudentByAdmin = (student) => {
    // Switch to preview or edit
    setPreviewCardModal(student);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased font-sans flex flex-col justify-between">
      <div>
        {/* Navigation Bar */}
        <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white py-3.5 px-4 sm:px-6 shadow-md border-b-4 border-amber-400 no-print sticky top-0 z-40">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            {/* College Crest & Title */}
            <div
              className="flex items-center space-x-3 cursor-pointer select-none"
              onClick={() => {
                if (!currentUser) setAuthView("login");
              }}
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-blue-950 font-black text-xl flex items-center justify-center shadow-md border-2 border-white shrink-0">
                IET
              </div>
              <div>
                <h1 className="font-extrabold text-sm sm:text-lg tracking-tight text-white leading-tight">
                  Institute of Engineering & Technology (IET)
                </h1>
                <p className="text-[11px] sm:text-xs text-amber-300 font-semibold tracking-wide">
                  Devi Ahilya Vishwavidyalaya, Indore • Student ID & Portal
                </p>
              </div>
            </div>

            {/* Header Right Action Area */}
            <div className="flex items-center space-x-2">
              {/* STATE 1: GUEST (NOT LOGGED IN) */}
              {!currentUser && (
                <>
                  <button
                    onClick={() => setAuthView("login")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      authView === "login"
                        ? "bg-blue-600 text-white shadow-sm border border-blue-400/50"
                        : "text-blue-200 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Student Login
                  </button>

                  <button
                    onClick={() => setAuthView("register")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      authView === "register"
                        ? "bg-blue-600 text-white shadow-sm border border-blue-400/50"
                        : "text-blue-200 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Student Register
                  </button>

                  <button
                    onClick={() => setShowAdminModal(true)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black shadow-sm transition-transform active:scale-95 ml-1"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </button>
                </>
              )}

              {/* STATE 2: STUDENT LOGGED IN */}
              {currentUser && currentUser.role === "student" && (
                <div className="flex items-center space-x-2">
                  <div className="hidden sm:flex items-center space-x-2 bg-blue-950/70 border border-blue-800 px-3 py-1 rounded-xl text-xs text-blue-200">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {currentUser.data.name} (<strong>{currentUser.data.rollNo}</strong>)
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-rose-600/80 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}

              {/* STATE 3: ADMIN LOGGED IN */}
              {currentUser && currentUser.role === "admin" && (
                <div className="flex items-center space-x-2">
                  <span className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Admin: admin</span>
                  </span>

                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-rose-600/80 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Notification Banner */}
        {successMessage && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 no-print">
            <div className="bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between text-xs sm:text-sm animate-fade-in font-medium">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
                <span>{successMessage}</span>
              </div>
              <button
                onClick={() => setSuccessMessage(null)}
                className="text-emerald-200 hover:text-white text-xs font-bold"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* MAIN BODY */}
        <main className={`max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 ${previewCardModal ? "no-print" : ""}`}>
          {/* 1. STUDENT LOGGED IN -> Show Personal Student Portal */}
          {currentUser && currentUser.role === "student" && (
            <StudentPortal
              student={currentUser.data}
              onLogout={handleLogout}
            />
          )}

          {/* 2. ADMIN LOGGED IN -> Show Excel Master Sheet */}
          {currentUser && currentUser.role === "admin" && (
            <AdminExcelSheet
              students={savedStudents}
              onEditStudent={handleEditStudentByAdmin}
              onDeleteStudent={handleDeleteStudentByAdmin}
              onViewCard={(st) => setPreviewCardModal(st)}
              onUpdateStudent={handleUpdateStudentProfile}
              onAddNew={() => {
                setSession(null);
                setAuthView("register");
              }}
            />
          )}

          {/* 3. GUEST MODE -> Student Login vs Registration */}
          {!currentUser && (
            <div>
              {authView === "login" ? (
                <StudentLogin
                  onLoginSuccess={handleStudentLoginSuccess}
                  onSwitchToRegister={() => setAuthView("register")}
                  onResetPassword={handleResetPassword}
                  students={savedStudents}
                />
              ) : (
                <StudentRegister
                  onRegisterSuccess={handleRegisterSuccess}
                  onSwitchToLogin={() => setAuthView("login")}
                  existingStudents={savedStudents}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-4 border-t border-slate-800 no-print mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center space-x-2 text-slate-200 font-bold">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Institute of Engineering & Technology, DAVV Indore</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Student Identity, Login & Master Registry Portal • NAAC A+
          </div>
        </div>
      </footer>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Admin Quick Card Preview Modal */}
      {previewCardModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden printable-id-card relative">
            <button
              onClick={() => setPreviewCardModal(null)}
              className="absolute top-3 right-3 z-10 text-white/70 hover:text-white p-1 rounded-lg no-print"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white p-4 text-center border-b-4 border-amber-400">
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
                  VALID
                </span>
              </div>

              {/* Photo & Details */}
              <div className="flex gap-4 items-start">
                <img
                  src={previewCardModal.avatar}
                  alt={previewCardModal.name}
                  className="w-24 h-32 object-cover rounded-xl border-2 border-blue-900 shadow-sm shrink-0"
                />

                <div className="flex-1 space-y-1.5 text-xs min-w-0">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Student Name:</span>
                    <h4 className="font-extrabold text-slate-900 text-base leading-tight truncate">
                      {previewCardModal.name}
                    </h4>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Enrollment / Roll No:</span>
                    <span className="font-mono font-black text-blue-800 text-sm">
                      {previewCardModal.rollNo}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Branch:</span>
                    <span className="font-bold text-slate-800 text-xs truncate block">
                      {previewCardModal.branch}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 pt-1 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[9px]">Blood Group:</span>
                      <span className="font-bold text-rose-700 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                        {previewCardModal.bloodGroup}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Valid Till:</span>
                      <span className="font-mono text-slate-700 font-semibold">
                        {previewCardModal.validTill || "JUN-2026"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="font-bold text-xs text-slate-800">Security Verification QR</div>
                  <div className="text-[9px] font-mono text-slate-400">ID: {previewCardModal.rollNo}</div>
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm shrink-0">
                  <QRCodeSVG
                    value={previewCardModal.qrData || `IET-DAVV:${previewCardModal.rollNo}:${previewCardModal.name}`}
                    size={75}
                    level="H"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                >
                  Print ID Card
                </button>
                <button
                  onClick={() => setPreviewCardModal(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
