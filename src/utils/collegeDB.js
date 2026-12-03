// IET DAVV Official Master Enrolled Student Registry
import * as XLSX from "xlsx";
import officialStudentsData from "../data/iet_master_students.json";

const MASTER_DB_KEY = "iet_davv_college_master_records";

// Official 2026 Batch Student Records from Document (1,011 Enrolled Students)
export const DEFAULT_MASTER_RECORDS = officialStudentsData;

export const BRANCH_CODE_MAP = {
  B: "CSBS",
  C: "Computer Engineering",
  T: "Electronics & Telecommunication",
  I: "Information Technology",
  E: "Electronics & Instrumentation",
  M: "Mechanical Engineering",
  V: "Civil Engineering",
  L: "Electrical & Electronics Engineering",
  P: "Industrial Production Engineering",
  CS: "Computer Engineering",
  CSE: "Computer Engineering",
  CSBS: "CSBS",
  IT: "Information Technology",
  EC: "Electronics & Telecommunication",
  ETC: "Electronics & Telecommunication",
  EI: "Electronics & Instrumentation",
  ME: "Mechanical Engineering",
  CE: "Civil Engineering",
  EE: "Electrical & Electronics Engineering",
  EEE: "Electrical & Electronics Engineering",
  IPE: "Industrial Production Engineering",
};

// Load / Reload Official Students from Document
export function loadOfficialStudentsData() {
  saveCollegeMasterRecords(officialStudentsData);
  return officialStudentsData;
}

// Get Master Enrolled Students
export function getCollegeMasterRecords() {
  try {
    const data = localStorage.getItem(MASTER_DB_KEY);
    if (!data) {
      saveCollegeMasterRecords(officialStudentsData);
      return officialStudentsData;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];

    // Purge old mock demo records (Aman Sharma, Rohan Kulkarni, Priya Patel, etc.)
    const hasOldDemo = parsed.some(
      (s) =>
        s.rollNo === "0801CS221001" ||
        s.name === "Aman Sharma" ||
        s.name === "Rohan Kulkarni" ||
        s.name === "Priya Patel"
    );
    if (hasOldDemo && parsed.length <= 15) {
      saveCollegeMasterRecords(officialStudentsData);
      return officialStudentsData;
    }

    return parsed;
  } catch {
    return [];
  }
}

// Save Master Enrolled Students
export function saveCollegeMasterRecords(records) {
  try {
    localStorage.setItem(MASTER_DB_KEY, JSON.stringify(records));
    if (typeof fetch !== "undefined") {
      fetch("/api/master-registry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(records),
      }).catch(() => {});
    }
  } catch {}
  return records;
}

// Clear all master records
export function clearCollegeMasterRecords() {
  try {
    localStorage.setItem(MASTER_DB_KEY, JSON.stringify([]));
    if (typeof fetch !== "undefined") {
      fetch("/api/master-registry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([]),
      }).catch(() => {});
    }
  } catch {}
  return [];
}

// Add single student to college database
export function addStudentToCollegeDB(student) {
  const current = getCollegeMasterRecords();
  const exists = current.findIndex(
    (s) => s.rollNo.toUpperCase() === student.rollNo.toUpperCase()
  );
  let updated;
  if (exists >= 0) {
    updated = [...current];
    updated[exists] = student;
  } else {
    updated = [student, ...current];
  }
  saveCollegeMasterRecords(updated);
  return updated;
}

