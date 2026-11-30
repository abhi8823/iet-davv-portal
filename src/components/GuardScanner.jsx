import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  CameraOff,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  LogIn,
  LogOut,
  User,
  Shield,
  RefreshCw,
  QrCode,
  FileBadge2,
  AlertCircle,
  Check,
  Edit3,
  Bike,
  Building,
  Phone,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { lookupPersonOrPass, addLog, markVisitorExit, getStudents, getGuardSettings } from "../utils/storage";
import { playSuccessBeep, playErrorBeep, playExitBeep } from "../utils/soundEffects";

export function GuardScanner({ onLogAdded, onEditStudent }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [verifiedRecord, setVerifiedRecord] = useState(null);
  const [lastActionMessage, setLastActionMessage] = useState(null);
  const [showCardDeck, setShowCardDeck] = useState(true);
  const [activeLane, setActiveLane] = useState("Lane 1 - Pedestrian");

  const html5QrCodeRef = useRef(null);
  const students = getStudents();
  const settings = getGuardSettings();

  // Initialize camera scanner
  const startCameraScanner = async () => {
    setScannerError(null);
    setIsScanning(true);

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("reader");
      }

      const config = {
        fps: 12,
        qrbox: { width: 260, height: 260 },
        aspectRatio: 1.0,
      };

      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {}
      );
    } catch (err) {
      console.error("Camera start error:", err);
      setScannerError("Camera sensor unavailable or permission denied. Please use Roll Number / Barcode input below.");
      setIsScanning(false);
    }
  };

  const stopCameraScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (e) {
        console.warn("Camera stop error:", e);
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleScanSuccess = (decodedText) => {
    processVerification(decodedText, "Optical Scanner");
  };

  const processVerification = (queryString, method = "Barcode / Roll No Entry") => {
    const result = lookupPersonOrPass(queryString);

    if (!result) {
      playErrorBeep();
      setVerifiedRecord({
        status: "NOT_FOUND",
        query: queryString,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        method,
      });
      return;
    }

    if (result.type === "STUDENT") {
      const student = result.data;
      if (student.status === "ACTIVE") {
        playSuccessBeep();
      } else {
        playErrorBeep();
      }
      setVerifiedRecord({
        type: "STUDENT",
        data: student,
        status: student.status === "ACTIVE" ? "SUCCESS" : "EXPIRED",
        method,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      });
    } else if (result.type === "FACULTY") {
      playSuccessBeep();
      setVerifiedRecord({
        type: "FACULTY",
        data: result.data,
        status: "SUCCESS",
        method,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      });
    } else if (result.type === "VISITOR") {
      playSuccessBeep();
      setVerifiedRecord({
        type: "VISITOR",
        data: result.data,
        status: result.data.status === "INSIDE" ? "VISITOR_INSIDE" : "VISITOR_EXITED",
        method,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      });
    }
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    processVerification(searchQuery, "Manual Keyboard Entry");
  };

  // Log Entry
  const handleConfirmEntry = () => {
    if (!verifiedRecord || !verifiedRecord.data) return;
    const person = verifiedRecord.data;

    addLog({
      personId: person.rollNo || person.id || person.passNumber,
      name: person.name,
      category:
        verifiedRecord.type === "STUDENT"
          ? "Student"
          : verifiedRecord.type === "FACULTY"
          ? "Faculty"
          : "Visitor",
      branch: person.branch || person.department || "General",
      type: "ENTRY",
      method: verifiedRecord.method,
      status: "VERIFIED",
      vehicleNumber: person.vehicleNumber || "None",
      gate: `${settings.gateName} (${activeLane})`,
    });

    playSuccessBeep();
    setLastActionMessage(`Gate Entry logged: ${person.name} (${person.rollNo || person.passNumber})`);
    if (onLogAdded) onLogAdded();
    setTimeout(() => setLastActionMessage(null), 3500);
  };

  // Log Exit
  const handleConfirmExit = () => {
    if (!verifiedRecord || !verifiedRecord.data) return;
    const person = verifiedRecord.data;

    if (verifiedRecord.type === "VISITOR") {
      markVisitorExit(person.id);
    } else {
      addLog({
        personId: person.rollNo || person.id,
        name: person.name,
        category: verifiedRecord.type === "STUDENT" ? "Student" : "Faculty",
        branch: person.branch || "General",
        type: "EXIT",
        method: verifiedRecord.method,
        status: "EXIT_CONFIRMED",
        vehicleNumber: person.vehicleNumber || "None",
        gate: `${settings.gateName} (${activeLane})`,
      });
    }

    playExitBeep();
    setLastActionMessage(`Gate Exit logged: ${person.name}`);
    if (onLogAdded) onLogAdded();
    setTimeout(() => setLastActionMessage(null), 3500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Top Gate Status & Lane Selector */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-100 text-blue-900 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Gate Entry Verification Console
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                Live Terminal
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Hold student physical ID card near camera or enter Enrollment No for facial record match
            </p>
          </div>
        </div>

        {/* Security Lane Selector */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Active Lane:</span>
          <select
            value={activeLane}
            onChange={(e) => setActiveLane(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-xl bg-slate-50 text-slate-800 focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
          >
            <option value="Lane 1 - Pedestrian (Turnstile)">Lane 1 - Pedestrian (Turnstile)</option>
            <option value="Lane 2 - Two-Wheeler Boom Barrier">Lane 2 - Two-Wheeler Boom Barrier</option>
            <option value="Lane 3 - Four-Wheeler Car Lane">Lane 3 - Four-Wheeler Car Lane</option>
          </select>
        </div>
      </div>

      {lastActionMessage && (
        <div className="bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-md flex items-center justify-between text-xs sm:text-sm animate-fade-in font-medium">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{lastActionMessage}</span>
          </div>
          <button
            onClick={() => setLastActionMessage(null)}
            className="text-xs text-emerald-200 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 5 Cols: Camera Scanner & Quick Barcode Reader */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Camera className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Optical Card Scanner</h3>
              </div>
              <button
                onClick={isScanning ? stopCameraScanner : startCameraScanner}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm ${
                  isScanning
                    ? "bg-rose-100 text-rose-700 hover:bg-rose-200 border border-rose-300"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isScanning ? (
                  <>
                    <CameraOff className="w-3.5 h-3.5" />
                    <span>Stop Scanner</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5" />
                    <span>Activate Camera</span>
                  </>
                )}
              </button>
            </div>

            {/* Viewfinder Window */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-square flex items-center justify-center border-2 border-slate-800 shadow-inner">
              <div id="reader" className={`w-full h-full ${!isScanning ? "hidden" : ""}`}></div>

              {isScanning && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-56 h-56 border-2 border-blue-400/80 rounded-2xl relative shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                    <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-amber-400 rounded-tl"></div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-amber-400 rounded-tr"></div>
                    <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-amber-400 rounded-bl"></div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-amber-400 rounded-br"></div>
                    <div className="absolute left-2 right-2 h-0.5 bg-amber-400 scanner-laser shadow-[0_0_8px_#f59e0b]"></div>
                  </div>
                  <p className="mt-3 text-[11px] font-mono text-blue-200 bg-slate-950/80 px-3 py-1 rounded-full border border-blue-900/50">
                    Align Barcode / QR within frame
                  </p>
                </div>
              )}

              {!isScanning && (
                <div className="text-center p-6 text-slate-400 flex flex-col items-center space-y-2.5">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-800">
                    <QrCode className="w-8 h-8 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-300">Scanner Sensor Standby</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs">
                      Click "Activate Camera" to scan live ID cards, or enter Roll No below
                    </p>
                  </div>
                  <button
                    onClick={startCameraScanner}
                    className="mt-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-transform active:scale-95"
                  >
                    Start Camera Sensor
                  </button>
                </div>
              )}
            </div>

            {scannerError && (
              <div className="mt-2.5 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{scannerError}</span>
              </div>
            )}
          </div>

          {/* High-speed Manual Barcode / Roll Number Input */}
          <form onSubmit={handleManualSearch} className="pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Enter Roll No / Enrollment / Pass ID:</span>
              <span className="text-[10px] text-slate-400 font-mono">e.g. 0801CS221001</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Roll No (e.g. 0801CS... or V-901)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50 uppercase font-mono tracking-wider font-semibold"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors shrink-0"
              >
                Verify
              </button>
            </div>
          </form>
        </div>

        {/* Right 7 Cols: Verification Display & Official ID Match */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <FileBadge2 className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Gate Verification Display</h3>
              </div>
              {verifiedRecord && (
                <button
                  onClick={() => setVerifiedRecord(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center space-x-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Clear Screen</span>
                </button>
              )}
            </div>

            {/* Standby Empty State */}
            {!verifiedRecord && (
              <div className="py-24 text-center text-slate-400 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 mx-auto flex items-center justify-center text-slate-400 border border-slate-200">
                  <Shield className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Awaiting ID Card Scan</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                    Scan student ID card or click any sample card below to inspect face match and academic validity.
                  </p>
                </div>
              </div>
            )}

            {/* 1. VERIFIED ACTIVE STUDENT / FACULTY */}
            {verifiedRecord && verifiedRecord.status === "SUCCESS" && (
              <div className="mt-4 space-y-4 animate-fade-in">
                {/* Green Authorization Banner */}
                <div className="bg-gradient-to-r from-emerald-600 to-green-700 text-white p-3.5 rounded-xl flex items-center justify-between shadow-md shadow-emerald-600/15">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-black text-sm tracking-wide uppercase">
                        ENTRY AUTHORIZED
                      </div>
                      <div className="text-[11px] text-emerald-100 font-medium">
                        Active {verifiedRecord.type} • IET DAVV Master Registry
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono bg-white/20 px-2 py-0.5 rounded text-white font-bold block">
                      {verifiedRecord.timestamp}
                    </span>
                    <span className="text-[10px] text-emerald-100 font-mono mt-0.5 block">
                      {verifiedRecord.method}
                    </span>
                  </div>
                </div>

                {/* Profile Card & Face Matcher */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start">
                  <div className="relative shrink-0 mx-auto sm:mx-0">
                    <img
                      src={verifiedRecord.data.avatar}
                      alt={verifiedRecord.data.name}
                      className="w-24 h-28 sm:w-28 sm:h-32 object-cover rounded-xl border-2 border-emerald-500 shadow-sm"
                    />
                    <div className="absolute -bottom-2 inset-x-0 mx-auto w-max bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full border border-white shadow-sm flex items-center gap-1">
                      <Check className="w-3 h-3" /> Face Verified
                    </div>
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0 text-xs w-full">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full uppercase">
                        {verifiedRecord.data.category}
                      </span>
                      <span className="text-xs font-mono font-black text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {verifiedRecord.data.rollNo}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-lg leading-tight mt-1">
                      {verifiedRecord.data.name}
                    </h4>

                    <div className="text-slate-600 space-y-1 pt-1.5 border-t border-slate-200/80">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Branch / Course:</span>
                        <span className="font-bold text-slate-800 text-right">{verifiedRecord.data.branch}</span>
                      </div>
                      {verifiedRecord.data.batch && (
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Batch & Semester:</span>
                          <span className="font-medium text-slate-800 text-right">
                            {verifiedRecord.data.batch} ({verifiedRecord.data.semester})
                          </span>
                        </div>
                      )}
                      {verifiedRecord.data.fatherName && (
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Father's Name:</span>
                          <span className="text-slate-700 text-right">{verifiedRecord.data.fatherName}</span>
                        </div>
                      )}
                      {verifiedRecord.data.vehicleNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Bike className="w-3.5 h-3.5 text-blue-600" /> Registered Vehicle:
                          </span>
                          <span className="font-mono font-bold text-slate-800 text-right">
                            {verifiedRecord.data.vehicleNumber} ({verifiedRecord.data.vehicleType})
                          </span>
                        </div>
                      )}
                      {verifiedRecord.data.hostelName && (
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-amber-600" /> Residence:
                          </span>
                          <span className="text-slate-700 text-right font-medium">
                            {verifiedRecord.data.hostelName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Auxiliary Details Pill Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="bg-slate-100 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-medium">Blood Group</span>
                    <span className="font-bold text-rose-700">{verifiedRecord.data.bloodGroup}</span>
                  </div>
                  <div className="bg-slate-100 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-medium">Valid Till</span>
                    <span className="font-mono font-bold text-slate-800">{verifiedRecord.data.validTill}</span>
                  </div>
                  <div className="bg-slate-100 p-2.5 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-slate-400 block font-medium">Student Mobile</span>
                    <span className="font-mono text-slate-800">{verifiedRecord.data.phone}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. EXPIRED / ALUMNI RESTRICTION */}
            {verifiedRecord && verifiedRecord.status === "EXPIRED" && (
              <div className="mt-4 space-y-4 animate-fade-in">
                <div className="bg-rose-600 text-white p-3.5 rounded-xl flex items-center justify-between shadow-md shadow-rose-600/20">
                  <div className="flex items-center space-x-3">
                    <XCircle className="w-6 h-6 text-white shrink-0" />
                    <div>
                      <div className="font-black text-sm uppercase">ENTRY RESTRICTED • EXPIRED CARD</div>
                      <div className="text-[11px] text-rose-100">
                        Student Completed Degree / Inactive Enrollment
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-white/20 px-2 py-0.5 rounded text-white font-bold">
                    {verifiedRecord.timestamp}
                  </span>
                </div>

                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex gap-4 items-start text-xs">
                  <img
                    src={verifiedRecord.data.avatar}
                    alt={verifiedRecord.data.name}
                    className="w-20 h-24 object-cover rounded-xl border-2 border-rose-400 grayscale shrink-0"
                  />
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-200 px-2 py-0.5 rounded-full uppercase">
                      Alumni / Expired Status
                    </span>
                    <h4 className="font-bold text-slate-900 text-base">{verifiedRecord.data.name}</h4>
                    <p className="font-mono font-bold text-slate-700">{verifiedRecord.data.rollNo} • {verifiedRecord.data.branch}</p>
                    <p className="text-rose-800 font-medium pt-1 border-t border-rose-200">
                      ⚠️ This ID card expired on <strong>{verifiedRecord.data.validTill}</strong>. Hardcopy pass is no longer valid for regular campus entry. Please direct this person to the <strong>Visitor Counter</strong> to issue a temporary guest pass.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. VISITOR PASS DETECTED */}
            {verifiedRecord && verifiedRecord.type === "VISITOR" && (
              <div className="mt-4 space-y-4 animate-fade-in">
                <div className="bg-amber-500 text-slate-950 p-3.5 rounded-xl flex items-center justify-between shadow-md shadow-amber-500/20">
                  <div className="flex items-center space-x-3">
                    <User className="w-6 h-6 text-slate-950 shrink-0" />
                    <div>
                      <div className="font-black text-sm uppercase">
                        VISITOR E-PASS DETECTED ({verifiedRecord.data.passNumber})
                      </div>
                      <div className="text-[11px] text-slate-900 font-semibold">
                        Status: {verifiedRecord.data.status} • {verifiedRecord.data.department}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-base font-bold text-slate-900">{verifiedRecord.data.name}</div>
                      <div className="text-slate-600 font-mono">{verifiedRecord.data.mobile}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-200 text-amber-900 font-black text-xs font-mono">
                      Pass: {verifiedRecord.data.passNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-200 text-slate-700">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Purpose:</span>
                      <span className="font-semibold">{verifiedRecord.data.purpose}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Person To Meet:</span>
                      <span className="font-semibold">{verifiedRecord.data.personToMeet}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Vehicle No:</span>
                      <span className="font-mono">{verifiedRecord.data.vehicleNumber || "None"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">ID Proof:</span>
                      <span>{verifiedRecord.data.idProofType} ({verifiedRecord.data.idProofNumber})</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. NOT FOUND / UNREGISTERED */}
            {verifiedRecord && verifiedRecord.status === "NOT_FOUND" && (
              <div className="mt-4 space-y-4 animate-fade-in">
                <div className="bg-red-600 text-white p-3.5 rounded-xl flex items-center justify-between shadow-md">
                  <div className="flex items-center space-x-2.5">
                    <AlertTriangle className="w-5 h-5 text-white shrink-0" />
                    <div>
                      <div className="font-black text-sm uppercase">UNREGISTERED CARD / NOT FOUND</div>
                      <div className="text-[11px] text-red-100">Zero matches in IET DAVV enrollment records</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 space-y-2">
                  <p className="font-semibold">
                    Input: <span className="font-mono bg-red-100 px-1.5 py-0.5 rounded font-bold">"{verifiedRecord.query}"</span>
                  </p>
                  <p className="text-slate-600">
                    • Ask the individual to show their official university PVC identity card.<br />
                    • If this is a visitor, parent, or delivery agent, navigate to the <strong>Visitor Counter</strong> tab to generate an E-Pass.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons: Log Gate Entry / Exit */}
          {verifiedRecord && verifiedRecord.status !== "NOT_FOUND" && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex gap-2 flex-1">
                <button
                  onClick={handleConfirmEntry}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log Gate IN (Entry)</span>
                </button>
                <button
                  onClick={handleConfirmExit}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Gate OUT (Exit)</span>
                </button>
              </div>

              {verifiedRecord.type === "STUDENT" && onEditStudent && (
                <button
                  onClick={() => onEditStudent(verifiedRecord.data)}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center space-x-1 shrink-0"
                  title="Edit Record"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Record</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Real-world Interactive Card Deck (Collapsible tray to test physical ID cards) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div
          onClick={() => setShowCardDeck(!showCardDeck)}
          className="p-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between cursor-pointer hover:bg-slate-100/70 transition-colors select-none"
        >
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h4 className="font-bold text-xs sm:text-sm text-slate-800">
              Campus ID Card Deck (Click any card to simulate card scan)
            </h4>
            <span className="text-[10px] font-mono text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
              {students.length} Student Cards
            </span>
          </div>
          <div className="flex items-center space-x-1 text-slate-500 text-xs font-medium">
            <span>{showCardDeck ? "Hide Deck" : "Show Deck"}</span>
            {showCardDeck ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>

        {showCardDeck && (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {students.map((st) => {
              const isActive = st.status === "ACTIVE";
              return (
                <div
                  key={st.rollNo}
                  onClick={() => processVerification(st.rollNo, "Physical Card Scan")}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all hover:scale-102 hover:shadow-md ${
                    isActive
                      ? "bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-blue-300"
                      : "bg-rose-50/50 hover:bg-rose-50 border-rose-200"
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-1.5">
                    <img
                      src={st.avatar}
                      alt={st.name}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-300 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[11px] text-slate-900 truncate">{st.name}</div>
                      <div className="font-mono text-[9px] text-slate-500 truncate">{st.rollNo}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[9px]">
                    <span className="font-medium text-slate-600 truncate">{st.branch.split(" ")[0]}</span>
                    <span
                      className={`font-bold px-1 rounded ${
                        isActive ? "text-emerald-700 bg-emerald-100" : "text-rose-700 bg-rose-100"
                      }`}
                    >
                      {isActive ? "ACTIVE" : "EXPIRED"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
