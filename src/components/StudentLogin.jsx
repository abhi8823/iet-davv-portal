import React, { useState } from "react";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  Search,
  Database,
  ShieldCheck,
} from "lucide-react";
import { verifyStudentFromCollegeDB } from "../utils/collegeDB";

export function StudentLogin({
  onLoginSuccess,
  onSwitchToRegister,
  onResetPassword,
  students,
}) {
  const [viewMode, setViewMode] = useState("LOGIN"); // "LOGIN" | "FORGOT_PASSWORD"
  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successNotice, setSuccessNotice] = useState("");

  // Forgot Password States
  const [forgotRoll, setForgotRoll] = useState("");
  const [forgotVerifiedStudent, setForgotVerifiedStudent] = useState(null);
  const [forgotRegisteredRecord, setForgotRegisteredRecord] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotError, setForgotError] = useState("");

  // Handle standard student login
  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessNotice("");

    const cleanInput = rollNo.trim().toUpperCase();
    const cleanPass = password.trim();

    if (!cleanInput) {
      setErrorMessage("Please enter your Roll Number or JEE Application Number.");
      return;
    }

    // 1. Find student in registered students list
    const student = (students || []).find(
      (s) =>
        (s.rollNo && s.rollNo.toUpperCase() === cleanInput) ||
        (s.appNo && s.appNo.toString() === cleanInput)
    );

    if (!student) {
      // Check if student is in college master enrollment database
      const checkMaster = verifyStudentFromCollegeDB(cleanInput);
      if (checkMaster.verified && checkMaster.studentData) {
        setErrorMessage(
          `Hello ${checkMaster.studentData.name}! You are enrolled in IET DAVV, but you haven't created your login password yet. Please click "Register Here" below to generate your ID card.`
        );
      } else {
        setErrorMessage(
          "Roll Number not found in registered students. If you haven't created an ID card yet, please click 'Register Here'."
        );
      }
      return;
    }

    if (cleanPass !== student.password) {
      setErrorMessage(
        "Incorrect password. If you forgot your password, click 'Forgot Password?' below."
      );
      return;
    }

    onLoginSuccess(student);
  };

  // Step 1: Verify student Roll / App No from College Master Database
  const handleVerifyForgotRoll = (e) => {
    if (e) e.preventDefault();
    setForgotError("");
    setForgotVerifiedStudent(null);
    setForgotRegisteredRecord(null);

    const clean = forgotRoll.trim().toUpperCase();
    if (!clean) {
      setForgotError("Please enter your IET Roll No (e.g. 26C1001) or JEE Application No.");
      return;
    }

    // 1. Verify against College Master Database
    const masterCheck = verifyStudentFromCollegeDB(clean);
    if (!masterCheck.verified || !masterCheck.studentData) {
      setForgotError(
        masterCheck.message ||
          `Roll / Application No "${clean}" was not found in the uploaded College Master Database.`
      );
      return;
    }

    // 2. Check if student has already registered in the system
    const registered = (students || []).find(
      (s) =>
        (s.rollNo && s.rollNo.toUpperCase() === clean) ||
        (s.appNo && s.appNo.toString() === clean)
    );

    if (!registered) {
      setForgotError(
        `Verified College Record: ${masterCheck.studentData.name} (${masterCheck.studentData.branch}). However, you have not registered your ID card yet! Please click "Register Here" below to create your ID card & password.`
      );
      return;
    }

    // Successfully matched in College Database and has registered account!
    setForgotVerifiedStudent(masterCheck.studentData);
    setForgotRegisteredRecord(registered);
  };

  // Step 2: Submit New Password
  const handleResetSubmit = (e) => {
    e.preventDefault();
    setForgotError("");

    if (!forgotVerifiedStudent || !forgotRegisteredRecord) {
      setForgotError("Please click 'Verify with DB' first before setting a new password.");
      return;
    }

    if (newPassword.length < 4) {
      setForgotError("Password must be at least 4 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match. Please re-enter both password fields.");
      return;
    }

    // Update password in App state & localStorage
    if (onResetPassword) {
      onResetPassword(forgotRegisteredRecord.rollNo, newPassword);
    }

    // Switch back to login view with student roll number pre-filled
    setRollNo(forgotRegisteredRecord.rollNo);
    setPassword("");
    setViewMode("LOGIN");
    setSuccessNotice(
      `Password for ${forgotVerifiedStudent.name} (${forgotRegisteredRecord.rollNo}) has been successfully updated! Please enter your new password to log in.`
    );
    setTimeout(() => setSuccessNotice(""), 6000);

    // Reset forgot state
    setForgotRoll("");
    setForgotVerifiedStudent(null);
    setForgotRegisteredRecord(null);
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 animate-fade-in space-y-5">
      {/* ======================================================== */}
      {/* VIEW 1: FORGOT PASSWORD FLOW                             */}
      {/* ======================================================== */}
      {viewMode === "FORGOT_PASSWORD" ? (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-amber-100 text-amber-900 rounded-2xl">
                <KeyRound className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Reset Forgotten Password
                </h2>
                <p className="text-[11px] text-slate-500">
                  Verified with IET DAVV College Database
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setViewMode("LOGIN");
                setForgotError("");
              }}
              className="text-xs text-blue-700 hover:text-blue-900 font-bold flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>
          </div>

          {forgotError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start space-x-2 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{forgotError}</span>
            </div>
          )}

          {/* STEP 1: ROLL NUMBER / JEE APP NO VERIFICATION */}
          <div className="p-4 bg-slate-50 border border-blue-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="block font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Step 1: Match Roll No with College Database</span>
              </label>
              <span className="text-[10px] text-blue-700 font-semibold bg-blue-100 px-2 py-0.5 rounded-full">
                Database Check
              </span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={forgotRoll}
                  onChange={(e) => {
                    setForgotRoll(e.target.value);
                    if (forgotVerifiedStudent) setForgotVerifiedStudent(null);
                    if (forgotError) setForgotError("");
                  }}
                  placeholder="Roll No (26C1001) or JEE App No"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl bg-white text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleVerifyForgotRoll}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-transform active:scale-95 flex items-center space-x-1.5 shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Verify with DB</span>
              </button>
            </div>

            {/* Verified Student Badge */}
            {forgotVerifiedStudent && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 space-y-1 animate-fade-in">
                <div className="flex items-center space-x-1.5 font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>College Database Record Verified!</span>
                </div>
                <div className="text-[11px] text-emerald-700 pl-5">
                  <p>
                    <strong>Student Name:</strong> {forgotVerifiedStudent.name}
                  </p>
                  <p>
                    <strong>Department:</strong> {forgotVerifiedStudent.branch} (
                    {forgotVerifiedStudent.batch})
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: SET NEW PASSWORD (UNLOCKED UPON VERIFICATION) */}
          {forgotVerifiedStudent && (
            <form onSubmit={handleResetSubmit} className="space-y-3.5 animate-fade-in text-xs">
              <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-3">
                <div className="flex items-center space-x-1.5 text-blue-900 font-bold text-xs">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span>Step 2: Choose Your New Password</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 4 characters"
                      className="w-full pl-3 pr-9 py-2 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full pl-3 pr-9 py-2 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold rounded-2xl shadow-md text-xs sm:text-sm flex items-center justify-center space-x-2 transition-transform active:scale-98"
              >
                <KeyRound className="w-4 h-4 text-emerald-200" />
                <span>Reset & Save New Password</span>
              </button>
            </form>
          )}

          {/* Switch to Register */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">Don't have an ID card account yet?</p>
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="mt-1 inline-flex items-center space-x-1 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
            >
              <span>Register Here & Create Your ID & Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* ======================================================== */
        /* VIEW 2: STANDARD STUDENT LOGIN VIEW                      */
        /* ======================================================== */
        <>
          <div className="text-center space-y-1.5 pb-2 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-900 mx-auto flex items-center justify-center font-black text-lg shadow-sm border border-blue-200">
              <User className="w-6 h-6 text-blue-700" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">Student Portal Login</h2>
            <p className="text-xs text-slate-500">
              Enter your Roll Number & Password to access your IET DAVV Identity Card
            </p>
          </div>

          {successNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2 font-medium animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successNotice}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Roll / Application Number *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  placeholder="Enter Roll No (e.g. 26C1001) or JEE App No"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700">Password *</label>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("FORGOT_PASSWORD");
                    setForgotRoll(rollNo);
                    setForgotError("");
                    setForgotVerifiedStudent(null);
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center space-x-1"
                >
                  <KeyRound className="w-3 h-3 text-blue-500" />
                  <span>Forgot Password?</span>
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-950 hover:to-indigo-950 text-white font-extrabold rounded-2xl shadow-md text-xs sm:text-sm flex items-center justify-center space-x-2 transition-transform active:scale-98"
            >
              <LogIn className="w-4 h-4 text-amber-300" />
              <span>Login to Student Portal</span>
            </button>
          </form>

          {/* Switch to Register */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              New Student? Don't have an ID card yet?
            </p>
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="mt-1 inline-flex items-center space-x-1 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
            >
              <span>Register Here & Create Your ID & Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
