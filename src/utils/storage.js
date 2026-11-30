import { INITIAL_STUDENTS, INITIAL_FACULTY, INITIAL_VISITORS, INITIAL_LOGS, COLLEGE_INFO } from "../data/mockData";

const KEYS = {
  STUDENTS: "iet_gate_students",
  FACULTY: "iet_gate_faculty",
  VISITORS: "iet_gate_visitors",
  LOGS: "iet_gate_logs",
  SETTINGS: "iet_gate_settings",
};

// ================= GUARD / TERMINAL SETTINGS =================
export function getGuardSettings() {
  try {
    const data = localStorage.getItem(KEYS.SETTINGS);
    if (!data) {
      const def = {
        gateName: "Main Entrance (Gate No. 1, Khandwa Road)",
        guardName: "Security Incharge R. K. Singh",
        shift: "Morning Shift (07:00 - 15:00)",
        soundEnabled: true,
      };
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(def));
      return def;
    }
    return JSON.parse(data);
  } catch {
    return {
      gateName: "Main Entrance (Gate No. 1, Khandwa Road)",
      guardName: "Security Incharge R. K. Singh",
      shift: "Morning Shift (07:00 - 15:00)",
      soundEnabled: true,
    };
  }
}

export function saveGuardSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  return settings;
}

// ================= STUDENTS CRUD =================
export function getStudents() {
  try {
    const data = localStorage.getItem(KEYS.STUDENTS);
    if (!data) {
      localStorage.setItem(KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
      return INITIAL_STUDENTS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_STUDENTS;
  }
}

export function saveStudent(student) {
  const current = getStudents();
  const existsIndex = current.findIndex(
    (s) => s.rollNo.trim().toLowerCase() === student.rollNo.trim().toLowerCase()
  );
  let updated;
  if (existsIndex >= 0) {
    updated = [...current];
    updated[existsIndex] = { ...updated[existsIndex], ...student };
  } else {
    updated = [student, ...current];
  }
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(updated));
  return updated;
}

export function updateStudent(originalRollNo, updatedData) {
  const current = getStudents();
  const index = current.findIndex(
    (s) => s.rollNo.trim().toLowerCase() === originalRollNo.trim().toLowerCase()
  );
  if (index >= 0) {
    current[index] = { ...current[index], ...updatedData };
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(current));
    return current;
  }
  return current;
}

export function deleteStudent(rollNo) {
  const current = getStudents();
  const filtered = current.filter(
    (s) => s.rollNo.trim().toLowerCase() !== rollNo.trim().toLowerCase()
  );
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(filtered));
  return filtered;
}