// Bulk Import from CSV text with intelligent header detection
export function importMasterCSV(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { success: false, count: 0, message: "CSV file is empty or missing headers." };
  }

  const current = getCollegeMasterRecords();
  const firstLine = lines[0];
  const delim = firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";

  const rawHeaders = firstLine
    .split(delim)
    .map((h) => h.replace(/^["'\s]+|["'\s]+$/g, "").toLowerCase());

  let rollIdx = rawHeaders.findIndex(
    (h) => h.includes("roll") || h.includes("enroll") || h.includes("sr") || h.includes("scholar")
  );
  let appIdx = rawHeaders.findIndex(
    (h) => h.includes("app") || h.includes("jee") || h.includes("application")
  );
  let nameIdx = rawHeaders.findIndex(
    (h) => (h.includes("name") || h.includes("student")) && !h.includes("father")
  );
  let branchIdx = rawHeaders.findIndex(
    (h) =>
      h.includes("branch") ||
      h.includes("dept") ||
      h.includes("department") ||
      h.includes("course")
  );
  let batchIdx = rawHeaders.findIndex(
    (h) => h.includes("batch") || h.includes("year") || h.includes("session")
  );
  let semIdx = rawHeaders.findIndex(
    (h) => h.includes("sem") || h.includes("semester")
  );
  let fatherIdx = rawHeaders.findIndex((h) => h.includes("father"));
  let bloodIdx = rawHeaders.findIndex((h) => h.includes("blood"));

  // Fallbacks
  if (rollIdx === -1) rollIdx = 0;
  if (nameIdx === -1) nameIdx = rawHeaders.length > 2 ? 2 : 1;
  if (branchIdx === -1) branchIdx = rawHeaders.length > 3 ? 3 : -1;
  if (batchIdx === -1) batchIdx = rawHeaders.length > 4 ? 4 : -1;
  if (semIdx === -1) semIdx = rawHeaders.length > 5 ? 5 : -1;

  const newRecords = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i]
      .split(delim)
      .map((p) => p.replace(/^["'\s]+|["'\s]+$/g, "").trim());

    const rollNo = (row[rollIdx] || "").toUpperCase().trim();
    if (rollNo && rollNo.length >= 2) {
      const appNo = appIdx >= 0 && row[appIdx] ? row[appIdx] : "";
      const name = nameIdx >= 0 && row[nameIdx] ? row[nameIdx] : "Student";

      let branch = "Computer Engineering";
      const codeFromRoll = rollNo.match(/^\d{2}([A-Z]{1,3})\d/);
      const codeFromUnivRoll = rollNo.match(/^0801([A-Z]{2,4})\d/);
      if (branchIdx >= 0 && row[branchIdx]) {
        const rawBranch = row[branchIdx].trim();
        branch = BRANCH_CODE_MAP[rawBranch.toUpperCase()] || rawBranch;
      } else if (codeFromRoll && BRANCH_CODE_MAP[codeFromRoll[1]]) {
        branch = BRANCH_CODE_MAP[codeFromRoll[1]];
      } else if (codeFromUnivRoll && BRANCH_CODE_MAP[codeFromUnivRoll[1]]) {
        branch = BRANCH_CODE_MAP[codeFromUnivRoll[1]];
      }

      const batch =
        batchIdx >= 0 && row[batchIdx] ? row[batchIdx] : "2026 - 2030";
      const semester =
        semIdx >= 0 && row[semIdx] ? row[semIdx] : "I Semester";
      const fatherName = fatherIdx >= 0 && row[fatherIdx] ? row[fatherIdx] : "";
      const bloodGroup = bloodIdx >= 0 && row[bloodIdx] ? row[bloodIdx] : "O+";

      newRecords.push({
        rollNo,
        appNo,
        name,
        branch,
        batch,
        semester,
        fatherName,
        bloodGroup,
        status: "ENROLLED",
      });
    }
  }

  if (newRecords.length === 0) {
    return { success: false, count: 0, message: "No valid student rows found in CSV." };
  }

  // Merge with existing
  const rollMap = new Map();
  [...newRecords, ...current].forEach((item) => {
    if (!rollMap.has(item.rollNo.toUpperCase())) {
      rollMap.set(item.rollNo.toUpperCase(), item);
    }
  });

  const merged = Array.from(rollMap.values());
  saveCollegeMasterRecords(merged);
  return { success: true, count: newRecords.length };
}

// Master Verification Function
// Supports verification by either College Roll No (e.g. 26C1001) OR JEE / App No (e.g. 260310713748)
export function verifyStudentFromCollegeDB(query) {
  if (!query || typeof query !== "string") {
    return { verified: false, message: "Please enter your Roll No or JEE Application No." };
  }

  const clean = query.replace(/\s+/g, "").toUpperCase();
  let masterList = getCollegeMasterRecords();

  if (masterList.length === 0) {
    masterList = loadOfficialStudentsData();
  }

  // Match by Roll No OR JEE Application No (space and case insensitive)
  const found = masterList.find(
    (s) =>
      (s.rollNo && s.rollNo.replace(/\s+/g, "").toUpperCase() === clean) ||
      (s.appNo && s.appNo.toString().replace(/\s+/g, "") === clean)
  );

  if (found) {
    return {
      verified: true,
      message: `Verified IET DAVV Student: ${found.name} (${found.branch})`,
      studentData: found,
    };
  }

  return {
    verified: false,
    message: `Record "${clean}" not found in uploaded IET DAVV enrollment records.`,
  };
}

// Parse student records from any raw text (extracted from PDF, Word, or pasted text)
// Uses intelligent chunk boundary detection to extract multi-column and single-column PDF tables
export function parseStudentsFromRawText(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { success: false, count: 0, message: "No text provided to parse." };
  }

  const detected = [];

  // 1. Look for IET DAVV Roll Numbers (e.g. 26B1001, 26C1001, 26T1001, 25C1001, 0801CS..., etc.)
  const ietRollRegex = /\b(\d{2}[A-Z]{1,3}\d{3,5}|0801[A-Z]{2,4}\d{6})\b/gi;
  const ietMatches = [...rawText.matchAll(ietRollRegex)];

  if (ietMatches.length > 0) {
    for (let i = 0; i < ietMatches.length; i++) {
      const rollNo = ietMatches[i][1].toUpperCase();
      const startIndex = ietMatches[i].index + rollNo.length;
      const endIndex = (i + 1 < ietMatches.length) ? ietMatches[i + 1].index : rawText.length;

      const chunk = rawText.substring(startIndex, endIndex).trim();
      // Look for 8-14 digit JEE / Application No
      const numMatch = chunk.match(/\b(\d{8,14})\b/);
      const appNo = numMatch ? numMatch[1] : "";

      let nameCandidate = chunk;
      if (appNo) {
        nameCandidate = nameCandidate.replace(appNo, " ");
      }

      // Remove unwanted noise words like headers
      nameCandidate = nameCandidate
        .replace(/IET[- ]DAVV.*$/gim, " ")
        .replace(/B\.Tech.*$/gim, " ")
        .replace(/Section.*$/gim, " ")
        .replace(/Sr\.\s*No\.?/gi, " ")
        .replace(/App\.\s*No\.?/gi, " ")
        .replace(/JEE\s*Roll\s*No\.?/gi, " ")
        .replace(/Name/gi, " ")
        .replace(/[^a-zA-Z\s]/g, " ")
        .trim();

      const nameTokens = nameCandidate
        .split(/\s+/)
        .filter(
          (t) =>
            t.length > 1 &&
            !/^(SECTION|DAVV|IET|TECH|SR|NO|APP|JEE|ROLL|NAME|YR|YEAR|INDORE)$/i.test(t)
        );

      const name = nameTokens.length > 0 ? nameTokens.slice(0, 4).join(" ") : "Student " + rollNo;

      let branch = "Computer Engineering";
      const singleLetterMatch = rollNo.match(/^\d{2}([A-Z])\d{3,5}$/);
      if (singleLetterMatch && BRANCH_CODE_MAP[singleLetterMatch[1]]) {
        branch = BRANCH_CODE_MAP[singleLetterMatch[1]];
      } else {
        const multiLetterMatch = rollNo.match(/^[0-9]*(?:0801|\d{2})?([A-Z]{2,4})/);
        if (multiLetterMatch && BRANCH_CODE_MAP[multiLetterMatch[1]]) {
          branch = BRANCH_CODE_MAP[multiLetterMatch[1]];
        }
      }

      let batch = "2026 - 2030";
      const yrMatch = rollNo.match(/^(?:0801[A-Z]{2,4})?(\d{2})/);
      if (yrMatch) {
        const yr = parseInt(yrMatch[1], 10);
        if (yr >= 18 && yr <= 35) {
          const startYr = 2000 + yr;
          batch = `${startYr} - ${startYr + 4}`;
        }
      }

      detected.push({
        rollNo,
        appNo,
        name: name.trim(),
        branch,
        batch,
        semester: "I Semester",
        fatherName: "",
        bloodGroup: "O+",
        status: "ENROLLED",
      });
    }
  } else {
    // 2. Generic fallback for standard formats (0801CS..., etc.)
    const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    for (const line of lines) {
      const genericRoll = line.match(/\b([0-9]{4}[A-Z]{2,4}[0-9]{4,8}|[A-Z0-9]{7,15})\b/i);
      if (genericRoll) {
        const rollNo = genericRoll[1].toUpperCase();
        let branch = "Computer Engineering";
        const codeMatch = rollNo.match(/^(?:0801|\d{2})([A-Z]{1,4})\d/);
        if (codeMatch && BRANCH_CODE_MAP[codeMatch[1]]) {
          branch = BRANCH_CODE_MAP[codeMatch[1]];
        }

        const cleaned = line
          .replace(new RegExp(`\\b${rollNo}\\b`, "i"), "")
          .replace(/^\d+[\s.)-]+/, "")
          .replace(/computer|information|engineering|technology|mechanical|civil|telecom|instrumentation|semester|sem|b\.tech|batch/gi, "")
          .replace(/\b(202\d\s*-\s*202\d|\d{1,2}\s*semester|[ABO][+-])\b/gi, "")
          .replace(/[^a-zA-Z\s]/g, " ")
          .trim();

        const tokens = cleaned.split(/\s+/).filter((t) => t.length > 1);
        const name = tokens.length > 0 ? tokens.slice(0, 3).join(" ") : "Student " + rollNo;

        detected.push({
          rollNo,
          appNo: "",
          name: name.trim(),
          branch,
          batch: "2026 - 2030",
          semester: "I Semester",
          fatherName: "",
          bloodGroup: "O+",
          status: "ENROLLED",
        });
      }
    }
  }

  if (detected.length === 0) {
    return {
      success: false,
      count: 0,
      message:
        "No student roll numbers detected in the document. Please ensure the document contains roll numbers like 26C1001, 26B1001, etc.",
    };
  }

  // Deduplicate and merge
  const current = getCollegeMasterRecords();
  const rollMap = new Map();
  [...detected, ...current].forEach((item) => {
    if (!rollMap.has(item.rollNo.toUpperCase())) {
      rollMap.set(item.rollNo.toUpperCase(), item);
    }
  });

  const merged = Array.from(rollMap.values());
  saveCollegeMasterRecords(merged);

  return { success: true, count: detected.length, records: detected };
}

// Extract students directly from a PDF file using client-side PDF.js
export async function extractStudentsFromPDF(file) {
  if (!file) throw new Error("No PDF file provided.");

  if (!window.pdfjsLib) {
    throw new Error(
      "PDF parser library is loading. Please check internet connection or copy-paste text from your PDF using 'Paste from PDF'."
    );
  }

  try {
    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = "";
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const items = textContent.items;
      if (!items || items.length === 0) continue;

      // Sort items: Top to bottom (Y descending), Left to right (X ascending)
      items.sort((a, b) => {
        const yA = a.transform[5];
        const yB = b.transform[5];
        if (Math.abs(yA - yB) > 4) {
          return yB - yA;
        }
        return a.transform[4] - b.transform[4];
      });

      let pageText = "";
      let lastY = null;
      for (const item of items) {
        const str = item.str.trim();
        if (!str) continue;
        const currentY = item.transform[5];
        if (lastY === null) {
          pageText += str;
        } else if (Math.abs(currentY - lastY) > 4) {
          pageText += "\n" + str;
        } else {
          pageText += " " + str;
        }
        lastY = currentY;
      }

      fullText += pageText + "\n\n";
    }

    return parseStudentsFromRawText(fullText);
  } catch (err) {
    throw new Error("Could not parse PDF file: " + (err.message || err));
  }
}

// Extract students directly from an Excel spreadsheet (.xlsx, .xls) using SheetJS
export async function extractStudentsFromExcel(file) {
  if (!file) throw new Error("No Excel file provided.");

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });
    let combinedCsv = "";

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(sheet);
      combinedCsv += csv + "\n";
    }

    // Try standard CSV parse first
    const csvResult = importMasterCSV(combinedCsv);
    if (csvResult.success && csvResult.count > 0) {
      return csvResult;
    }

    // Fallback to text chunk parser
    return parseStudentsFromRawText(combinedCsv);
  } catch (err) {
    throw new Error("Could not parse Excel file: " + (err.message || err));
  }
}
