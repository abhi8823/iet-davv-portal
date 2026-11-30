import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  UserPlus,
  Users,
  Printer,
  LogOut,
  Search,
  FileText,
  Phone,
  ShieldCheck,
  X,
  Edit3,
  Trash2,
  Clock,
  Car,
  Bike,
  Building,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { getVisitors, addVisitor, updateVisitor, deleteVisitor, markVisitorExit } from "../utils/storage";
import { playSuccessBeep, playExitBeep } from "../utils/soundEffects";

export function VisitorManagement({ onLogAdded }) {
  const [visitors, setVisitors] = useState(getVisitors());
  const [showFormModal, setShowFormModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState(null);
  const [activeTabFilter, setActiveTabFilter] = useState("INSIDE"); // "INSIDE" | "ALL"
  const [searchFilter, setSearchFilter] = useState("");
  const [createdPass, setCreatedPass] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update timer every minute for duration display
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    purpose: "Student Fee & Admission Inquiry",
    customPurpose: "",
    personToMeet: "",
    department: "Administration / Accounts (Room 104)",
    idProofType: "Aadhaar Card",
    idProofNumber: "",
    accompanyingCount: 0,
    vehicleType: "Two Wheeler",
    vehicleNumber: "",
    guardNotes: "",
  });

  const [formErrors, setFormErrors] = useState({});

  const refreshList = () => {
    setVisitors(getVisitors());
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Visitor full name is required";
    if (!formData.mobile.trim() || formData.mobile.replace(/\D/g, "").length < 10) {
      errors.mobile = "Valid 10-digit mobile number required";
    }
    if (!formData.personToMeet.trim()) {
      errors.personToMeet = "Please specify person or room to meet";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitVisitor = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalPurpose =
      formData.purpose === "Other" && formData.customPurpose
        ? formData.customPurpose
        : formData.purpose;

    const newVisitor = addVisitor({
      ...formData,
      purpose: finalPurpose,
    });

    playSuccessBeep();
    refreshList();
    if (onLogAdded) onLogAdded();
    setCreatedPass(newVisitor);
    setShowFormModal(false);

    // Reset form
    setFormData({
      name: "",
      mobile: "",
      purpose: "Student Fee & Admission Inquiry",
      customPurpose: "",
      personToMeet: "",
      department: "Administration / Accounts (Room 104)",
      idProofType: "Aadhaar Card",
      idProofNumber: "",
      accompanyingCount: 0,
      vehicleType: "Two Wheeler",
      vehicleNumber: "",
      guardNotes: "",
    });
  };

  // Open Edit
  const handleOpenEdit = (v, e) => {
    if (e) e.stopPropagation();
    setEditingVisitor(v);
    setFormData({
      name: v.name,
      mobile: v.mobile,
      purpose: v.purpose,
      customPurpose: "",
      personToMeet: v.personToMeet,
      department: v.department,
      idProofType: v.idProofType,
      idProofNumber: v.idProofNumber,
      accompanyingCount: v.accompanyingCount || 0,
      vehicleType: v.vehicleType || "Walking / None",
      vehicleNumber: v.vehicleNumber || "",
      guardNotes: v.guardNotes || "",
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingVisitor) return;

    updateVisitor(editingVisitor.id, {
      name: formData.name,
      mobile: formData.mobile,
      purpose: formData.purpose === "Other" && formData.customPurpose ? formData.customPurpose : formData.purpose,
      personToMeet: formData.personToMeet,
      department: formData.department,
      idProofType: formData.idProofType,
      idProofNumber: formData.idProofNumber,
      vehicleType: formData.vehicleType,
      vehicleNumber: formData.vehicleNumber,
    });

    playSuccessBeep();
    setShowEditModal(false);
    refreshList();
  };

  const handleDeleteVisitor = (v, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Delete visitor record for ${v.name} (${v.passNumber})?`)) {
      deleteVisitor(v.id);
      refreshList();
    }
  };

  const handleMarkExit = (visitorId) => {
    markVisitorExit(visitorId);
    playExitBeep();
    refreshList();
    if (onLogAdded) onLogAdded();
  };

  // Calculate elapsed time inside campus
  const getElapsedDuration = (entryTime) => {
    const diffMs = currentTime - new Date(entryTime).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"}`;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours} hr ${mins} min`;
  };

  // Filter list
  const filteredVisitors = visitors.filter((v) => {
    const matchesFilter =
      activeTabFilter === "ALL" ? true : v.status === activeTabFilter;
    const matchesSearch =
      v.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      v.passNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
      v.mobile.includes(searchFilter) ||
      v.personToMeet.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (v.vehicleNumber && v.vehicleNumber.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const insideCount = visitors.filter((v) => v.status === "INSIDE").length;
  const exitedCount = visitors.filter((v) => v.status === "EXITED").length;

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 text-slate-950 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/15 text-slate-950 font-bold text-xs uppercase tracking-wider mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Dedicated Visiting Counter & Pass Desk</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            IET DAVV Visitor Gate Pass System
          </h2>
          <p className="text-xs sm:text-sm text-slate-900/80 mt-0.5 font-medium max-w-xl">
            Real-time registration desk for non-student campus entries: parents, guest lecturers, delivery personnel, and vendors.
          </p>
        </div>

        <button
          onClick={() => setShowFormModal(true)}
          className="flex items-center space-x-2 bg-slate-950 hover:bg-slate-900 text-amber-300 hover:text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-transform active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Issue New Visitor Pass</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Currently Inside Campus</span>
            <div className="text-2xl font-black text-amber-600 mt-0.5">{insideCount}</div>
            <span className="text-[10px] text-amber-700 font-medium">Active visitor passes</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Completed Checkouts Today</span>
            <div className="text-2xl font-black text-emerald-600 mt-0.5">{exitedCount}</div>
            <span className="text-[10px] text-slate-400">Exited through main gate</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Total Registered Today</span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">{visitors.length}</div>
            <span className="text-[10px] text-slate-400">All visitor records</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 text-slate-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600 w-full sm:w-auto">
          <button
            onClick={() => setActiveTabFilter("INSIDE")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg transition-colors ${
              activeTabFilter === "INSIDE" ? "bg-white text-slate-900 shadow-sm" : ""
            }`}
          >
            Active Inside Campus ({insideCount})
          </button>
          <button
            onClick={() => setActiveTabFilter("ALL")}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg transition-colors ${
              activeTabFilter === "ALL" ? "bg-white text-slate-900 shadow-sm" : ""
            }`}
          >
            All Movement Records ({visitors.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search visitor, phone, vehicle, pass..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 bg-slate-50"
          />
        </div>
      </div>

      {/* Visitor Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVisitors.map((visitor) => {
          const isInside = visitor.status === "INSIDE";
          const qrCodeValue = `IET-VISITOR:${visitor.passNumber}:${visitor.name}:${visitor.mobile}:${visitor.department}`;
          const duration = isInside ? getElapsedDuration(visitor.entryTime) : null;

          return (
            <div
              key={visitor.id}
              className={`bg-white rounded-2xl p-4 shadow-sm border transition-all flex flex-col justify-between ${
                isInside
                  ? "border-amber-300 ring-1 ring-amber-100 hover:shadow-md"
                  : "border-slate-200 opacity-80"
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-amber-300">
                        {visitor.passNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          isInside
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {isInside ? "Inside Campus" : "Exited"}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 mt-1 leading-tight">{visitor.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 font-mono mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {visitor.mobile}
                    </p>
                  </div>

                  <div
                    className="p-1.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:border-amber-400 shrink-0"
                    title="Click to view/print pass slip"
                    onClick={() => setCreatedPass(visitor)}
                  >
                    <QRCodeSVG value={qrCodeValue} size={48} />
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Purpose:</span>
                    <span className="font-semibold text-slate-800 text-right truncate max-w-[170px]">{visitor.purpose}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Meeting:</span>
                    <span className="font-medium text-slate-800 text-right truncate max-w-[170px]">{visitor.personToMeet}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Department:</span>
                    <span className="text-slate-700 truncate max-w-[170px]">{visitor.department}</span>
                  </div>
                  {visitor.vehicleNumber && (
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Vehicle No:</span>
                      <span className="text-slate-700 font-bold">{visitor.vehicleNumber}</span>
                    </div>
                  )}

                  {/* Duration tracker */}
                  {isInside && duration && (
                    <div className="flex justify-between items-center pt-1 font-mono text-[11px] text-amber-700 bg-amber-50/70 px-2 py-1 rounded-lg border border-amber-200/60">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600 animate-spin" /> Duration:
                      </span>
                      <span className="font-bold">{duration} inside</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[10px] pt-1 text-slate-400 font-mono">
                    <span>Entry: {new Date(visitor.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    {visitor.exitTime && (
                      <span>Exit: {new Date(visitor.exitTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setCreatedPass(visitor)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center space-x-1 px-2 py-1 rounded-lg hover:bg-blue-50"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Pass Slip</span>
                  </button>
                  <button
                    onClick={(e) => handleOpenEdit(visitor, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                    title="Edit Visitor Details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteVisitor(visitor, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100"
                    title="Delete Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isInside && (
                  <button
                    onClick={() => handleMarkExit(visitor.id)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all active:scale-95"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Check Out</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredVisitors.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200 text-xs">
            <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700 text-sm">No visitor records matching criteria</p>
            <p className="text-slate-400 mt-1">Click "Issue New Visitor Pass" above to register a visitor.</p>
          </div>
        )}
      </div>

      {/* MODAL 1: NEW / EDIT VISITOR REGISTRATION */}
      {(showFormModal || showEditModal) && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  {showEditModal ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {showEditModal ? "Edit Visitor Information" : "Issue New Visitor Gate Pass"}
                  </h3>
                  <p className="text-xs text-slate-500">IET DAVV Security Gate Pass Registry</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowFormModal(false);
                  setShowEditModal(false);
                }}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={showEditModal ? handleSaveEdit : handleSubmitVisitor}
              className="mt-4 space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Visitor Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    className={`w-full px-3 py-2 border rounded-xl text-xs ${
                      formErrors.name ? "border-rose-500 bg-rose-50" : "border-slate-300 bg-slate-50"
                    }`}
                  />
                  {formErrors.name && (
                    <span className="text-[10px] text-rose-500 font-medium">{formErrors.name}</span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    placeholder="10-digit mobile"
                    className={`w-full px-3 py-2 border rounded-xl text-xs font-mono ${
                      formErrors.mobile ? "border-rose-500 bg-rose-50" : "border-slate-300 bg-slate-50"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Purpose of Visit</label>
                <select
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                >
                  <option value="Student Fee & Admission Inquiry">Student Fee & Admission Inquiry</option>
                  <option value="Meeting Director / HOD">Meeting Director / HOD</option>
                  <option value="Parent-Teacher Meeting">Parent-Teacher Meeting</option>
                  <option value="Guest Lecture / Visiting Faculty">Guest Lecture / Visiting Faculty</option>
                  <option value="Vendor Hardware Delivery / Courier">Vendor Hardware Delivery / Courier</option>
                  <option value="Placement / Campus Recruitment">Placement / Campus Recruitment</option>
                  <option value="Exam / Document Verification">Exam / Document Verification</option>
                  <option value="Hostel / Mess Maintenance">Hostel / Mess Maintenance</option>
                  <option value="Other">Other Reason...</option>
                </select>
                {formData.purpose === "Other" && (
                  <input
                    type="text"
                    name="customPurpose"
                    value={formData.customPurpose}
                    onChange={handleInputChange}
                    placeholder="Specify exact reason"
                    className="w-full mt-2 px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Department / Section
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  >
                    <option value="Director Office">Director Office (Dr. Sanjiv Tokekar)</option>
                    <option value="Computer Engineering">Computer Engineering (CS)</option>
                    <option value="Information Technology">Information Technology (IT)</option>
                    <option value="Electronics & Telecomm">Electronics & Telecomm (E&TC)</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electronics & Instrumentation">Electronics & Instrumentation (EI)</option>
                    <option value="Administration / Accounts">Administration / Accounts (Room 104)</option>
                    <option value="Training & Placement">Training & Placement Cell</option>
                    <option value="Exam Section">Examination Section</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Whom to Meet (Person / Room) *
                  </label>
                  <input
                    type="text"
                    name="personToMeet"
                    value={formData.personToMeet}
                    onChange={handleInputChange}
                    placeholder="e.g. Dr. Vrinda Tokekar / Accounts 104"
                    className={`w-full px-3 py-2 border rounded-xl text-xs ${
                      formErrors.personToMeet ? "border-rose-500 bg-rose-50" : "border-slate-300 bg-slate-50"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ID Proof Type</label>
                  <select
                    name="idProofType"
                    value={formData.idProofType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  >
                    <option value="Aadhaar Card">Aadhaar Card</option>
                    <option value="Driving License">Driving License</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Company / College ID">Company / College ID</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ID Proof Number (e.g. Last 4 Digits)
                  </label>
                  <input
                    type="text"
                    name="idProofNumber"
                    value={formData.idProofNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. XXXX-4589"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Type</label>
                  <select
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  >
                    <option value="Pedestrian">Pedestrian (Walking / None)</option>
                    <option value="Two Wheeler">Two Wheeler (Bike / Scooty)</option>
                    <option value="Four Wheeler">Four Wheeler (Car)</option>
                    <option value="Auto / Taxi">Auto / Taxi</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Vehicle Number (If any)
                  </label>
                  <input
                    type="text"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. MP 09 AB 1234"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs uppercase font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowFormModal(false);
                    setShowEditModal(false);
                  }}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl shadow-md transition-transform active:scale-95"
                >
                  {showEditModal ? "Save Changes" : "Generate Pass & Log Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: VISITOR GATE PASS SLIP (PRINTABLE) */}
      {createdPass && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden printable-card">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-5 text-center relative border-b-4 border-amber-400">
              <button
                onClick={() => setCreatedPass(null)}
                className="absolute top-4 right-4 text-white/60 hover:text-white p-1 rounded-lg no-print"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-blue-950 font-black text-sm flex items-center justify-center mx-auto mb-2 shadow-md">
                IET
              </div>
              <h3 className="font-extrabold text-sm sm:text-base tracking-tight uppercase">
                Institute of Engineering & Technology
              </h3>
              <p className="text-[11px] text-blue-200 font-medium">
                Devi Ahilya Vishwavidyalaya, Khandwa Road Campus, Indore
              </p>
              <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-amber-400 text-blue-950 text-xs font-black uppercase tracking-wider">
                Official Visitor Gate Pass
              </div>
            </div>

            {/* Pass Body */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Pass Number</span>
                  <div className="text-2xl font-mono font-black text-blue-950">
                    {createdPass.passNumber}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Gate Entry Time</span>
                  <div className="text-xs font-mono font-bold text-slate-800">
                    {new Date(createdPass.entryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {new Date(createdPass.entryTime).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex justify-center p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <QRCodeSVG
                  value={`IET-VISITOR:${createdPass.passNumber}:${createdPass.name}:${createdPass.mobile}`}
                  size={135}
                  level="H"
                />
              </div>

              {/* Details List */}
              <div className="space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-medium">Visitor Name:</span>
                  <span className="font-bold text-slate-900">{createdPass.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-medium">Contact Phone:</span>
                  <span className="font-mono">{createdPass.mobile}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-medium">Person To Meet:</span>
                  <span className="font-semibold text-slate-800">{createdPass.personToMeet}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-medium">Department:</span>
                  <span className="text-slate-700">{createdPass.department}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-medium">Purpose:</span>
                  <span className="text-slate-700">{createdPass.purpose}</span>
                </div>
                {createdPass.vehicleNumber && (
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400 font-medium">Vehicle No:</span>
                    <span className="font-mono font-bold">{createdPass.vehicleNumber}</span>
                  </div>
                )}
              </div>

              {/* Security Instructions */}
              <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-[10px] text-amber-900 space-y-0.5">
                <p className="font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Security Instructions:
                </p>
                <p>1. Please carry this pass slip with you while on the university campus.</p>
                <p>2. Scan this pass QR code at Gate No. 1 when exiting to record your departure.</p>
              </div>
            </div>

            {/* Print and Close Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center space-x-1.5 py-2.5 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print Pass Slip</span>
              </button>
              <button
                onClick={() => setCreatedPass(null)}
                className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