// ================= FACULTY =================
export function getFaculty() {
  try {
    const data = localStorage.getItem(KEYS.FACULTY);
    if (!data) {
      localStorage.setItem(KEYS.FACULTY, JSON.stringify(INITIAL_FACULTY));
      return INITIAL_FACULTY;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_FACULTY;
  }
}

// ================= VISITORS CRUD =================
export function getVisitors() {
  try {
    const data = localStorage.getItem(KEYS.VISITORS);
    if (!data) {
      localStorage.setItem(KEYS.VISITORS, JSON.stringify(INITIAL_VISITORS));
      return INITIAL_VISITORS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_VISITORS;
  }
}

export function addVisitor(visitorData) {
  const visitors = getVisitors();
  const settings = getGuardSettings();
  const newPassNumber = `V-${Math.floor(100 + Math.random() * 900)}`;
  const newVisitor = {
    id: `VIS-2026-${Date.now().toString().slice(-4)}`,
    passNumber: newPassNumber,
    status: "INSIDE",
    entryTime: new Date().toISOString(),
    exitTime: null,
    ...visitorData,
  };

  const updated = [newVisitor, ...visitors];
  localStorage.setItem(KEYS.VISITORS, JSON.stringify(updated));

  // Auto record gate entry log
  addLog({
    personId: newVisitor.id,
    name: newVisitor.name,
    category: "Visitor",
    branch: `${newVisitor.department} (${newVisitor.purpose.slice(0, 22)})`,
    type: "ENTRY",
    method: "Visitor E-Pass Issued",
    status: "VISITOR_PASS",
    passNumber: newVisitor.passNumber,
    vehicleNumber: newVisitor.vehicleNumber || "Pedestrian",
    gate: settings.gateName,
    guardName: settings.guardName,
  });

  return newVisitor;
}

export function updateVisitor(visitorId, updatedData) {
  const current = getVisitors();
  const index = current.findIndex((v) => v.id === visitorId || v.passNumber === visitorId);
  if (index >= 0) {
    current[index] = { ...current[index], ...updatedData };
    localStorage.setItem(KEYS.VISITORS, JSON.stringify(current));
    return current;
  }
  return current;
}

export function deleteVisitor(visitorId) {
  const current = getVisitors();
  const filtered = current.filter((v) => v.id !== visitorId && v.passNumber !== visitorId);
  localStorage.setItem(KEYS.VISITORS, JSON.stringify(filtered));
  return filtered;
}

export function markVisitorExit(visitorId) {
  const visitors = getVisitors();
  const settings = getGuardSettings();
  const idx = visitors.findIndex((v) => v.id === visitorId || v.passNumber === visitorId);
  if (idx >= 0) {
    const target = visitors[idx];
    target.status = "EXITED";
    target.exitTime = new Date().toISOString();
    visitors[idx] = target;
    localStorage.setItem(KEYS.VISITORS, JSON.stringify(visitors));

    // Record exit log
    addLog({
      personId: target.id,
      name: target.name,
      category: "Visitor",
      branch: `${target.department} (Exit Checkout)`,
      type: "EXIT",
      method: "Pass Verification",
      status: "EXIT_CONFIRMED",
      passNumber: target.passNumber,
      vehicleNumber: target.vehicleNumber || "Pedestrian",
      gate: settings.gateName,
      guardName: settings.guardName,
    });
    return target;
  }
  return null;
}

// ================= GATE LOGS =================
export function getLogs() {
  try {
    const data = localStorage.getItem(KEYS.LOGS);
    if (!data) {
      localStorage.setItem(KEYS.LOGS, JSON.stringify(INITIAL_LOGS));
      return INITIAL_LOGS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_LOGS;
  }
}

export function addLog(logData) {
  const logs = getLogs();
  const settings = getGuardSettings();
  const newLog = {
    id: `LOG-${Date.now().toString().slice(-4)}`,
    timestamp: new Date().toISOString(),
    gate: settings.gateName,
    guardName: settings.guardName,
    ...logData,
  };
  const updated = [newLog, ...logs];
  localStorage.setItem(KEYS.LOGS, JSON.stringify(updated));
  return newLog;
}

export function clearAllLogs() {
  localStorage.setItem(KEYS.LOGS, JSON.stringify([]));
  return [];
}

// ================= MASTER LOOKUP ENGINE =================
export function lookupPersonOrPass(query) {
  if (!query || typeof query !== "string") return null;
  const clean = query.trim().toLowerCase();

  const students = getStudents();
  const faculty = getFaculty();
  const visitors = getVisitors();

  // 1. Direct Student lookup by Roll No or ID or Name
  let foundStudent = students.find(
    (s) =>
      s.rollNo.toLowerCase() === clean ||
      s.id.toLowerCase() === clean ||
      (s.qrData && s.qrData.toLowerCase() === clean) ||
      s.name.toLowerCase() === clean
  );
  if (foundStudent) return { type: "STUDENT", data: foundStudent };

  // 2. Partial check inside QR Code content (e.g. "IET-DAVV:STUDENT:0801CS221001...")
  foundStudent = students.find((s) => clean.includes(s.rollNo.toLowerCase()));
  if (foundStudent) return { type: "STUDENT", data: foundStudent };

  // 3. Faculty lookup
  let foundFaculty = faculty.find(
    (f) =>
      f.rollNo.toLowerCase() === clean ||
      f.id.toLowerCase() === clean ||
      (f.qrData && f.qrData.toLowerCase() === clean) ||
      clean.includes(f.rollNo.toLowerCase()) ||
      f.name.toLowerCase() === clean
  );
  if (foundFaculty) return { type: "FACULTY", data: foundFaculty };

  // 4. Visitor lookup
  let foundVisitor = visitors.find(
    (v) =>
      v.passNumber.toLowerCase() === clean ||
      v.id.toLowerCase() === clean ||
      v.mobile.replace(/\s+/g, "").includes(clean.replace(/\s+/g, "")) ||
      clean.includes(v.passNumber.toLowerCase())
  );
  if (foundVisitor) return { type: "VISITOR", data: foundVisitor };

  return null;
}

export function resetAllData() {
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
  localStorage.setItem(KEYS.FACULTY, JSON.stringify(INITIAL_FACULTY));
  localStorage.setItem(KEYS.VISITORS, JSON.stringify(INITIAL_VISITORS));
  localStorage.setItem(KEYS.LOGS, JSON.stringify(INITIAL_LOGS));
}
