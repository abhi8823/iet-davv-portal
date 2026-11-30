import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CreditCard,
  Printer,
  UserPlus,
  Search,
  CheckCircle2,
  Phone,
  ShieldCheck,
  X,
  Edit3,
  Trash2,
  Bike,
  Building,
  Upload,
  User,
  Filter,
} from "lucide-react";
import { getStudents, saveStudent, updateStudent, deleteStudent } from "../utils/storage";
import { playSuccessBeep } from "../utils/soundEffects";

export function StudentDirectory({ initialEditStudent, onClearEditStudent }) {
  const [students, setStudents] = useState(getStudents());
  const [selectedStudent, setSelectedStudent] = useState(students[0] || null);
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  // If passed from Guard Scanner for editing
  React.useEffect(() => {
    if (initialEditStudent) {
      setEditingStudent(initialEditStudent);
      setFormData({ ...initialEditStudent });
      setIsEditModalOpen(true);
      if (onClearEditStudent) onClearEditStudent();
    }
  }, [initialEditStudent]);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    fatherName: "",
    branch: "Computer Engineering",
    course: "B.Tech (Full Time)",
    batch: "2023 - 2027",
    year: "2nd Year",
    semester: "IV Semester",
    bloodGroup: "B+",
    phone: "+91 ",
    guardianPhone: "+91 ",
    vehicleNumber: "",
    vehicleType: "Two Wheeler",
    hostelResident: false,
    hostelName: "Day Scholar (Indore)",
    status: "ACTIVE",
    validTill: "30-JUN-2027",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
  });

  const refreshStudents = () => {
    const list = getStudents();
    setStudents(list);
    if (selectedStudent) {
      const updatedSel = list.find((s) => s.rollNo === selectedStudent.rollNo) || list[0];
      setSelectedStudent(updatedSel);
    }
  };

  const handleOpenEdit = (student, e) => {
    if (e) e.stopPropagation();
    setEditingStudent(student);
    setFormData({ ...student });
    setIsEditModalOpen(true);
  };

  const handleOpenAdd = () => {
    setFormData({
      name: "",
      rollNo: "",
      fatherName: "",
      branch: "Computer Engineering",
      course: "B.Tech (Full Time)",
      batch: "2023 - 2027",
      year: "2nd Year",
      semester: "IV Semester",
      bloodGroup: "B+",
      phone: "+91 ",
      guardianPhone: "+91 ",
      vehicleNumber: "",
      vehicleType: "Two Wheeler",
      hostelResident: false,
      hostelName: "Day Scholar (Indore)",
      status: "ACTIVE",
      validTill: "30-JUN-2027",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    });
    setIsAddModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.rollNo) return;

    const updatedData = {
      ...formData,
      rollNo: formData.rollNo.toUpperCase().trim(),
      qrData: `IET-DAVV:STUDENT:${formData.rollNo.toUpperCase().trim()}:${formData.name}:${formData.branch}:${formData.batch}:${formData.bloodGroup}`,
    };

    updateStudent(editingStudent.rollNo, updatedData);
    playSuccessBeep();
    setIsEditModalOpen(false);
    refreshStudents();
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.rollNo) return;

    const newRec = {
      ...formData,
      id: formData.rollNo.toUpperCase().trim(),
      rollNo: formData.rollNo.toUpperCase().trim(),
      category: "Student",
      qrData: `IET-DAVV:STUDENT:${formData.rollNo.toUpperCase().trim()}:${formData.name}:${formData.branch}:${formData.batch}:${formData.bloodGroup}`,
    };

    saveStudent(newRec);
    playSuccessBeep();
    setIsAddModalOpen(false);
    refreshStudents();
    setSelectedStudent(newRec);
  };

  const handleDelete = (rollNo, name, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete student record "${name}" (${rollNo})?`)) {
      deleteStudent(rollNo);
      refreshStudents();
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = branchFilter === "ALL" || s.branch === branchFilter;
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchesSearch && matchesBranch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-100 text-blue-900 rounded-xl">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Student Master Directory & Identity Cards
            </h2>
            <p className="text-xs text-slate-500">
              Official university student database with full record editing, photo upload, and PVC card rendering
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-transform active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Student Record</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 6 Cols: Directory List & Filtering */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50"
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 text-slate-700 font-medium"
            >
              <option value="ALL">All Departments</option>
              <option value="Computer Engineering">Computer Engg</option>
              <option value="Information Technology">Information Tech</option>
              <option value="Electronics & Telecommunication">Electronics & Telecomm</option>
              <option value="Mechanical Engineering">Mechanical Engg</option>
              <option value="Civil Engineering">Civil Engg</option>
              <option value="Electronics & Instrumentation">Electronics & Inst.</option>
            </select>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono px-1">
            <span>Showing {filteredStudents.length} of {students.length} students</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setStatusFilter("ALL")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  statusFilter === "ALL" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter("ACTIVE")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  statusFilter === "ACTIVE" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setStatusFilter("EXPIRED")}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  statusFilter === "EXPIRED" ? "bg-rose-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Expired
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredStudents.map((st) => {
              const isSelected = selectedStudent?.rollNo === st.rollNo;
              const isActive = st.status === "ACTIVE";

              return (
                <div
                  key={st.rollNo}
                  onClick={() => setSelectedStudent(st)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? "bg-blue-50/70 border-blue-400 ring-1 ring-blue-200"
                      : "bg-slate-50/50 hover:bg-slate-100/70 border-slate-200"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={st.avatar}
                      alt={st.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-300 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-xs text-slate-900 truncate">{st.name}</h4>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                            isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {st.status}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-600 font-semibold">{st.rollNo}</p>
                      <p className="text-[10px] text-slate-400 truncate">{st.branch} • {st.batch}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0 ml-2">
                    <button
                      onClick={(e) => handleOpenEdit(st, e)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit Student Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(st.rollNo, st.name, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredStudents.length === 0 && (
              <div className="py-16 text-center text-slate-400 text-xs">
                No matching student records found.
              </div>
            )}
          </div>
        </div>

        {/* Right 6 Cols: Official PVC Identity Card Studio */}
        <div className="lg:col-span-6 flex flex-col items-center">
          {selectedStudent && (
            <div className="w-full max-w-md space-y-3">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  Official PVC Identity Card Studio
                </span>
                <button
                  onClick={() => handleOpenEdit(selectedStudent)}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 font-semibold"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Details</span>
                </button>
              </div>

              {/* Physical Card Layout */}
              <div className="bg-white rounded-3xl overflow-hidden shadow-xl border-2 border-slate-300 printable-card">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-4 text-center border-b-4 border-amber-400">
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
                  <div className="mt-1.5 text-[8px] text-blue-200/90 font-mono tracking-wider border-t border-blue-800/80 pt-1">
                    AUTONOMOUS INSTITUTE • AICTE APPROVED • NAAC A+ GRADE
                  </div>
                </div>

                {/* ID Card Body */}
                <div className="p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono bg-blue-100 text-blue-900 font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                      STUDENT IDENTITY CARD
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        selectedStudent.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {selectedStudent.status}
                    </span>
                  </div>

                  {/* Photo & Details */}
                  <div className="flex gap-4 items-start">
                    <div className="relative shrink-0">
                      <img
                        src={selectedStudent.avatar}
                        alt={selectedStudent.name}
                        className="w-24 h-32 object-cover rounded-xl border-2 border-blue-900 shadow-sm"
                      />
                      <div className="absolute -bottom-1.5 inset-x-0 mx-auto w-max bg-amber-400 text-blue-950 text-[8px] font-black px-1.5 py-0.5 rounded border border-blue-900">
                        {selectedStudent.batch ? selectedStudent.batch.split(" - ")[0] : "IET"}
                      </div>
                    </div>

                    <div className="flex-1 space-y-1.5 text-xs min-w-0">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">Student Name:</span>
                        <h4 className="font-extrabold text-slate-900 text-base leading-tight truncate">
                          {selectedStudent.name}
                        </h4>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">Enrollment / Roll No:</span>
                        <span className="font-mono font-black text-blue-800 text-sm">
                          {selectedStudent.rollNo}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">Branch:</span>
                        <span className="font-bold text-slate-800 text-xs truncate block">
                          {selectedStudent.branch}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1 pt-1 text-[11px]">
                        <div>
                          <span className="text-slate-400 block text-[9px]">Blood Group:</span>
                          <span className="font-bold text-rose-700 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                            {selectedStudent.bloodGroup}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">Valid Till:</span>
                          <span className="font-mono text-slate-700 font-semibold">
                            {selectedStudent.validTill || "JUN-2026"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scannable Gate QR Code Section */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-1 text-slate-800 font-bold text-xs">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Gate Verification Barcode</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">
                        Present this QR at Gate No. 1 for automated gate access.
                      </p>
                      <div className="text-[9px] font-mono text-slate-400">
                        ID: {selectedStudent.rollNo}
                      </div>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm shrink-0">
                      <QRCodeSVG
                        value={selectedStudent.qrData || selectedStudent.rollNo}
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

              {/* Print Card Button */}
              <button
                onClick={() => window.print()}
                className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors no-print"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Physical ID Card</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: ADD / EDIT STUDENT */}
      {(isEditModalOpen || isAddModalOpen) && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-100 text-blue-900 rounded-xl">
                  {isEditModalOpen ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {isEditModalOpen ? "Edit Student Master Record" : "Enroll New Student"}
                  </h3>
                  <p className="text-xs text-slate-500">IET DAVV Institutional Registry</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setIsAddModalOpen(false);
                }}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={isEditModalOpen ? handleSaveEdit : handleSaveAdd}
              className="mt-4 space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Student Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aman Sharma"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Enrollment / Roll No *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    placeholder="e.g. 0801CS221001"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs uppercase font-mono tracking-wider font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department / Branch</label>
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  >
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Telecommunication">Electronics & Telecommunication</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electronics & Instrumentation">Electronics & Instrumentation</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Enrollment Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-semibold"
                  >
                    <option value="ACTIVE">ACTIVE (Authorized Gate Entry)</option>
                    <option value="EXPIRED">EXPIRED / ALUMNI (Restricted)</option>
                    <option value="SUSPENDED">SUSPENDED / WATCHLIST (Alert)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Batch</label>
                  <input
                    type="text"
                    value={formData.batch}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    placeholder="e.g. 2022 - 2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Semester</label>
                  <input
                    type="text"
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    placeholder="e.g. VI Semester"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Registered Vehicle No</label>
                  <input
                    type="text"
                    value={formData.vehicleNumber}
                    onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                    placeholder="e.g. MP 09 WB 1042"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Campus Residence</label>
                  <input
                    type="text"
                    value={formData.hostelName}
                    onChange={(e) => setFormData({ ...formData, hostelName: e.target.value })}
                    placeholder="e.g. Boys Hostel 1 (Room 214) or Day Scholar"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Student Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98260 XXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Father's Name</label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    placeholder="Father's Full Name"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs"
                  />
                </div>
              </div>

              {/* Photo Upload with live preview */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Student Photograph (Upload from Computer / Phone or Paste URL)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.avatar}
                    alt="Preview"
                    className="w-12 h-14 object-cover rounded-lg border border-slate-300 shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <input
                      type="text"
                      value={formData.avatar}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      placeholder="Or enter image URL"
                      className="w-full px-2.5 py-1 text-[11px] border border-slate-200 rounded-lg bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setIsAddModalOpen(false);
                  }}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                >
                  {isEditModalOpen ? "Save Changes" : "Enroll Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
