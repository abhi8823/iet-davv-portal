import React, { useState } from "react";
import {
  UserPlus,
  Lock,
  User,
  Eye,
  EyeOff,
  Upload,
  AlertCircle,
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  Database,
  Search,
} from "lucide-react";
import { verifyStudentFromCollegeDB } from "../utils/collegeDB";

export function StudentRegister({ onRegisterSuccess, onSwitchToLogin, existingStudents }) {
  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    appNo: "",
    password: "",
    confirmPassword: "",
    fatherName: "",
    branch: "Computer Engineering",
    batch: "2026 - 2030",
    semester: "I Semester",
    bloodGroup: "O+",
    phone: "",
    validTill: "30-JUN-2030",
    avatar: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23F1F5F9'/%3E%3Ccircle cx='50' cy='38' r='20' fill='%2394A3B8'/%3E%3Cpath d='M50 64 C30 64 16 78 16 94 C26 100 38 100 50 100 C62 100 74 100 84 94 C84 78 70 64 50 64 Z' fill='%2394A3B8'/%3E%3C/svg%3E",
  });

  const [verificationStatus, setVerificationStatus] = useState(null); // null | { verified: boolean, message: string }
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "rollNo") {
      setVerificationStatus(null);
    }
    if (errorMessage) setErrorMessage("");
  };

  // Real-time Database Verification against College Master Records
  const handleVerifyRollNo = () => {
    if (!formData.rollNo.trim()) {
      setErrorMessage("Please enter your IET Roll No (e.g. 26C1001) or JEE Application No.");
      return;
    }

    const cleanInput = formData.rollNo.trim().toUpperCase();

    // Check if already registered in system
    const alreadyRegistered = existingStudents.some(
      (s) =>
        s.rollNo.toUpperCase() === cleanInput ||
        (s.appNo && s.appNo.toString() === cleanInput)
    );
    if (alreadyRegistered) {
      setErrorMessage(
        `Roll / Application No "${cleanInput}" has already generated an ID card. Please login with your password.`
      );
      setVerificationStatus({ verified: false, message: "Already registered in system." });
      return;
    }

    const result = verifyStudentFromCollegeDB(cleanInput);

    if (result.verified && result.studentData) {
      const data = result.studentData;
      setVerificationStatus({
        verified: true,
        message: `Verified IET DAVV Student: ${data.name} (${data.branch})`,
      });
      // Auto-fill verified fields from college database!
      setFormData((prev) => ({
        ...prev,
        rollNo: data.rollNo,
        appNo: data.appNo || "",
        name: data.name,
        branch: data.branch,
        batch: data.batch || prev.batch,
        semester: data.semester || prev.semester,
        fatherName: data.fatherName || prev.fatherName,
        bloodGroup: data.bloodGroup || prev.bloodGroup,
      }));
      setErrorMessage("");
    } else {
      setVerificationStatus({
        verified: false,
        message: result.message,
      });
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    const formattedRoll = formData.rollNo.toUpperCase().trim();

    // 1. Must be verified from college database
    if (!verificationStatus || !verificationStatus.verified) {
      setErrorMessage("Please click 'Verify with College DB' before submitting registration.");
      return;
    }

    // 2. Check if Roll No already registered
    const exists = existingStudents.some((s) => s.rollNo.toUpperCase() === formattedRoll);
    if (exists) {
      setErrorMessage(
        `Roll Number "${formattedRoll}" is already registered. Please login with your password.`
      );
      return;
    }

    // 3. Validate password
    if (formData.password.length < 4) {
      setErrorMessage("Password must be at least 4 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both password fields.");
      return;
    }

    // 4. Create student record
    const newStudent = {
      ...formData,
      rollNo: formattedRoll,
      id: formattedRoll,
      password: formData.password,
      qrData: `IET-DAVV:STUDENT:${formattedRoll}:${formData.name}:${formData.branch}:${formData.batch}:${formData.bloodGroup}`,
    };

    onRegisterSuccess(newStudent);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="p-2.5 bg-blue-100 text-blue-900 rounded-2xl">
            <UserPlus className="w-5 h-5 text-blue-700" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Student Registration & Verification
            </h2>
            <p className="text-xs text-slate-500">
              Verified against IET DAVV Institutional Enrollment Database
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-xs text-blue-700 hover:text-blue-900 font-bold flex items-center space-x-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </button>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2 font-medium">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: ROLL NUMBER & COLLEGE DATABASE VERIFICATION */}
      <div className="p-4 bg-slate-50 border-2 border-dashed border-blue-200 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <label className="block font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
            <Database className="w-4 h-4 text-blue-600" />
            <span>Step 1: Verify Roll Number with College Database</span>
          </label>
          <span className="text-[10px] text-blue-700 font-semibold bg-blue-100 px-2 py-0.5 rounded-full">
            Mandatory Check
          </span>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              name="rollNo"
              value={formData.rollNo}
              onChange={handleInputChange}
              placeholder="Enter IET Roll No (e.g. 26C1001) or JEE App No (e.g. 260310713748)"
              className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl bg-white text-xs uppercase font-mono font-bold tracking-wider focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={handleVerifyRollNo}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-transform active:scale-95 flex items-center space-x-1.5 shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Verify with DB</span>
          </button>
        </div>

        {/* Verification Status Banner */}
        {verificationStatus && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-fade-in ${
              verificationStatus.verified
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-rose-50 border border-rose-200 text-rose-800"
            }`}
          >
            {verificationStatus.verified ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{verificationStatus.message}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Student Full Name */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Student Full Name (Auto-filled on verification) *
          </label>
          <input
            type="text"
            required
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Verified Student Name"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* STEP 2: UNIQUE PASSWORD CREATION */}
        <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-3">
          <div className="flex items-center space-x-1.5 text-blue-900 font-bold text-xs">
            <Lock className="w-4 h-4 text-blue-600" />
            <span>Step 2: Create Your Unique Student Login Password</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Choose Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="At least 4 characters"
                  className="w-full pl-3 pr-9 py-2 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Confirm Password *</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Re-enter password"
                  className="w-full pl-3 pr-9 py-2 border border-slate-300 rounded-xl bg-white text-xs focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Branch / Department */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Department / Branch *</label>
          <select
            name="branch"
            value={formData.branch}
            onChange={handleInputChange}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
          >
            <option value="Computer Engineering">Computer Engineering (CSE)</option>
            <option value="CSBS">Computer Science & Business Systems (CSBS)</option>
            <option value="Information Technology">Information Technology (IT)</option>
            <option value="Electronics & Telecommunication">Electronics & Telecommunication (ETC)</option>
            <option value="Electronics & Instrumentation">Electronics & Instrumentation (EI)</option>
            <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
            <option value="Civil Engineering">Civil Engineering (CE)</option>
            <option value="Electrical & Electronics Engineering">Electrical & Electronics Engineering (EEE)</option>
            <option value="Industrial Production Engineering">Industrial Production Engineering (IPE)</option>
          </select>
        </div>

        {/* Batch & Semester */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Academic Batch</label>
            <input
              type="text"
              name="batch"
              value={formData.batch}
              onChange={handleInputChange}
              placeholder="e.g. 2022 - 2026"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Current Semester</label>
            <input
              type="text"
              name="semester"
              value={formData.semester}
              onChange={handleInputChange}
              placeholder="e.g. VI Semester"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs"
            />
          </div>
        </div>

        {/* Blood Group & Mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
            <select
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs font-bold text-rose-700"
            >
              <option value="O+">O+</option>
              <option value="A+">A+</option>
              <option value="B+">B+</option>
              <option value="AB+">AB+</option>
              <option value="O-">O-</option>
              <option value="A-">A-</option>
              <option value="B-">B-</option>
              <option value="AB-">AB-</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Student Mobile Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+91 98260 XXXXX"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs font-mono"
            />
          </div>
        </div>

        {/* Father's Name */}
        <div>
          <label className="block font-bold text-slate-700 mb-1">Father's Full Name</label>
          <input
            type="text"
            name="fatherName"
            value={formData.fatherName}
            onChange={handleInputChange}
            placeholder="Father's Full Name"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-xs"
          />
        </div>

        {/* Student Photo */}
        <div>
          <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
            <span>Student Photograph</span>
            <span className="text-[10px] text-slate-400 font-normal">Upload photo from device</span>
          </label>
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <img
              src={formData.avatar}
              alt="Preview"
              className="w-12 h-14 object-cover rounded-xl border border-slate-300 shadow-sm shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <input
                type="text"
                name="avatar"
                value={formData.avatar?.startsWith("data:image/svg") ? "" : formData.avatar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    avatar:
                      e.target.value ||
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23F1F5F9'/%3E%3Ccircle cx='50' cy='38' r='20' fill='%2394A3B8'/%3E%3Cpath d='M50 64 C30 64 16 78 16 94 C26 100 38 100 50 100 C62 100 74 100 84 94 C84 78 70 64 50 64 Z' fill='%2394A3B8'/%3E%3C/svg%3E",
                  }))
                }
                placeholder="Or paste photo URL here"
                className="w-full px-2.5 py-1 text-[11px] border border-slate-200 rounded-lg bg-white"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-950 hover:to-indigo-950 text-white font-extrabold rounded-2xl shadow-md text-xs sm:text-sm transition-transform active:scale-98 flex items-center justify-center space-x-2"
        >
          <CreditCard className="w-4 h-4 text-amber-300" />
          <span>Verify & Generate My Official ID Card</span>
        </button>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center">
        <span className="text-xs text-slate-500">Already registered? </span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
        >
          Login with your Roll No & Password
        </button>
      </div>
    </div>
  );
}
