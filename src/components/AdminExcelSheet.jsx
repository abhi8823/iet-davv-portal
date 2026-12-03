import React, { useState, useEffect } from "react";
import {
  Download,
  Search,
  Printer,
  Edit3,
  Trash2,
  CreditCard,
  PlusCircle,
  Upload,
  Database,
  CheckCircle,
  FileText,
  UserPlus,
  X,
} from "lucide-react";
import {
  getCollegeMasterRecords,
  importMasterCSV,
  addStudentToCollegeDB,
  clearCollegeMasterRecords,
  extractStudentsFromPDF,
  extractStudentsFromExcel,
  parseStudentsFromRawText,
  loadOfficialStudentsData,
} from "../utils/collegeDB";

const DEFAULT_AVATAR_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23F1F5F9'/%3E%3Ccircle cx='50' cy='38' r='20' fill='%2394A3B8'/%3E%3Cpath d='M50 64 C30 64 16 78 16 94 C26 100 38 100 50 100 C62 100 74 100 84 94 C84 78 70 64 50 64 Z' fill='%2394A3B8'/%3E%3C/svg%3E";

export function AdminExcelSheet({
  students,
  onDeleteStudent,
  onViewCard,
  onUpdateStudent,
}) {
  const [adminSubTab, setAdminSubTab] = useState("REGISTERED"); // "REGISTERED" | "MASTER_DB"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [exportNotice, setExportNotice] = useState(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState("");

  // Admin Edit Student Profile State
  const [editingStudent, setEditingStudent] = useState(null);
  const [editFormData, setEditFormData] = useState(null);

  // College Master DB State
  const [masterRecords, setMasterRecords] = useState(getCollegeMasterRecords());
  const [showAddMasterModal, setShowAddMasterModal] = useState(false);
  const [newMasterRecord, setNewMasterRecord] = useState({
    rollNo: "",
    appNo: "",
    name: "",
    branch: "Computer Engineering",
    batch: "2026 - 2030",
    semester: "I Semester",
    fatherName: "",
    bloodGroup: "O+",
  });

  const refreshMasterList = () => {
    setMasterRecords(getCollegeMasterRecords());
  };

  useEffect(() => {
    const syncMasterFromServer = () => {
      fetch("/api/master-registry")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setMasterRecords(data);
            localStorage.setItem("iet_davv_college_master_records", JSON.stringify(data));
          }
        })
        .catch(() => {});
    };
    syncMasterFromServer();
    const interval = setInterval(syncMasterFromServer, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenEdit = (st) => {
    setEditingStudent(st);
    setEditFormData({
      ...st,
      appNo: st.appNo || "",
      fatherName: st.fatherName || "",
      phone: st.phone || "",
      batch: st.batch || "2026 - 2030",
      semester: st.semester || "I Semester",
      bloodGroup: st.bloodGroup || "O+",
      validTill: st.validTill || "30-JUN-2030",
      password: st.password || "",
    });
  };

  const handleEditPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditFormData((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveStudentEdit = (e) => {
    e.preventDefault();
    if (!editFormData || !editFormData.name || !editFormData.rollNo) return;

    const formattedRoll = editFormData.rollNo.toUpperCase().trim();
    const updated = {
      ...editFormData,
      rollNo: formattedRoll,
      id: formattedRoll,
      qrData: `IET-DAVV:STUDENT:${formattedRoll}:${editFormData.name}:${editFormData.branch}:${editFormData.batch}:${editFormData.bloodGroup}`,
    };

    if (onUpdateStudent) {
      onUpdateStudent(updated, editingStudent.rollNo);
    }

    setEditingStudent(null);
    setEditFormData(null);
    setExportNotice(`Student "${updated.name}" (${updated.rollNo}) profile updated successfully by Admin!`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  // Direct Add Student Card (Admin Single Entry) State
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardRecord, setNewCardRecord] = useState({
    name: "",
    rollNo: "",
    appNo: "",
    branch: "Computer Engineering",
    batch: "2026 - 2030",
    semester: "I Semester",
    fatherName: "",
    bloodGroup: "O+",
    phone: "",
    password: "123456",
    validTill: "30-JUN-2030",
    avatar: DEFAULT_AVATAR_SVG,
  });

  const handleCardPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCardRecord((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateDirectCard = (e) => {
    e.preventDefault();
    if (!newCardRecord.name || !newCardRecord.rollNo) return;

    const formattedRoll = newCardRecord.rollNo.toUpperCase().trim();
    const alreadyExists = students.some((s) => s.rollNo.toUpperCase() === formattedRoll);
    if (
      alreadyExists &&
      !window.confirm(
        `An ID Card for Roll No "${formattedRoll}" already exists. Update this student's card?`
      )
    ) {
      return;
    }

    const newStudent = {
      ...newCardRecord,
      rollNo: formattedRoll,
      id: formattedRoll,
      password: newCardRecord.password || "123456",
      avatar: newCardRecord.avatar || DEFAULT_AVATAR_SVG,
      qrData: `IET-DAVV:STUDENT:${formattedRoll}:${newCardRecord.name}:${newCardRecord.branch}:${newCardRecord.batch}:${newCardRecord.bloodGroup}`,
    };

    if (onUpdateStudent) {
      onUpdateStudent(newStudent);
    }

    addStudentToCollegeDB({
      rollNo: formattedRoll,
      appNo: newCardRecord.appNo || "",
      name: newCardRecord.name,
      branch: newCardRecord.branch,
      batch: newCardRecord.batch,
      semester: newCardRecord.semester,
      fatherName: newCardRecord.fatherName,
      bloodGroup: newCardRecord.bloodGroup,
      status: "ENROLLED",
    });

    refreshMasterList();
    setShowAddCardModal(false);
    if (onViewCard) {
      onViewCard(newStudent);
    }
    setNewCardRecord({
      name: "",
      rollNo: "",
      appNo: "",
      branch: "Computer Engineering",
      batch: "2026 - 2030",
      semester: "I Semester",
      fatherName: "",
      bloodGroup: "O+",
      phone: "",
      password: "123456",
      validTill: "30-JUN-2030",
      avatar: DEFAULT_AVATAR_SVG,
    });
    setExportNotice(`Student ID Card for "${newStudent.name}" (${newStudent.rollNo}) issued successfully!`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  // Export Registered Cards to CSV
  const handleExportCSV = () => {
    const headers = [
      "S.No",
      "Roll / Enrollment No",
      "Student Full Name",
      "Father's Name",
      "Branch / Department",
      "Academic Batch",
      "Semester",
      "Blood Group",
      "Student Mobile",
      "Validity",
    ];

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      `"${s.rollNo}"`,
      `"${s.name}"`,
      `"${s.fatherName || ""}"`,
      `"${s.branch}"`,
      `"${s.batch || ""}"`,
      `"${s.semester || ""}"`,
      `"${s.bloodGroup || ""}"`,
      `"${s.phone || ""}"`,
      `"${s.validTill || "JUN-2026"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `iet_davv_registered_students_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportNotice("Registered Students CSV downloaded successfully!");
    setTimeout(() => setExportNotice(null), 3500);
  };

  // Export College Master Database to CSV
  const handleExportMasterCSV = () => {
    const headers = [
      "Roll No",
      "Student Name",
      "Branch",
      "Batch",
      "Semester",
      "Father Name",
      "Blood Group",
      "Status",
    ];

    const rows = masterRecords.map((s) => [
      `"${s.rollNo}"`,
      `"${s.name}"`,
      `"${s.branch}"`,
      `"${s.batch}"`,
      `"${s.semester}"`,
      `"${s.fatherName || ""}"`,
      `"${s.bloodGroup || "O+"}"`,
      `"${s.status || "ENROLLED"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `iet_davv_master_college_database.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportNotice("College Master Database CSV downloaded!");
    setTimeout(() => setExportNotice(null), 3500);
  };

  // Download Blank CSV Template
  const handleDownloadTemplate = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Roll No,Student Name,Branch,Batch,Semester,Father Name,Blood Group\n" +
      "0801CS221001,Aman Sharma,Computer Engineering,2022 - 2026,VI Semester,Rajesh Sharma,O+\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "iet_davv_student_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all Master Records
  const handleClearMasterList = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all enrolled student records from the College Master Database? You can upload a new CSV anytime."
      )
    ) {
      clearCollegeMasterRecords();
      refreshMasterList();
      setExportNotice("College Master Database cleared. Ready for new student upload.");
      setTimeout(() => setExportNotice(null), 3500);
    }
  };

  // Load official 1,011 students from university document
  const handleLoadOfficialBatch = () => {
    loadOfficialStudentsData();
    refreshMasterList();
    setExportNotice("Loaded all 1,011 official students from IET DAVV Batch 2026!");
    setTimeout(() => setExportNotice(null), 4000);
  };

  // Import Master File (PDF, CSV, or Text) from College Administration
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();

    // 1. If PDF file selected
    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      setIsProcessingFile(true);
      setExportNotice("Reading PDF document & extracting student records...");
      try {
        const result = await extractStudentsFromPDF(file);
        setIsProcessingFile(false);
        if (result.success) {
          refreshMasterList();
          setExportNotice(
            `Successfully extracted and imported ${result.count} students from PDF "${file.name}"!`
          );
          setTimeout(() => setExportNotice(null), 4500);
        } else {
          setExportNotice(null);
          alert(
            result.message ||
              "Could not find roll numbers in the PDF. Try opening your PDF, selecting text (Ctrl+A), and using 'Paste Text from PDF'."
          );
        }
      } catch (err) {
        setIsProcessingFile(false);
        setExportNotice(null);
        alert(
          err.message ||
            "Error reading PDF file. If the PDF is scanned or image-based, please use 'Paste Text from PDF' or upload an Excel / CSV file."
        );
      }
    } else if (
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".xls") ||
      file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.type === "application/vnd.ms-excel"
    ) {
      // 2. Excel file selected (.xlsx, .xls)
      setIsProcessingFile(true);
      setExportNotice("Reading Excel spreadsheet & importing student records...");
      try {
        const result = await extractStudentsFromExcel(file);
        setIsProcessingFile(false);
        if (result.success) {
          refreshMasterList();
          setExportNotice(
            `Successfully extracted and imported ${result.count} students from Excel file "${file.name}"!`
          );
          setTimeout(() => setExportNotice(null), 4500);
        } else {
          setExportNotice(null);
          alert(
            result.message ||
              "Could not find student records in the Excel file. Please ensure it contains roll numbers or JEE application numbers."
          );
        }
      } catch (err) {
        setIsProcessingFile(false);
        setExportNotice(null);
        alert(
          err.message ||
            "Error reading Excel file. You can also save your spreadsheet as a CSV file and upload it."
        );
      }
    } else {
      // 3. CSV or Text file
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        let result = importMasterCSV(text);
        if (!result.success || result.count === 0) {
          result = parseStudentsFromRawText(text);
        }

        if (result.success) {
          refreshMasterList();
          setExportNotice(
            `Successfully imported ${result.count} enrolled students into Master College Database!`
          );
          setTimeout(() => setExportNotice(null), 4000);
        } else {
          alert(
            result.message ||
              "Could not parse file. Make sure file contains student records with roll numbers."
          );
        }
      };
      reader.readAsText(file);
    }
    e.target.value = null;
  };

  // Import Text Pasted directly from PDF or document
  const handlePasteSubmit = (e) => {
    e.preventDefault();
    if (!pasteText.trim()) return;

    const result = parseStudentsFromRawText(pasteText);
    if (result.success) {
      refreshMasterList();
      setShowPasteModal(false);
      setPasteText("");
      setExportNotice(
        `Successfully extracted and added ${result.count} enrolled students from pasted text!`
      );
      setTimeout(() => setExportNotice(null), 4500);
    } else {
      alert(result.message || "No roll numbers could be detected in the pasted text.");
    }
  };

  // Add Single Student to Master DB
  const handleAddSingleMaster = (e) => {
    e.preventDefault();
    if (!newMasterRecord.rollNo || !newMasterRecord.name) return;

    addStudentToCollegeDB({
      ...newMasterRecord,
      rollNo: newMasterRecord.rollNo.toUpperCase().trim(),
      status: "ENROLLED",
    });

    refreshMasterList();
    setShowAddMasterModal(false);
    setNewMasterRecord({
      rollNo: "",
      appNo: "",
      name: "",
      branch: "Computer Engineering",
      batch: "2026 - 2030",
      semester: "I Semester",
      fatherName: "",
      bloodGroup: "O+",
    });
    setExportNotice("Student added to College Master Database! They can now register and verify.");
    setTimeout(() => setExportNotice(null), 3500);
  };

  // Filter registered students
  const filteredStudents = students.filter((s) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(query) ||
      s.rollNo.toLowerCase().includes(query) ||
      (s.appNo && s.appNo.toString().toLowerCase().includes(query)) ||
      (s.phone && s.phone.includes(query)) ||
      (s.fatherName && s.fatherName.toLowerCase().includes(query));

    const matchesBranch = selectedBranch === "ALL" || s.branch === selectedBranch;
    return matchesSearch && matchesBranch;
  });

  // Filter master DB records
  const filteredMaster = masterRecords.filter((s) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(query) ||
      s.rollNo.toLowerCase().includes(query) ||
      (s.appNo && s.appNo.toString().toLowerCase().includes(query)) ||
      (s.fatherName && s.fatherName.toLowerCase().includes(query));

    const matchesBranch = selectedBranch === "ALL" || s.branch === selectedBranch;
    return matchesSearch && matchesBranch;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-900 to-teal-950 text-white rounded-3xl p-5 sm:p-6 shadow-md border-b-4 border-amber-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-1.5">
            <Database className="w-3.5 h-3.5 text-amber-300" />
            <span>Admin Data Management</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            IET DAVV Institutional Registry & Database
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-0.5">
            View generated student ID cards or manage official College Master Registry (Excel / CSV Verification)
          </p>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          {adminSubTab === "REGISTERED" ? (
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-extrabold text-xs shadow-md transition-transform active:scale-95 shrink-0"
              title="Download CSV to open in Microsoft Excel"
            >
              <Download className="w-4 h-4" />
              <span>Export to Excel (.CSV)</span>
            </button>
          ) : (
            <button
              onClick={handleExportMasterCSV}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-extrabold text-xs shadow-md transition-transform active:scale-95 shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Export Master DB (.CSV)</span>
            </button>
          )}

          <button
            onClick={() => setShowAddCardModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs shadow-md transition-transform active:scale-95 shrink-0"
            title="Create single student card directly as Admin"
          >
            <PlusCircle className="w-4 h-4 text-slate-950" />
            <span>Add Single Entry (Issue Card)</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-md flex items-center space-x-2 text-xs font-semibold animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-200" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Sub Tabs: Registered Cards vs College Master Database */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setAdminSubTab("REGISTERED")}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              adminSubTab === "REGISTERED"
                ? "bg-white text-slate-900 shadow-sm"
                : "hover:text-slate-900"
            }`}
          >
            <CreditCard className="w-4 h-4 text-blue-600" />
            <span>Generated Student Cards ({students.length})</span>
          </button>
          <button
            onClick={() => setAdminSubTab("MASTER_DB")}
            className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
              adminSubTab === "MASTER_DB"
                ? "bg-white text-slate-900 shadow-sm"
                : "hover:text-slate-900"
            }`}
          >
            <Database className="w-4 h-4 text-emerald-600" />
            <span>College Master Registry Database ({masterRecords.length})</span>
          </button>
        </div>

        {/* Master DB Action Controls */}
        {adminSubTab === "MASTER_DB" && (
          <div className="flex flex-wrap items-center gap-2 px-2">
            <label className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm">
              <Upload className="w-3.5 h-3.5" />
              <span>{isProcessingFile ? "Reading File..." : "Upload PDF / Excel / CSV"}</span>
              <input
                type="file"
                accept=".xlsx,.xls,.pdf,.csv,.txt,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                onChange={handleFileUpload}
                disabled={isProcessingFile}
                className="hidden"
              />
            </label>
            <button
              onClick={() => setShowPasteModal(true)}
              className="flex items-center space-x-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors border border-indigo-200"
              title="Copy text from your PDF or document and paste it directly"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>Paste from PDF</span>
            </button>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors border border-slate-200"
              title="Download standard CSV template to fill student data"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>CSV Template</span>
            </button>
            <button
              onClick={handleLoadOfficialBatch}
              className="flex items-center space-x-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold transition-colors border border-amber-300 shadow-sm"
              title="Load all 1,011 official students from university document"
            >
              <Database className="w-3.5 h-3.5 text-amber-600" />
              <span>Load Official Batch (1,011)</span>
            </button>
            <button
              onClick={() => setShowAddMasterModal(true)}
              className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Single Entry</span>
            </button>
            {masterRecords.length > 0 && (
              <button
                onClick={handleClearMasterList}
                className="flex items-center space-x-1 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold transition-colors border border-rose-200"
                title="Clear all records from Master DB"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear DB</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="text-[11px] font-bold text-slate-500 uppercase">
            {adminSubTab === "REGISTERED" ? "Total Generated Cards" : "Total Enrolled in DB"}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {adminSubTab === "REGISTERED" ? students.length : masterRecords.length}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {adminSubTab === "REGISTERED" ? "Active ID Cards" : "Official College Records"}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="text-[11px] font-bold text-blue-600 uppercase">Computer Engg</div>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {(adminSubTab === "REGISTERED" ? students : masterRecords).filter((s) =>
              s.branch.includes("Computer")
            ).length}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">CS Department</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="text-[11px] font-bold text-indigo-600 uppercase">Information Tech</div>
          <div className="text-2xl font-black text-indigo-700 mt-1">
            {(adminSubTab === "REGISTERED" ? students : masterRecords).filter((s) =>
              s.branch.includes("Information")
            ).length}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">IT Department</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="text-[11px] font-bold text-amber-600 uppercase">Other Branches</div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {(adminSubTab === "REGISTERED" ? students : masterRecords).filter(
              (s) => !s.branch.includes("Computer") && !s.branch.includes("Information")
            ).length}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">CSBS, EC, ME, CE, EI, EEE, IPE</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Roll No, JEE App No, Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 font-medium text-slate-700"
          >
            <option value="ALL">All Departments (9 Branches)</option>
            <option value="Computer Engineering">Computer Engineering (CSE)</option>
            <option value="CSBS">CS &amp; Business Systems (CSBS)</option>
            <option value="Information Technology">Information Technology (IT)</option>
            <option value="Electronics & Telecommunication">Electronics &amp; Telecommunication (ETC)</option>
            <option value="Electronics & Instrumentation">Electronics &amp; Instrumentation (EI)</option>
            <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
            <option value="Civil Engineering">Civil Engineering (CE)</option>
            <option value="Electrical & Electronics Engineering">Electrical &amp; Electronics (EEE)</option>
            <option value="Industrial Production Engineering">Industrial Production (IPE)</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Showing{" "}
          <strong>
            {adminSubTab === "REGISTERED" ? filteredStudents.length : filteredMaster.length}
          </strong>{" "}
          rows
        </div>
      </div>

      {/* TAB 1: REGISTERED STUDENT ID CARDS TABLE */}
      {adminSubTab === "REGISTERED" && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-3.5 py-3 text-center border-r border-slate-200">#</th>
                  <th className="px-3 py-3 border-r border-slate-200">Photo</th>
                  <th className="px-4 py-3 border-r border-slate-200">Roll / Enrollment No</th>
                  <th className="px-4 py-3 border-r border-slate-200">Student Name</th>
                  <th className="px-4 py-3 border-r border-slate-200">Branch / Dept</th>
                  <th className="px-3 py-3 border-r border-slate-200">Batch</th>
                  <th className="px-3 py-3 border-r border-slate-200">Sem</th>
                  <th className="px-3 py-3 border-r border-slate-200 text-center">Blood</th>
                  <th className="px-4 py-3 border-r border-slate-200">Mobile Phone</th>
                  <th className="px-4 py-3 border-r border-slate-200">Father's Name</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredStudents.map((st, index) => {
                  const isEven = index % 2 === 0;
                  return (
                    <tr
                      key={st.rollNo}
                      className={`hover:bg-emerald-50/60 transition-colors ${
                        isEven ? "bg-white" : "bg-slate-50/60"
                      }`}
                    >
                      <td className="px-3.5 py-2.5 font-mono text-center text-slate-400 border-r border-slate-200 font-semibold">
                        {index + 1}
                      </td>
                      <td className="px-3 py-2 border-r border-slate-200">
                        <img
                          src={st.avatar}
                          alt={st.name}
                          className="w-8 h-9 object-cover rounded-md border border-slate-300 shadow-sm mx-auto"
                        />
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-blue-900 border-r border-slate-200 whitespace-nowrap">
                        {st.rollNo}
                      </td>
                      <td className="px-4 py-2.5 font-extrabold text-slate-900 border-r border-slate-200 whitespace-nowrap">
                        {st.name}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 border-r border-slate-200 whitespace-nowrap font-medium">
                        {st.branch}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.batch || "2022-26"}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.semester || "VI Sem"}
                      </td>
                      <td className="px-3 py-2.5 text-center border-r border-slate-200 whitespace-nowrap">
                        <span className="font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 text-[10px]">
                          {st.bloodGroup}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-700 border-r border-slate-200 whitespace-nowrap">
                        {st.phone || "-"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.fatherName || "-"}
                      </td>
                      <td className="px-4 py-2 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => onViewCard(st)}
                            className="p-1.5 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                            title="View Generated ID Card"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              onViewCard(st);
                              setTimeout(() => window.print(), 350);
                            }}
                            className="p-1.5 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Print Official Physical ID Card"
                          >
                            <Printer className="w-4 h-4 text-slate-700" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(st)}
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Student Profile (Admin Only)"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteStudent(st.rollNo)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-slate-400">
                      No matching registered student records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COLLEGE MASTER ENROLLMENT REGISTRY TABLE */}
      {adminSubTab === "MASTER_DB" && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-3 bg-blue-50/60 border-b border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-900">
            <span className="font-semibold flex items-center gap-1.5">
              <Database className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Official Enrolled Students Directory (IET DAVV). Only Roll Numbers uploaded in this master list can register and generate an ID card.
              </span>
            </span>
            <span className="font-mono font-bold text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded-full shrink-0">
              {masterRecords.length} Students Enrolled
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-3.5 py-3 text-center border-r border-slate-200">#</th>
                  <th className="px-4 py-3 border-r border-slate-200">IET Roll No</th>
                  <th className="px-4 py-3 border-r border-slate-200">JEE / App No</th>
                  <th className="px-4 py-3 border-r border-slate-200">Official Student Name</th>
                  <th className="px-4 py-3 border-r border-slate-200">Branch / Department</th>
                  <th className="px-3 py-3 border-r border-slate-200">Batch</th>
                  <th className="px-3 py-3 border-r border-slate-200">Semester</th>
                  <th className="px-3.5 py-3 text-center">Enrollment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredMaster.map((st, index) => {
                  const isEven = index % 2 === 0;
                  const hasRegistered = students.some(
                    (r) =>
                      r.rollNo.toUpperCase() === st.rollNo.toUpperCase() ||
                      (st.appNo && r.appNo && r.appNo.toString() === st.appNo.toString())
                  );

                  return (
                    <tr
                      key={st.rollNo}
                      className={`hover:bg-blue-50/60 transition-colors ${
                        isEven ? "bg-white" : "bg-slate-50/60"
                      }`}
                    >
                      <td className="px-3.5 py-2.5 font-mono text-center text-slate-400 border-r border-slate-200 font-semibold">
                        {index + 1}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-blue-900 border-r border-slate-200 whitespace-nowrap">
                        {st.rollNo}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.appNo || "-"}
                      </td>
                      <td className="px-4 py-2.5 font-extrabold text-slate-900 border-r border-slate-200 whitespace-nowrap">
                        {st.name}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 border-r border-slate-200 whitespace-nowrap font-medium">
                        {st.branch}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.batch}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 border-r border-slate-200 whitespace-nowrap">
                        {st.semester}
                      </td>
                      <td className="px-3.5 py-2 text-center whitespace-nowrap">
                        {hasRegistered ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>Card Issued</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                            <span>Pending Reg</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredMaster.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <div className="max-w-md mx-auto space-y-3 text-slate-500">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div className="font-bold text-slate-800 text-sm">
                          {masterRecords.length === 0
                            ? "College Master Registry is Currently Empty"
                            : "No matching student records found"}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {masterRecords.length === 0
                            ? "Aapke paas jo student details hain (PDF, Excel .xlsx, ya CSV file), unhe upload karein ya text copy-paste karein. Upload hone ke baad hi students apna ID card verify aur generate kar payenge."
                            : "Search query or filter did not match any enrolled students in the database."}
                        </p>
                        {masterRecords.length === 0 && (
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            <button
                              onClick={handleLoadOfficialBatch}
                              className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-sm transition-transform active:scale-95"
                            >
                              <Database className="w-3.5 h-3.5" />
                              <span>Load Official IET 2026 Batch (1,011 Students)</span>
                            </button>
                            <label className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{isProcessingFile ? "Reading File..." : "Upload PDF / Excel / CSV File"}</span>
                              <input
                                type="file"
                                accept=".xlsx,.xls,.pdf,.csv,.txt,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                                onChange={handleFileUpload}
                                disabled={isProcessingFile}
                                className="hidden"
                              />
                            </label>
                            <button
                              onClick={() => setShowPasteModal(true)}
                              className="flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold border border-indigo-300"
                            >
                              <FileText className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Paste Text from PDF</span>
                            </button>
                            <button
                              onClick={handleDownloadTemplate}
                              className="flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-300"
                            >
                              <Download className="w-3.5 h-3.5 text-slate-500" />
                              <span>CSV Template</span>
                            </button>
                            <button
                              onClick={() => setShowAddMasterModal(true)}
                              className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-300"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Add Single Entry</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD SINGLE STUDENT TO COLLEGE MASTER DB */}
      {showAddMasterModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-emerald-100 text-emerald-900 rounded-xl">
                  <UserPlus className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Add Enrolled Student to Master DB</h3>
                  <p className="text-xs text-slate-500">IET DAVV Eligible Enrollment List</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddMasterModal(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSingleMaster} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Roll / Enrollment No *</label>
                <input
                  type="text"
                  required
                  value={newMasterRecord.rollNo}
                  onChange={(e) =>
                    setNewMasterRecord({ ...newMasterRecord, rollNo: e.target.value })
                  }
                  placeholder="e.g. 26C1001 or 0801CS221099"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl uppercase font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">JEE / Application No (Optional)</label>
                <input
                  type="text"
                  value={newMasterRecord.appNo || ""}
                  onChange={(e) =>
                    setNewMasterRecord({ ...newMasterRecord, appNo: e.target.value })
                  }
                  placeholder="e.g. 260310713748"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Student Name *</label>
                <input
                  type="text"
                  required
                  value={newMasterRecord.name}
                  onChange={(e) =>
                    setNewMasterRecord({ ...newMasterRecord, name: e.target.value })
                  }
                  placeholder="Student Full Name"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Branch / Department</label>
                <select
                  value={newMasterRecord.branch}
                  onChange={(e) =>
                    setNewMasterRecord({ ...newMasterRecord, branch: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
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

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch</label>
                  <input
                    type="text"
                    value={newMasterRecord.batch}
                    onChange={(e) =>
                      setNewMasterRecord({ ...newMasterRecord, batch: e.target.value })
                    }
                    placeholder="2026 - 2030"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Semester</label>
                  <input
                    type="text"
                    value={newMasterRecord.semester}
                    onChange={(e) =>
                      setNewMasterRecord({ ...newMasterRecord, semester: e.target.value })
                    }
                    placeholder="I Semester"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Father's Name</label>
                <input
                  type="text"
                  value={newMasterRecord.fatherName}
                  onChange={(e) =>
                    setNewMasterRecord({ ...newMasterRecord, fatherName: e.target.value })
                  }
                  placeholder="Father's Full Name"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddMasterModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  Save to Master DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PASTE TEXT DIRECTLY FROM PDF / DOCUMENT */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-indigo-100 text-indigo-900 rounded-xl">
                  <FileText className="w-5 h-5 text-indigo-700" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Paste Student Data from PDF
                  </h3>
                  <p className="text-xs text-slate-500">
                    Fast & Direct • Auto-detects Roll Numbers & Names
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPasteModal(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
              <span className="font-bold block">💡 How to use:</span>
              <p className="text-[11px] text-blue-800 leading-relaxed">
                Apna college PDF document open karein, text select karein (<strong>Ctrl + A</strong>), copy karein (<strong>Ctrl + C</strong>), aur neeche box mein paste (<strong>Ctrl + V</strong>) karke <strong>Extract & Save</strong> button dabayein. System automatically saare roll numbers aur students add kar lega!
              </p>
            </div>

            <form onSubmit={handlePasteSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Paste Copied Text from PDF *
                </label>
                <textarea
                  required
                  rows={8}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`Example:\n0801CS221001  Aman Sharma  Computer Engineering\n0801IT221024   Priya Patel  Information Technology\n...`}
                  className="w-full p-3 border border-slate-300 rounded-xl font-mono text-[11px] focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPasteModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-transform active:scale-95"
                >
                  Extract & Save to Master DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN EDIT STUDENT PROFILE MODAL */}
      {editingStudent && editFormData && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-center items-start p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-auto animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 bg-blue-100 text-blue-900 rounded-2xl">
                  <Edit3 className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Edit Student Profile (Admin Only)
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Roll No: <strong>{editingStudent.rollNo}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditingStudent(null);
                  setEditFormData(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Roll / Enrollment No *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.rollNo}
                    onChange={(e) => setEditFormData({ ...editFormData, rollNo: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 uppercase font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">JEE / Application No</label>
                  <input
                    type="text"
                    value={editFormData.appNo || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, appNo: e.target.value })}
                    placeholder="e.g. 260310713748"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={editFormData.bloodGroup}
                    onChange={(e) => setEditFormData({ ...editFormData, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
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

              <div>
                <label className="block font-bold text-slate-700 mb-1">Branch / Department</label>
                <select
                  value={editFormData.branch}
                  onChange={(e) => setEditFormData({ ...editFormData, branch: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch</label>
                  <input
                    type="text"
                    value={editFormData.batch}
                    onChange={(e) => setEditFormData({ ...editFormData, batch: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Semester</label>
                  <input
                    type="text"
                    value={editFormData.semester}
                    onChange={(e) => setEditFormData({ ...editFormData, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Father's Name</label>
                  <input
                    type="text"
                    value={editFormData.fatherName}
                    onChange={(e) => setEditFormData({ ...editFormData, fatherName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Mobile</label>
                  <input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Password</label>
                  <input
                    type="text"
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                    placeholder="Student login password"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Card Validity</label>
                  <input
                    type="text"
                    value={editFormData.validTill}
                    onChange={(e) => setEditFormData({ ...editFormData, validTill: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              {/* Photo update */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Student Photo</label>
                <div className="flex items-center gap-3">
                  <img
                    src={editFormData.avatar}
                    alt="Preview"
                    className="w-12 h-14 object-cover rounded-xl border border-slate-300 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditPhotoUpload}
                      className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                    />
                    <input
                      type="text"
                      value={editFormData.avatar?.startsWith("data:image/svg") ? "" : editFormData.avatar}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          avatar: e.target.value || DEFAULT_AVATAR_SVG,
                        })
                      }
                      placeholder="Or enter image URL"
                      className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudent(null);
                    setEditFormData(null);
                  }}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-md transition-transform active:scale-95"
                >
                  Save Changes (Admin)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN DIRECT ADD STUDENT CARD (SINGLE ENTRY) MODAL */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-center items-start p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-auto animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 bg-emerald-100 text-emerald-900 rounded-2xl">
                  <UserPlus className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Add Single Student Entry & Issue ID Card
                  </h3>
                  <p className="text-xs text-slate-500">
                    Directly creates student record, ID Card and adds to official master DB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddCardModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDirectCard} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newCardRecord.name}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, name: e.target.value })}
                    placeholder="e.g. Aman Sharma"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Roll / Enrollment No *</label>
                  <input
                    type="text"
                    required
                    value={newCardRecord.rollNo}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, rollNo: e.target.value })}
                    placeholder="e.g. 26C1001"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 uppercase font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">JEE / Application No (Optional)</label>
                  <input
                    type="text"
                    value={newCardRecord.appNo}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, appNo: e.target.value })}
                    placeholder="e.g. 260310713748"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={newCardRecord.bloodGroup}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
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

              <div>
                <label className="block font-bold text-slate-700 mb-1">Branch / Department *</label>
                <select
                  value={newCardRecord.branch}
                  onChange={(e) => setNewCardRecord({ ...newCardRecord, branch: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic Batch</label>
                  <input
                    type="text"
                    value={newCardRecord.batch}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, batch: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Current Semester</label>
                  <input
                    type="text"
                    value={newCardRecord.semester}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Father's Name</label>
                  <input
                    type="text"
                    value={newCardRecord.fatherName}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, fatherName: e.target.value })}
                    placeholder="Father's Full Name"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Mobile</label>
                  <input
                    type="tel"
                    value={newCardRecord.phone}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, phone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={newCardRecord.password}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, password: e.target.value })}
                    placeholder="Student login password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Card Validity</label>
                  <input
                    type="text"
                    value={newCardRecord.validTill}
                    onChange={(e) => setNewCardRecord({ ...newCardRecord, validTill: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Student Photo</label>
                <div className="flex items-center gap-3">
                  <img
                    src={newCardRecord.avatar}
                    alt="Preview"
                    className="w-12 h-14 object-cover rounded-xl border border-slate-300 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCardPhotoUpload}
                      className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700"
                    />
                    <input
                      type="text"
                      value={newCardRecord.avatar.startsWith("data:image/svg") ? "" : newCardRecord.avatar}
                      onChange={(e) => setNewCardRecord({ ...newCardRecord, avatar: e.target.value })}
                      placeholder="Or enter image URL"
                      className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCardModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-transform active:scale-95"
                >
                  Create & Issue Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
