/* SMART SCHOLAR — single-page app: navigation + content for every sidebar section.
   Authentication is handled by portal-guard.js; module data migration to Supabase remains in progress. */
(() => {
  "use strict";

  /* Authentication is enforced by portal-guard.js before this script loads. */

  /* =====================================================================
     ELEMENTS & CONSTANTS
  ===================================================================== */
  const content = document.getElementById("content");
  const sidebar = document.getElementById("sidebar");
  const profileTrigger = document.getElementById("profileTrigger");
  const profileDropdown = document.getElementById("profileDropdown");
  const logoKey = "smartScholarSchoolLogo";
  const schoolKey = "smartScholarSchoolName";
  const DEFAULT_SCHOOL = "SMART SCHOLAR COLLEGE";
  const LOGIN_PAGE = "indexi.html"; // page opened after "Log out"

  // Replace these placeholders with your real support details.
  const SUPPORT = {
    phone: "+256 759401680",
    whatsapp: "+256 759401680",
    email: "support@smartscholar.ug",
    hours: "Monday – Friday, 9:00 AM – 5:00 PM"
  };

  const CLASSES = ["S.1", "S.2", "S.3", "S.4", "S.5", "S.6",];
  const ALL_SUBJECTS = ["English", "Mathematics", "Biology", "Chemistry", "Geography",
    "History", "Physics", "CRE", "ICT", "Agriculture", "Fine Art",
    "Literature", "Food & Nutrition", "Entrepreneurship", "Kiswahili", "Physical Education", "IRE", "Luganda"];
  // O'Level (S.1–S.4) default subjects per class; change them under Assessments → Subject Selection.
  const O_LEVEL_LOWER = ["English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History",
    "Kiswahili", "Physical Education", "Entrepreneurship", "CRE"];
  const O_LEVEL_UPPER = ["English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History",
    "CRE", "Entrepreneurship", "ICT", "Agriculture"];
  // A'Level (S.5–S.6): principal subjects + subsidiary papers.
  const A_LEVEL_CLASSES = ["S.5", "S.6"];
  const A_LEVEL = ["Physics", "Chemistry", "Biology", "Mathematics", "Economics", "Geography", "History",
    "Literature in English", "Divinity", "Entrepreneurship", "Agriculture", "Fine Art", "Luganda", "Kiswahili", "IRE"];
  const A_LEVEL_SUBSIDIARY = ["General Paper", "Subsidiary Mathematics", "Subsidiary ICT"];
  const A_LEVEL_COMBINATIONS = [
    { code: "PCM", subjects: ["Physics", "Chemistry", "Mathematics"] },
    { code: "PCB", subjects: ["Physics", "Chemistry", "Biology"] },
    { code: "BCM", subjects: ["Biology", "Chemistry", "Mathematics"] },
    { code: "BCG", subjects: ["Biology", "Chemistry", "Geography"] },
    { code: "BCA", subjects: ["Biology", "Chemistry", "Agriculture"] },
    { code: "PEM", subjects: ["Physics", "Economics", "Mathematics"] },
    { code: "MEG", subjects: ["Mathematics", "Economics", "Geography"] },
    { code: "MEE", subjects: ["Mathematics", "Economics", "Entrepreneurship"] },
    { code: "HEG", subjects: ["History", "Economics", "Geography"] },
    { code: "HED", subjects: ["History", "Economics", "Divinity"] },
    { code: "HEL", subjects: ["History", "Economics", "Literature in English"] },
    { code: "HGL", subjects: ["History", "Geography", "Literature in English"] },
    { code: "DEL", subjects: ["Divinity", "Economics", "Literature in English"] }
  ];
  const DEFAULT_EXAMS = ["B.O.T", "M.O.T", "E.O.T"]; // starting list only — schools can delete and create examinations
  const TERMS = ["Term 1", "Term 2", "Term 3"];
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const PERIODS = [
    { time: "8:00 – 9:10" }, { time: "9:10 – 10:20" },
    { time: "10:20 – 10:50", label: "BREAK TIME" },
    { time: "10:50 – 12:00" }, { time: "12:00 – 13:10" },
    { time: "13:10 – 14:10", label: "LUNCH BREAK" },
    { time: "14:10 – 15:20" }, { time: "15:20 – 16:40" }
  ];
  const STAFF_ROLES = ["Head Teacher", "Deputy Head Teacher", "Director of Studies", "Class Teacher",
    "Subject Teacher", "Bursar", "Secretary", "Matron / Patron", "Non-teaching Staff"];
  const PAY_METHODS = ["Cash", "Mobile Money", "Bank Deposit", "Cheque"];
  const EXPENSE_CATEGORIES = ["Salaries", "Utilities", "Stationery", "Food & Kitchen", "Maintenance",
    "Transport", "Medical", "Other"];

  // D1–F9 grades: O'Level first grade column and A'Level paper grades.
  const DEFAULT_GRADES = [
    { min: 80, max: 100, grade: "D1", points: 1, comment: "Excellent" },
    { min: 70, max: 79, grade: "D2", points: 2, comment: "Very good" },
    { min: 60, max: 69, grade: "C3", points: 3, comment: "Good" },
    { min: 55, max: 59, grade: "C4", points: 4, comment: "Fairly good" },
    { min: 50, max: 54, grade: "C5", points: 5, comment: "Credit" },
    { min: 45, max: 49, grade: "C6", points: 6, comment: "Credit" },
    { min: 40, max: 44, grade: "P7", points: 7, comment: "Pass" },
    { min: 35, max: 39, grade: "P8", points: 8, comment: "Weak pass" },
    { min: 0, max: 34, grade: "F9", points: 9, comment: "Fail" }
  ];
  // O'Level achievement levels, as printed on the school's report card.
  const DEFAULT_COMPETENCY = [
    { min: 90, max: 100, grade: "A", level: "Exceptional", descriptor: "Demonstrates an extraordinary level of competency by applying innovatively and creatively the acquired knowledge and skills" },
    { min: 80, max: 89, grade: "B", level: "Outstanding", descriptor: "Demonstrates high level of competency by applying the acquired knowledge and skills" },
    { min: 60, max: 79, grade: "C", level: "Satisfactory", descriptor: "Demonstrates a minimum level of competency by applying the acquired knowledge and skills in real life situations" },
    { min: 50, max: 59, grade: "D", level: "Basic", descriptor: "Demonstrates a minimum level of competency by applying the acquired knowledge and skills in real life situations" },
    { min: 0, max: 49, grade: "E", level: "Elementary", descriptor: "Demonstrates below the basic level of competency by applying the acquired knowledge and skills in real life situations" }
  ];
  // A'Level (UACE) principal grades and points.
  const DEFAULT_ALEVEL = [
    { min: 80, max: 100, grade: "A", points: 6, meaning: "Principal pass" },
    { min: 70, max: 79, grade: "B", points: 5, meaning: "Principal pass" },
    { min: 60, max: 69, grade: "C", points: 4, meaning: "Principal pass" },
    { min: 55, max: 59, grade: "D", points: 3, meaning: "Principal pass" },
    { min: 50, max: 54, grade: "E", points: 2, meaning: "Principal pass" },
    { min: 40, max: 49, grade: "O", points: 1, meaning: "Subsidiary pass" },
    { min: 0, max: 39, grade: "F", points: 0, meaning: "Fail" }
  ];
  const DEFAULT_REMARKS = [
    { min: 80, max: 100, teacher: "Excellent work. Keep it up!", head: "Outstanding performance. Well done." },
    { min: 65, max: 79, teacher: "Very good work. Aim even higher.", head: "Good performance. Keep improving." },
    { min: 50, max: 64, teacher: "Fair work. More effort is needed.", head: "Average performance. Work harder." },
    { min: 0, max: 49, teacher: "Weak performance. Needs extra support.", head: "Below average. Parents should follow up closely." }
  ];

  const pageTitles = {"dashboard": "Dashboard", "admission": "Admission", "students-update": "Update Student Data", "students": "Active Students", "promote-students": "Promote Students", "alumni": "Alumni", "teacher-add": "Add Teacher", "teachers": "Teacher List", "timetables": "Timetables", "announcements": "Announcements", "subject-selection": "Subject Selection", "enter-marks": "Enter Marks", "generate-reports": "Generate Reports", "results": "View Results", "grading-scale": "Grading Scale", "remarks": "Remarks", "term-settings": "Termly Settings", "school-fees": "School Fees", "receipts": "Receipts", "fees-balances": "Fees Balances", "expenditure": "Expenditure", "contacts": "Contact Management", "support": "Get System Support", "student-profile": "Student Profile", "settings": "School Settings", "user-settings": "User Settings", "system-users": "System Users"};

  /* =====================================================================
     STORAGE
  ===================================================================== */
  const PREFIX = "smartScholar:";
  const clone = value => JSON.parse(JSON.stringify(value));

  function load(key, fallback) {
    try {
      const raw = SSDB.getItem(PREFIX + key);
      if (raw !== null) return JSON.parse(raw);
    } catch { /* storage blocked or damaged — use the default */ }
    return typeof fallback === "function" ? fallback() : clone(fallback);
  }

  function save(key, value) {
    try {
      let removedLearnerIds = [];
      if (key === "students") {
        let previous = [];
        try { previous = JSON.parse(SSDB.getItem(PREFIX + key) || "[]"); } catch { previous = []; }
        const currentIds = new Set((Array.isArray(value) ? value : []).map(s => String(s.id)));
        removedLearnerIds = (Array.isArray(previous) ? previous : [])
          .filter(s => !currentIds.has(String(s.id)) && s.admNo)
          .map(s => String(s.admNo));
      }
      SSDB.setItem(PREFIX + key, JSON.stringify(value));
      if (key === "students" && typeof SSDB.syncStudents === "function") {
        SSDB.syncStudents(value, removedLearnerIds).then(result => {
          if (!result?.ok) toast(`Student changes are in this browser, but Supabase could not save them: ${result?.error || "Check database access."}`, "error");
        });
      }
      if (key === "timetables" && typeof SSDB.syncTimetables === "function") {
        SSDB.syncTimetables(value).then(result => {
          if (!result?.ok) toast(`Timetable changes could not be saved to Supabase: ${result?.error || "Check database access."}`, "error");
          else toast("Timetable saved to Supabase.");
        });
      }
      if (key === "classSubjects" && SSDB.syncClassSubjects) SSDB.syncClassSubjects(value).then(r => { if (!r?.ok) toast(`Subject selections could not be saved to Supabase: ${r?.error}`, "error"); else toast("Class subjects saved to Supabase.", "success"); });
      if (key === "announcements" && SSDB.syncAnnouncements) { const base=window.__announcementBaseline||[]; const ids=new Set((value||[]).map(a=>String(a.id))); const removed=base.filter(id=>!ids.has(String(id))); SSDB.syncAnnouncements(value,removed).then(r=>{if(!r?.ok)toast(`Announcements could not be saved to Supabase: ${r?.error}`,"error");}); }
      if (key === "marks" && SSDB.syncMarks) SSDB.syncMarks(value).then(r=>{if(!r?.ok)toast(`Marks could not be saved to Supabase: ${r?.error}`,"error");else toast("Marks saved to Supabase.","success");});
      if (key === "grades" || key === "competency" || key === "alevelGrades") if (SSDB.syncGradingScale) SSDB.syncGradingScale(key,value).then(r=>{if(!r?.ok)toast(`Grading scale could not be saved to Supabase: ${r?.error}`,"error");else toast("Grading scale saved to Supabase.","success");});
      if (key === "remarks" && SSDB.syncReportRemarks) SSDB.syncReportRemarks(value).then(r=>{if(!r?.ok)toast(`Remarks could not be saved to Supabase: ${r?.error}`,"error");else toast("Remarks saved to Supabase.","success");});
      if (key === "teachers" && typeof SSDB.syncStaff === "function") {
        const baseline = window.__staffBeforeSave || [];
        const removedStaffNos = baseline.filter(t => !(Array.isArray(value) ? value : []).some(n => n.staffNo === t.staffNo)).map(t => t.staffNo).filter(Boolean);
        window.__staffBeforeSave = Array.isArray(value) ? value.map(t => ({ staffNo: t.staffNo })) : [];
        SSDB.syncStaff(value, removedStaffNos).then(result => {
          if (!result?.ok) toast(`Staff changes could not be saved to Supabase: ${result?.error || "Check database access."}`, "error");
        });
      }
      if (key === "fees" && SSDB.syncFeeStructure) SSDB.syncFeeStructure(value).then(r => { if (!r?.ok) toast(`Fee structure could not be saved to Supabase: ${r?.error}`, "error"); else toast("Fee structure and student invoices saved to Supabase.", "success"); });
      if (key === "payments" && SSDB.syncPayments) SSDB.syncPayments(value).then(r => { if (!r?.ok) toast(`Payments could not be saved to Supabase: ${r?.error}`, "error"); else toast("Payments and receipts saved to Supabase.", "success"); });
      if (key === "expenses" && SSDB.syncExpenses) { const base=window.__financeExpenseBaseline||[]; const ids=new Set((value||[]).map(x=>String(x.id))); SSDB.syncExpenses(value).then(r=>{if(!r?.ok)toast(`Expenses could not be saved to Supabase: ${r?.error}`,"error");else toast("Expenditure records saved to Supabase.","success");}); }
      return true;
    } catch {
      toast("Could not save. The data could not be stored.");
      return false;
    }
  }

  function getRaw(key) { try { return SSDB.getItem(key); } catch { return null; } }
  function setRaw(key, value) { try { SSDB.setItem(key, value); return true; } catch { return false; } }

  /* Parents Portal bridge: copies parent-facing information (notices, fee statements, term dates) to MySQL. */
  let portalCsrf = "";
  async function portalPublish(payload) {
    try {
      if (!portalCsrf) {
        const t = await fetch("portal-publish-api.php?action=csrf", { credentials: "same-origin", cache: "no-store" });
        portalCsrf = (await t.json()).csrf || "";
      }
      const r = await fetch("portal-publish-api.php", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, csrf: portalCsrf })
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 419 || r.status === 401) portalCsrf = "";
      return data.ok ? data : { ok: false, error: data.error || `Server error (${r.status}).` };
    } catch { return { ok: false, error: "Could not reach the server." }; }
  }

  /* =====================================================================
     DATA HELPERS
  ===================================================================== */
  const defaultClassSubjects = () => Object.fromEntries(CLASSES.map(c => [c,
    A_LEVEL_CLASSES.includes(c) ? [...A_LEVEL, ...A_LEVEL_SUBSIDIARY] : ["S.1", "S.2"].includes(c) ? [...O_LEVEL_LOWER] : [...O_LEVEL_UPPER]]));
  const defaultFees = () => Object.fromEntries(CLASSES.map(c => [c, { day: 0, boarder: 0 }]));
  const defaultTerm = () => ({ year: String(new Date().getFullYear()), term: "Term 1", opens: "", closes: "", nextOpens: "", feesDue: "", theme: "" });
  const defaultSettings = () => ({ motto: "", address: "", phone: "", email: "", currency: "UGX", houses: "", abbr: "", phone2: "", website: "" });

  const settings = () => ({ ...defaultSettings(), ...load("settings", {}) });
  const termInfo = () => ({ ...defaultTerm(), ...load("term", {}) });
  const termTag = () => { const t = termInfo(); return `${t.term} ${t.year}`; };
  const schoolName = () => getRaw(schoolKey) || DEFAULT_SCHOOL;
  const houses = () => String(settings().houses || "").split(",").map(h => h.trim()).filter(Boolean);
  const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""));
  const allStudents = () => load("students", []);
  const activeStudents = cls => allStudents().filter(s => s.state !== "alumni" && (!cls || s.class === cls)).sort(byName);
  const findStudent = id => allStudents().find(s => s.id === id);
  const allSubjects = () => [...new Set([...ALL_SUBJECTS, ...load("customSubjects", [])])];
  // Subjects that can be offered in a class (A'Level classes use the A'Level list).
  const subjectPool = cls => A_LEVEL_CLASSES.includes(cls)
    ? [...new Set([...A_LEVEL, ...A_LEVEL_SUBSIDIARY, ...load("customSubjects", [])])] : allSubjects();
  const classSubjects = cls => load("classSubjects", defaultClassSubjects)[cls] || [];
  const fees = () => ({ ...defaultFees(), ...load("fees", {}) });

  function structureFee(cls, status) {
    const f = fees()[cls] || {};
    return Number(status === "boarder" ? f.boarder : f.day) || 0;
  }

  // The amount the student is meant to pay each term. A student's own amount (set at admission or
  // in Update Student Data) wins; otherwise the School Fees structure applies.
  function expectedFee(student) {
    const own = student.feePayable;
    return own === undefined || own === null || own === "" ? structureFee(student.class, student.status) : Number(own) || 0;
  }

  // Only amounts that differ from the structure are kept on the student, so the rest follow later fee changes.
  const ownFee = (amount, cls, status) => (Number(amount) === structureFee(cls, status) ? null : Number(amount));

  function paidThisTerm(id, payments = load("payments", [])) {
    const tag = termTag();
    return payments.filter(p => p.studentId === id && p.term === tag).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }

  // Finds the row of a grading scale that covers a mark (rounded to a whole number).
  function scaleRow(scale, mark) {
    if (mark === null || mark === undefined || mark === "" || isNaN(mark)) return null;
    const m = Math.round(Number(mark));
    return scale.find(g => m >= Number(g.min) && m <= Number(g.max)) || null;
  }
  const numericScale = () => load("grades", DEFAULT_GRADES);
  const competencyScale = () => load("competency", DEFAULT_COMPETENCY);
  const aLevelScale = () => load("alevelGrades", DEFAULT_ALEVEL);
  const gradeFor = mark => scaleRow(numericScale(), mark);
  const competencyFor = mark => scaleRow(competencyScale(), mark);
  const aGradeFor = mark => scaleRow(aLevelScale(), mark);

  function remarkFor(avg) {
    if (avg === null || avg === undefined || isNaN(avg)) return null;
    const a = Math.round(avg);
    return load("remarks", DEFAULT_REMARKS).find(r => a >= Number(r.min) && a <= Number(r.max)) || null;
  }

  function nextNumber(key) { const n = Number(load(key, 0)) + 1; save(key, n); return n; }
  /* Learner's ID = <SCHOOL CODE>/103/NNNN. Every class owns a block of 200 numbers:
     S.1 = 0001-0200, S.2 = 0201-0400, S.3 = 0401-0600 ... S.6 = 1001-1200. */
  function schoolAbbr() {
    const a = String(settings().abbr || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (a) return a;
    const initials = schoolName().split(/\s+/).filter(w => w && !/^(of|the|and)$/i.test(w)).map(w => w[0]).join("").toUpperCase();
    return initials.slice(0, 6) || "SS";
  }
  const classIdRange = cls => { const i = CLASSES.indexOf(cls); return i < 0 ? null : [i * 200 + 1, (i + 1) * 200]; };
  const formatLearnerId = n => `${schoolAbbr()}/103/${String(n).padStart(4, "0")}`;
  function idsLeft(cls) {
    const r = classIdRange(cls); if (!r) return 0;
    const counters = load("idCounters", {});
    return Math.max(0, r[1] - Math.max((counters[cls] || 0), r[0] - 1));
  }
  function peekLearnerId(cls) {
    const r = classIdRange(cls); if (!r) return null;
    const counters = load("idCounters", {});
    const used = new Set(load("students", []).map(s => s.admNo));
    let n = Math.max((counters[cls] || 0) + 1, r[0]);
    while (n <= r[1] && used.has(formatLearnerId(n))) n++;
    return n > r[1] ? null : formatLearnerId(n);
  }
  /* Gives every active learner an ID from their class block, in order of admission. Alumni keep their IDs. */
  async function renumberLearnerIds() {
    const students = allStudents();
    const plan = {}, skipped = [];
    CLASSES.forEach(c => {
      const list = students.filter(s => s.state !== "alumni" && s.class === c)
        .sort((a, b) => String(a.admittedOn || "").localeCompare(String(b.admittedOn || "")) || String(a.name).localeCompare(String(b.name)));
      plan[c] = list;
    });
    students.filter(s => s.state !== "alumni" && !CLASSES.includes(s.class)).forEach(s => skipped.push(s));
    const over = CLASSES.find(c => plan[c].length > 200);
    if (over) return notify("Too many learners", `${over} has ${plan[over].length} learners, but each class can only hold 200 Learner's IDs. Move some learners to another class or stream first.`, "error");
    const total = Object.values(plan).reduce((n, l) => n + l.length, 0);
    if (!total) return toast("There are no active learners to re-number.", "info");
    const ok = await askConfirm({ title: "Re-number all Learner's IDs?", icon: "tag", tone: "danger", confirmText: "Re-number",
      message: `${total} active learner(s) will get new IDs in the format ${schoolAbbr()}/103/NNNN, with S.1 from 0001, S.2 from 0201, and so on.\n\nIDs already printed on receipts or reports will no longer match. Alumni keep their IDs.${skipped.length ? `\n\n${skipped.length} learner(s) in classes outside S.1–S.6 are left unchanged.` : ""}` });
    if (!ok) return;
    const newId = {}, counters = {};
    CLASSES.forEach((c, ci) => plan[c].forEach((s, i) => { newId[s.id] = formatLearnerId(ci * 200 + 1 + i); counters[c] = ci * 200 + 1 + i; }));
    if (save("students", students.map(s => (newId[s.id] ? { ...s, admNo: newId[s.id] } : s))) && save("idCounters", counters))
      toast(`${total} Learner's IDs updated.`);
  }
  function nextLearnerId(cls) {
    const r = classIdRange(cls); if (!r) return null;
    const counters = load("idCounters", {});
    const used = new Set(load("students", []).map(s => s.admNo));
    let n = Math.max((counters[cls] || 0) + 1, r[0]);
    while (n <= r[1] && used.has(formatLearnerId(n))) n++;
    if (n > r[1]) return null;
    counters[cls] = n; save("idCounters", counters);
    return formatLearnerId(n);
  }
  const nextReceiptNo = () => `RCT-${String(nextNumber("receiptCounter")).padStart(5, "0")}`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function recordPayment({ studentId, amount, method, date, note }) {
    const payments = load("payments", []);
    const payment = {
      id: uid(), receiptNo: nextReceiptNo(), studentId, amount: Number(amount) || 0,
      method: method || "Cash", date: date || todayISO(), term: termTag(), note: note || ""
    };
    payments.unshift(payment);
    return save("payments", payments) ? payment : null;
  }

  /* =====================================================================
     FORMATTING & SMALL UTILITIES
  ===================================================================== */
  const esc = value => escapeHTML(value);
  const money = n => `${settings().currency || "UGX"} ${Number(n || 0).toLocaleString()}`;
  const statusLabel = s => s === "boarder" ? "Boarder" : s ? "Day" : "—";

  function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(String(iso).length === 10 ? iso + "T00:00:00" : iso);
    return isNaN(d) ? String(iso) : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function opts(list, selected = "", placeholder) {
    const first = placeholder !== undefined && placeholder !== null ? `<option value="">${esc(placeholder)}</option>` : "";
    return first + list.map(o => {
      const [value, label] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(value)}"${String(value) === String(selected) ? " selected" : ""}>${esc(label)}</option>`;
    }).join("");
  }

  function downloadFile(name, text, type = "text/csv;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportCSV(name, header, rows) {
    const cell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    downloadFile(name, "﻿" + [header, ...rows].map(r => r.map(cell).join(",")).join("\r\n"));
  }

  // Prints only the given element (report cards, receipts, timetables...).
  function printArea(el) {
    if (!el) return;
    document.body.classList.add("print-isolate");
    el.classList.add("print-target");
    const done = () => {
      document.body.classList.remove("print-isolate");
      el.classList.remove("print-target");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }

  /* =====================================================================
     UI BUILDING BLOCKS
  ===================================================================== */
  const icon = name => `<span class="material-symbols-outlined" aria-hidden="true">${name}</span>`;

  function heading(title, sub, actions = "") {
    return `<div class="dashboard-heading">
      <div class="heading-text"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>
      ${actions ? `<div class="dashboard-filters">${actions}</div>` : ""}
    </div>`;
  }

  function card(title, body, tools = "", cls = "") {
    return `<section class="content-card ${cls}">
      <div class="card-head"><h2>${esc(title)}</h2>${tools ? `<div class="card-tools">${tools}</div>` : ""}</div>
      ${body}
    </section>`;
  }

  const btn = (label, iconName, cls = "btn-primary", attrs = "") =>
    `<button type="button" class="btn ${cls}" ${attrs}>${iconName ? icon(iconName) : ""}<span>${esc(label)}</span></button>`;
  const iconBtn = (iconName, title, attrs = "", cls = "") =>
    `<button type="button" class="icon-btn ${cls}" title="${esc(title)}" aria-label="${esc(title)}" ${attrs}>${icon(iconName)}</button>`;
  const emptyRow = (cols, msg) => `<tr><td colspan="${cols}" class="empty-cell">${esc(msg)}</td></tr>`;
  const tableShell = (headers, bodyId) => `<div class="table-wrap"><table class="data-table">
      <thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody id="${bodyId}"></tbody></table></div>`;

  function emptyState(iconName, title, text, actions = "") {
    return `<div class="empty-state"><div class="placeholder-icon">${icon(iconName)}</div>
      <h3>${esc(title)}</h3><p>${esc(text)}</p>${actions ? `<div class="empty-actions">${actions}</div>` : ""}</div>`;
  }

  function field(f, value = "", prefix = "f") {
    const id = `${prefix}_${f.name}`;
    const req = f.required ? " required" : "";
    const v = value ?? "";
    let input;
    if (f.type === "checks") {
      const sel = Array.isArray(v) ? v : String(v || "").split(/[,;]\s*/).filter(Boolean);
      return `<div class="field${f.full ? " full-width" : ""}"><span>${esc(f.label)}</span>
        <div class="subject-selection">${(f.options || []).map(o => `<label class="subject-option"><input type="checkbox" name="${f.name}" value="${esc(o)}"${sel.includes(o) ? " checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div></div>`;
    } else if (f.type === "select") {
      input = `<select id="${id}" name="${f.name}"${req}>${opts(f.options || [], v, f.placeholder ?? (f.required ? "Select…" : "—"))}</select>`;
    } else if (f.type === "textarea") {
      input = `<textarea id="${id}" name="${f.name}" rows="3" placeholder="${esc(f.hint || "")}"${req}>${esc(v)}</textarea>`;
    } else {
      const numberAttrs = f.type === "number" ? ` min="${f.min ?? 0}" step="${f.step ?? "any"}"` : "";
      input = `<input id="${id}" name="${f.name}" type="${f.type || "text"}" value="${esc(v)}" placeholder="${esc(f.hint || "")}"${numberAttrs}${req}>`;
    }
    return `<label class="field${f.full ? " full-width" : ""}" for="${id}">
      <span>${esc(f.label)}${f.required ? ' <b class="req">*</b>' : ""}</span>${input}</label>`;
  }

  const formFields = (fields, values = {}, prefix = "f") =>
    `<div class="ss-form-grid">${fields.map(f => field(f, values[f.name], prefix)).join("")}</div>`;

  function readFields(form, fields) {
    const data = {};
    fields.forEach(f => {
      const el = form.elements[f.name];
      if (!el) return;
      if (f.type === "checks") { data[f.name] = [...form.querySelectorAll(`input[name="${f.name}"]:checked`)].map(i => i.value); return; }
      data[f.name] = f.type === "number" ? (el.value === "" ? 0 : Number(el.value)) : el.value.trim();
    });
    return data;
  }

  function fillFields(form, fields, values) {
    fields.forEach(f => {
      if (f.type === "checks") { const sel = values[f.name] || []; form.querySelectorAll(`input[name="${f.name}"]`).forEach(i => { i.checked = sel.includes(i.value); }); return; }
      const el = form.elements[f.name]; if (el) el.value = values[f.name] ?? "";
    });
  }

  /* Generic "form + searchable table" page (expenditure, contacts...). */
  function crudPage(cfg) {
    let items = load(cfg.key, []);
    let editing = null;
    const defaults = () => (typeof cfg.defaults === "function" ? cfg.defaults() : cfg.defaults || {});

    content.innerHTML = `${heading(cfg.title, cfg.sub)}
      <div class="page-stack">
        ${card(cfg.formTitle, `<form id="crudForm" novalidate>${formFields(cfg.fields, defaults(), cfg.key)}
          <div class="form-actions">
            ${btn("Cancel edit", "close", "btn-light", 'id="crudCancel" hidden')}
            <button type="submit" class="btn btn-primary">${icon("save")}<span id="crudSubmitLabel">Save</span></button>
          </div></form>`)}
        ${cfg.summary ? `<div id="crudSummary"></div>` : ""}
        ${card(cfg.listTitle, tableShell([...cfg.columns.map(c => c.label), "Actions"], "crudBody"), `<input type="search" class="table-search" id="crudSearch" placeholder="Search…" aria-label="Search records">`)}
      </div>`;

    const form = document.getElementById("crudForm");
    const body = document.getElementById("crudBody");
    const search = document.getElementById("crudSearch");
    const cancel = document.getElementById("crudCancel");
    const submitLabel = document.getElementById("crudSubmitLabel");

    function draw() {
      const q = search.value.trim().toLowerCase();
      const extra = cfg.extraRows ? cfg.extraRows() : [];
      let rows = [...items, ...extra].filter(r => !q || cfg.fields.some(f => String(r[f.name] ?? "").toLowerCase().includes(q)));
      if (cfg.sort) rows = rows.sort(cfg.sort);
      body.innerHTML = rows.length ? rows.map(r => `<tr>
          ${cfg.columns.map(c => `<td>${c.html(r)}</td>`).join("")}
          <td class="actions-col">${r._readonly ? `<span class="muted small">From admissions</span>` :
            iconBtn("edit", "Edit", `data-edit="${r.id}"`) + iconBtn("delete", "Delete", `data-del="${r.id}"`, "danger")}</td>
        </tr>`).join("") : emptyRow(cfg.columns.length + 1, cfg.empty || "No records yet.");
      if (cfg.summary) document.getElementById("crudSummary").innerHTML = cfg.summary(items);
    }

    function resetForm() {
      editing = null;
      fillFields(form, cfg.fields, defaults());
      submitLabel.textContent = "Save";
      cancel.hidden = true;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = readFields(form, cfg.fields);
      if (editing) items = items.map(i => (i.id === editing ? { ...i, ...data } : i));
      else items.unshift({ id: uid(), createdOn: todayISO(), ...data });
      if (save(cfg.key, items)) {
        toast(editing ? "Record updated." : "Record saved.");
        resetForm();
        draw();
      }
    });

    cancel.addEventListener("click", resetForm);
    search.addEventListener("input", draw);
    body.addEventListener("click", async event => {
      const edit = event.target.closest("[data-edit]");
      const del = event.target.closest("[data-del]");
      if (edit) {
        const item = items.find(i => i.id === edit.dataset.edit);
        if (!item) return;
        editing = item.id;
        fillFields(form, cfg.fields, item);
        submitLabel.textContent = "Update";
        cancel.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (del && await askConfirm("Delete this record?")) {
        items = items.filter(i => i.id !== del.dataset.del);
        save(cfg.key, items);
        if (editing === del.dataset.del) resetForm();
        draw();
        toast("Record deleted.");
      }
    });

    resetForm();
    draw();
  }

  /* Generic editable table (grading scale, remarks). */
  function editableTablePage(cfg) {
    let rows = load(cfg.key, cfg.defaults);
    content.innerHTML = `${heading(cfg.title, cfg.sub)}
      ${card(cfg.cardTitle, `${cfg.note ? `<p class="muted pad-b">${esc(cfg.note)}</p>` : ""}
        <div class="table-wrap"><table class="data-table edit-table">
          <thead><tr>${cfg.columns.map(c => `<th>${esc(c.label)}</th>`).join("")}<th></th></tr></thead>
          <tbody id="etBody"></tbody></table></div>
        <div class="form-actions">
          ${btn("Add row", "add", "btn-light", 'id="etAdd"')}
          ${btn("Restore defaults", "restart_alt", "btn-light", 'id="etReset"')}
          ${btn("Save changes", "save", "btn-primary", 'id="etSave"')}
        </div>`)}`;

    const body = document.getElementById("etBody");
    function draw() {
      body.innerHTML = rows.map((r, i) => `<tr>${cfg.columns.map(c =>
        `<td><input class="cell-input${c.type === "number" ? " narrow" : ""}${c.name === "descriptor" ? " wide" : ""}" type="${c.type || "text"}" data-i="${i}" data-name="${c.name}" value="${esc(r[c.name])}"${c.type === "number" ? ' min="0"' : ""} aria-label="${esc(c.label)}"></td>`
      ).join("")}<td class="actions-col">${iconBtn("delete", "Remove row", `data-remove="${i}"`, "danger")}</td></tr>`).join("")
        || emptyRow(cfg.columns.length + 1, "No rows. Click “Add row”.");
    }

    body.addEventListener("input", event => {
      const el = event.target;
      if (!el.dataset.name) return;
      const col = cfg.columns.find(c => c.name === el.dataset.name);
      rows[el.dataset.i][el.dataset.name] = col?.type === "number" ? (el.value === "" ? "" : Number(el.value)) : el.value;
    });
    body.addEventListener("click", event => {
      const rm = event.target.closest("[data-remove]");
      if (rm) { rows.splice(Number(rm.dataset.remove), 1); draw(); }
    });
    document.getElementById("etAdd").addEventListener("click", () => {
      rows.push(Object.fromEntries(cfg.columns.map(c => [c.name, c.type === "number" ? "" : ""])));
      draw();
    });
    document.getElementById("etReset").addEventListener("click", async () => {
      if (await askConfirm("Replace the current rows with the default values?")) { rows = clone(cfg.defaults); draw(); }
    });
    document.getElementById("etSave").addEventListener("click", () => {
      for (const r of rows) {
        if (r.min === "" || r.max === "" || Number(r.min) > Number(r.max) || Number(r.max) > 100) {
          return toast("Each row needs a valid range: From must be less than To, and 100 at most.");
        }
      }
      rows.sort((a, b) => Number(b.min) - Number(a.min));
      if (save(cfg.key, rows)) { draw(); toast("Changes saved."); }
    });
    draw();
  }

  /* =====================================================================
     PAGES
  ===================================================================== */
  const pages = {};

  /* ---------- DASHBOARD ---------- */
  pages.dashboard = () => {
    const students = activeStudents();
    const male = students.filter(s => s.gender === "Male").length;
    const female = students.filter(s => s.gender === "Female").length;
    const staff = load("teachers", []).length;
    const perClass = CLASSES.map(c => [c, students.filter(s => s.class === c).length]);
    const maxCount = Math.max(1, ...perClass.map(([, n]) => n));
    const payments = load("payments", []);
    const tag = termTag();
    const expected = students.reduce((sum, s) => sum + expectedFee(s), 0);
    const collected = payments.filter(p => p.term === tag).reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const outstanding = Math.max(0, expected - collected);
    const pct = expected ? Math.min(100, Math.round((collected / expected) * 100)) : 0;
    const collectedShare = expected > 0 ? Math.min(100, (collected / expected) * 100) : 0;
    const outstandingShare = 100 - collectedShare;
    const studentsById = Object.fromEntries(allStudents().map(s => [s.id, s]));
    const announcements = load("announcements", []).slice(0, 3);

    const stat = (label, value, note, iconName) => `<article class="stat-card"><div class="stat-card-copy"><span>${label}</span><strong>${value}</strong><small>${note}</small></div><span class="material-symbols-outlined stat-icon" aria-hidden="true">${iconName}</span></article>`;

    content.innerHTML = `
<div class="dashboard-heading">
  <div class="heading-text"><h1>Dashboard for ${esc(tag)}</h1><p>Welcome Back! | Here's your school overview for this term.</p></div>
</div>
<div class="dashboard-stats-grid">
  ${stat("Total Students", students.length, "Registered learners", "groups")}
  ${stat("Male Students", male, "Male learners", "boy")}
  ${stat("Female Students", female, "Female learners", "girl")}
  ${stat("Staff Members", staff, "Teachers and staff", "badge")}
</div>
<div class="dashboard-charts-grid">
  <section class="content-card dashboard-chart-card"><h2>Students per Class</h2>
    <div class="class-bar-chart" role="img" aria-label="Number of students in each class from Senior One to Senior Six"><div class="class-bar-axis">${perClass.map(([c, n]) => `<div class="class-bar-column"><strong class="class-bar-value">${n}</strong><div class="class-bar-track"><div class="class-bar-fill" style="height:${(n / maxCount) * 100}%"></div></div><span class="class-bar-label">${esc(c.replace(".", ""))}</span></div>`).join("")}</div></div>
    ${students.length ? "" : `<p class="muted small pad-t">No students have been admitted yet. The S1–S6 bars will update as students are registered.</p>${btn("Admit a student", "person_add", "btn-primary", 'data-page="admission"')}`}
  </section>
  <section class="content-card dashboard-chart-card"><div class="fees-chart-heading"><h2>Fees Collection</h2><span class="muted small">${esc(tag)}</span></div>
    <div class="fees-pie-layout">
      <div class="fees-pie" role="img" aria-label="Fees collected: ${pct} percent. Outstanding: ${Math.round(outstandingShare)} percent." style="background:conic-gradient(#16a765 0% ${collectedShare}%, #e45b66 ${collectedShare}% 100%)"><span>${pct}%<small>Collected</small></span></div>
      <div class="fees-pie-legend">
        <div><span class="fees-legend-dot collected-dot"></span><span>Collected</span><strong>${money(collected)}</strong></div>
        <div><span class="fees-legend-dot outstanding-dot"></span><span>Outstanding</span><strong>${money(outstanding)}</strong></div>
      </div>
    </div>
    <p class="muted small fees-chart-note">${pct}% of fees payable collected.${expected ? "" : " Set class fees under Financial Services → School fees."}</p>
  </section>
</div>
<div class="dashboard-charts-grid">
  <section class="content-card"><div class="card-head"><h2>Recent Payments</h2><div class="card-tools">${btn("All receipts", "receipt_long", "btn-light btn-sm", 'data-page="receipts"')}</div></div>
    ${payments.length ? `<ul class="simple-list">${payments.slice(0, 5).map(p => `<li><div><strong>${esc(studentsById[p.studentId]?.name || "Unknown student")}</strong><small>${esc(p.receiptNo)} · ${fmtDate(p.date)}</small></div><span class="text-green">${money(p.amount)}</span></li>`).join("")}</ul>`
      : `<p class="muted pad">No payments recorded yet.</p>`}
  </section>
  <section class="content-card"><h2>Quick Actions</h2>
  <div class="quick-actions">
    ${btn("Admit Student", "person_add", "btn-light", 'data-page="admission"')}
    ${btn("Add Teacher", "person_3", "btn-light", 'data-page="teacher-add"')}
    ${btn("Record Fees Payment", "payments", "btn-light", 'data-page="school-fees"')}
    ${btn("Enter Marks", "edit_note", "btn-light", 'data-page="enter-marks"')}
  </div>
</section>
</div>`;
  };

  /* =====================================================================
     ADMISSION — single admission, CSV bulk upload and class streams
  ===================================================================== */
  const isALevel = cls => A_LEVEL_CLASSES.includes(cls);
  const streamsMap = () => load("streams", {});
  const classStreams = cls => streamsMap()[cls] || [];
  const classLabel = s => (s.stream ? `${s.class} ${s.stream}` : s.class || "—");
  const aLevelPrincipals = cls => classSubjects(cls).filter(s => !A_LEVEL_SUBSIDIARY.includes(s));
  const SUBJECT_LETTERS = { Physics: "P", Chemistry: "C", Biology: "B", Mathematics: "M", Economics: "E",
    Geography: "G", History: "H", "Literature in English": "L", Divinity: "D", Entrepreneurship: "Ent",
    Agriculture: "Ag", "Fine Art": "A", Luganda: "Lg", Kiswahili: "K", IRE: "I" };
  const subjectLetter = s => SUBJECT_LETTERS[s] || s.charAt(0).toUpperCase();
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  function combinationCode(principals) {
    const preset = A_LEVEL_COMBINATIONS.find(c => sameSet(c.subjects, principals));
    return preset ? preset.code : principals.map(subjectLetter).join("");
  }

  // Ugandan phone numbers → +256XXXXXXXXX (accepts 07..., 7..., 256..., +256..., with spaces/dashes).
  function normalizePhone(value) {
    let d = String(value || "").replace(/[\s\-().]/g, "");
    if (d.startsWith("+")) d = d.slice(1);
    if (d.startsWith("256")) d = d.slice(3);
    else if (d.startsWith("0")) d = d.slice(1);
    return /^[2-9]\d{8}$/.test(d) ? `+256${d}` : null;
  }
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const keyOf = v => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  const SUBJECT_ALIASES = { maths: "Mathematics", math: "Mathematics", mtc: "Mathematics", eng: "English",
    bio: "Biology", chem: "Chemistry", phy: "Physics", phys: "Physics", geog: "Geography", geo: "Geography",
    hist: "History", ent: "Entrepreneurship", agric: "Agriculture", agr: "Agriculture", lit: "Literature",
    literature: "Literature", re: "CRE", cre: "CRE", div: "Divinity", econ: "Economics", eco: "Economics",
    pe: "Physical Education", art: "Fine Art", computer: "ICT", computerstudies: "ICT", kisw: "Kiswahili" };
  // Finds a subject from a list using its name or a common short form.
  function matchSubject(raw, list) {
    const k = keyOf(raw);
    if (!k) return null;
    const direct = list.find(s => keyOf(s) === k);
    if (direct) return direct;
    const alias = SUBJECT_ALIASES[k];
    if (alias) {
      const hit = list.find(s => keyOf(s) === keyOf(alias) || keyOf(s).startsWith(keyOf(alias)));
      if (hit) return hit;
    }
    return list.find(s => keyOf(s).startsWith(k) && k.length >= 4) || null;
  }
  function normSubsidiary(raw) {
    const k = keyOf(raw);
    if (!k) return "";
    if (["submath", "submaths", "sm", "subsidiarymathematics", "subsidiarymaths", "submathematics", "mathematics", "maths", "math"].includes(k)) return "Subsidiary Mathematics";
    if (["subict", "si", "ict", "subsidiaryict", "subcomputer", "computer"].includes(k)) return "Subsidiary ICT";
    return null;
  }
  const normClass = v => {
    const m = String(v || "").toUpperCase().replace(/SENIOR|SEN/g, "S").replace(/[\s.\-]/g, "").match(/^S([1-6])$/);
    return m ? `S.${m[1]}` : null;
  };
  const normGender = v => ({ m: "Male", male: "Male", boy: "Male", f: "Female", female: "Female", girl: "Female" })[keyOf(v)] || null;
  const normStatus = v => ({ b: "boarder", boarder: "boarder", boarding: "boarder", d: "day-scholar", day: "day-scholar",
    dayscholar: "day-scholar", dayscholars: "day-scholar" })[keyOf(v)] || null;
  const RELATIONSHIPS = ["Father", "Mother", "Guardian", "Other"];

  function admissionMarkup() {
    const step = (n, label) => `<div class="admission-step${n === 1 ? " active" : ""}" data-step="${n}"><span>${n}</span><small>${label}</small></div>`;
    return `<div class="admission-page">
  ${heading("ADMISSIONS | ADD NEW STUDENT", "Register students one at a time, or import a whole class from a CSV file.")}
  <div class="adm-tabs" role="tablist" aria-label="Admission options">
    <button type="button" class="adm-tab active" role="tab" aria-selected="true" data-adm-tab="single">${icon("person_add")}<span>Single Admission</span></button>
    <button type="button" class="adm-tab" role="tab" aria-selected="false" data-adm-tab="bulk">${icon("upload_file")}<span>Bulk Upload (CSV)</span></button>
    <button type="button" class="adm-tab" role="tab" aria-selected="false" data-adm-tab="streams">${icon("account_tree")}<span>Class Streams</span></button>
  </div>

  <!-- SINGLE ADMISSION -->
  <div data-adm-panel="single">
  <section class="admission-section" id="admissionSection">
    <div class="admission-card">
      <div class="admission-steps">${step(1, "Student Info")}${step(2, "Guardian Info")}${step(3, "Subject Selection")}${step(4, "Finish")}</div>
      <form id="admissionForm" novalidate>
        <div class="admission-form-step active" data-step="1">
          <h3>Student Information</h3>
          <p>All fields highlighted in red are mandatory.</p>
          <div class="admission-form-grid">
            <div class="form-group-red"><input type="text" name="full name" placeholder="Full Name" required minlength="3" maxlength="80" aria-label="Full name"></div>
            <div class="form-group"><input type="text" name="lin" placeholder="Learner Identification Number (LIN)" maxlength="30" aria-label="Learner Identification Number"></div>
            <div class="form-group-red"><select name="gender" required aria-label="Gender"><option value="" hidden>Gender</option><option>Male</option><option>Female</option></select></div>
            <div class="form-group-red"><select name="class" required aria-label="Class to join"><option value="" hidden>Select class</option>${CLASSES.map(c => `<option value="${c}">${c}${isALevel(c) ? " (A'Level)" : " (O'Level)"}</option>`).join("")}</select></div>
            <div class="form-group" id="admStreamWrap" hidden><select name="stream" aria-label="Stream"></select></div>
            <div class="form-group-red"><select name="study-status" required aria-label="Study status"><option value="" hidden>Study Status</option><option value="boarder">Boarder (B)</option><option value="day-scholar">Day Scholar (D)</option></select></div>
            <div class="form-group-red"><input type="number" name="fees-payable" placeholder="Fees Payable (amount the student is to pay)" min="0" step="any" required aria-label="Fees payable"></div>
            <div class="form-group"><select name="house" aria-label="House"><option value="">${houses().length ? "House" : "House (none set)"}</option>${houses().map(h => `<option value="${esc(h)}">${esc(h)}</option>`).join("")}</select></div>
            <div class="form-group"><input type="text" name="previousSchool" placeholder="Previous School" maxlength="100" aria-label="Previous school"></div>
            <div class="fee-hint full-width" id="admFeeHint" aria-live="polite"></div>
          </div>
        </div>

        <div class="admission-form-step" data-step="2">
          <h3>Guardian Information</h3>
          <p>All fields highlighted in red are mandatory.</p>
          <div class="admission-form-grid">
            <div class="form-group-red"><input type="text" name="guardianName" placeholder="Guardian Full Name" required minlength="3" maxlength="80" aria-label="Guardian full name"></div>
            <div class="form-group-red"><select name="relationship" required aria-label="Relationship to student"><option value="" hidden>Relationship to Student</option>${RELATIONSHIPS.map(r => `<option>${r}</option>`).join("")}</select></div>
            <div class="form-group-red"><input type="tel" name="guardianPhone" placeholder="Phone Number e.g. 0772 123456" required aria-label="Guardian phone number"></div>
            <div class="form-group"><input type="email" name="guardianEmail" placeholder="Email address" aria-label="Guardian email"></div>
            <div class="form-group"><input type="text" name="occupation" placeholder="Occupation" maxlength="60" aria-label="Occupation"></div>
            <div class="form-group"><textarea name="address" placeholder="Home Address" maxlength="200" aria-label="Home address"></textarea></div>
          </div>
        </div>

        <div class="admission-form-step" data-step="3">
          <h3>Subject Selection</h3>
          <p>Subjects come from the ones set for the class under Assessments → Subject Selection.</p>
          <div id="admSubjects"></div>
        </div>

        <div class="admission-form-step" data-step="4">
          <h3>Finish Admission</h3>
          <p>Review the admission details below.</p>
          <div class="admission-finish-message">
            <span class="material-symbols-outlined">fact_check</span>
            <h4>Student Admitted Successfully</h4>
            <p>You can use Update Student Data feature to add missing information or correct wrongly entered information.</p>
            <div class="finish-buttons">
              <button type="button" class="admit-another-btn">Admit Another Student</button>
              <button type="button" class="finish-next-btn">Go to Students <span class="material-symbols-outlined">arrow_forward</span></button>
            </div>
          </div>
          <div id="admissionReview"></div>
        </div>

        <div class="admission-form-buttons">
          <button type="button" id="admissionBack" class="admission-back-btn" disabled>Back</button>
          <button type="button" id="admissionNext" class="admission-next-btn">Save & Continue <span class="material-symbols-outlined">arrow_forward</span></button>
        </div>
        <footer class="copy-right"><p>&copy; ${new Date().getFullYear()} Smart Scholar. All rights reserved.</p></footer>
      </form>
    </div>
  </section>
  </div>

  <!-- BULK UPLOAD -->
  <div data-adm-panel="bulk" hidden>
    <div class="page-stack">
      <section class="content-card">
        <div class="card-head"><h2>Bulk Upload Students</h2>
          <div class="card-tools">${btn("Download Template", "download", "btn-primary", 'id="bulkTemplate"')}${btn("Valid Values Guide", "list_alt", "btn-light", 'id="bulkGuide"')}</div></div>
        <ol class="bulk-steps">
          <li><strong>Download the template</strong> and open it in Excel or Google Sheets. Keep the header row exactly as it is. Lines that start with # are examples and are ignored.</li>
          <li><strong>Fill in one student per row.</strong> Columns marked * are required. For S.1–S.4, leave <em>Subjects</em> blank to give the student all the class subjects. For S.5–S.6, enter 3 principal subjects (or a code like PCM) and a subsidiary (Sub-Math or Sub-ICT).</li>
          <li><strong>Fees Payable is the amount the student is to pay each term.</strong> Leave it blank to use the School Fees structure for the class and study status. Type 0 only if the student pays nothing. Record money received under School Fees.</li>
          <li><strong>Save as CSV</strong> (File → Save As → CSV UTF-8), then upload it below. Every row is checked before anything is saved.</li>
        </ol>
        <label class="bulk-drop" id="bulkDrop" for="bulkFile">
          ${icon("cloud_upload")}
          <strong>Click to choose a CSV file or drag it here</strong>
          <small id="bulkFileName">.csv only · up to ${BULK_MAX_ROWS.toLocaleString()} students · max 2 MB</small>
          <input type="file" id="bulkFile" accept=".csv,text/csv" hidden>
        </label>
      </section>
      <div id="bulkResult"></div>
    </div>
  </div>

  <!-- CLASS STREAMS -->
  <div data-adm-panel="streams" hidden>
    <section class="content-card">
      <div class="card-head"><h2>Class Streams (optional)</h2><span class="muted small">Leave a class blank if it has no streams</span></div>
      <p class="muted small pad-b">If a class is split into streams (for example S.1 East and S.1 West), list the stream names separated by commas. The Stream box then appears on the admission form and in the CSV import for that class.</p>
      <div class="table-wrap"><table class="data-table edit-table"><thead><tr><th>Class</th><th>Streams</th><th>Students per stream</th></tr></thead><tbody id="streamBody"></tbody></table></div>
      <div class="form-actions">${btn("Save Streams", "save", "btn-primary", 'id="streamSave"')}</div>
    </section>
  </div>
</div>`;
  }

  pages.admission = (params = {}) => {
    content.innerHTML = admissionMarkup();
    const tabs = [...content.querySelectorAll("[data-adm-tab]")];
    const panels = [...content.querySelectorAll("[data-adm-panel]")];
    const form = initAdmissionForm();
    initBulkUpload();
    const streams = initStreamsPanel(() => form.refresh?.());
    function showTab(name) {
      tabs.forEach(t => { const on = t.dataset.admTab === name; t.classList.toggle("active", on); t.setAttribute("aria-selected", String(on)); });
      panels.forEach(p => { p.hidden = p.dataset.admPanel !== name; });
      if (name === "streams") streams.draw();
      if (name === "single") form.refresh?.();
    }
    tabs.forEach(t => t.addEventListener("click", () => showTab(t.dataset.admTab)));
    showTab(params.tab || "single");
  };

  /* ---------- Single admission form ---------- */
  function initAdmissionForm() {
    const form = document.getElementById("admissionForm");
    if (!form) return {};
    const steps = [...form.querySelectorAll(".admission-form-step")];
    const indicators = [...content.querySelectorAll(".admission-step")];
    const back = document.getElementById("admissionBack");
    const next = document.getElementById("admissionNext");
    const review = document.getElementById("admissionReview");
    const subjectsBox = document.getElementById("admSubjects");
    const feeHint = document.getElementById("admFeeHint");
    const streamWrap = document.getElementById("admStreamWrap");
    const el = form.elements;
    const total = steps.length;
    let current = 1;
    let savedId = null;      // the student record created by this form
    let feeTouched = false;  // true once the user types their own amount
    let subjectsFor = "";    // class the subject list was last built for
    feeHint.insertAdjacentHTML("afterend", '<div class="fee-hint full-width" id="admIdHint"></div>');
    function refreshIdHint() {
      const box = document.getElementById("admIdHint"), cls = el.class.value;
      if (!cls) { box.className = "fee-hint full-width"; box.innerHTML = `${icon("badge")}<span>Choose a class to see the Learner's ID this student will get.</span>`; return; }
      const next = peekLearnerId(cls), r = classIdRange(cls);
      box.className = `fee-hint full-width${next ? "" : " warn"}`;
      box.innerHTML = next ? `${icon("badge")}<span>Learner's ID: <strong>${esc(next)}</strong> · ${esc(cls)} uses numbers ${String(r[0]).padStart(4, "0")}–${String(r[1]).padStart(4, "0")} (${idsLeft(cls)} left)</span>`
        : `${icon("warning")}<span>All 200 Learner's ID numbers for ${esc(cls)} are used.</span>`;
    }
    el.class.addEventListener("change", refreshIdHint);
    refreshIdHint();

    function refreshStreams() {
      const list = classStreams(el.class.value);
      const keep = el.stream.value;
      el.stream.innerHTML = opts(list, list.includes(keep) ? keep : "", "Stream (optional)");
      streamWrap.hidden = !list.length;
    }

    function refreshFee() {
      const cls = el.class.value, st = el["study-status"].value;
      if (!cls || !st) {
        feeHint.className = "fee-hint full-width";
        feeHint.innerHTML = `${icon("info")}<span>Choose the class and study status. Fees payable will be filled in from the School Fees structure.</span>`;
        return;
      }
      const amount = structureFee(cls, st);
      const label = st === "boarder" ? "boarding" : "day scholar";
      if (!feeTouched) el["fees-payable"].value = amount;
      feeHint.className = `fee-hint full-width${amount ? "" : " warn"}`;
      feeHint.innerHTML = amount
        ? `${icon("payments")}<span>${esc(cls)} ${label} fee: <strong>${money(amount)}</strong>. ${feeTouched && Number(el["fees-payable"].value) !== amount
            ? `<button type="button" class="link-btn" data-fee-reset>Use the class fee</button>` : "Filled in as the amount this student is to pay each term. Change it only if the student has a different fee, for example a bursary."}</span>`
        : `${icon("warning")}<span>No ${label} fee is set for ${esc(cls)} yet. <a href="#school-fees" data-page="school-fees">Set it in School Fees</a>, or type the amount this student is to pay.</span>`;
    }

    const noSubjects = cls => `<div class="fee-hint warn">${icon("warning")}<span>No subjects are set for ${esc(cls)} yet. <a href="#subject-selection" data-page="subject-selection">Set them in Subject Selection</a> first.</span></div>`;

    function renderSubjects() {
      const cls = el.class.value;
      if (cls === subjectsFor && subjectsBox.innerHTML) return;
      subjectsFor = cls;
      if (!cls) { subjectsBox.innerHTML = `<p class="muted">Choose a class in Step 1 first.</p>`; return; }
      if (isALevel(cls)) return renderALevel(cls);
      const list = classSubjects(cls);
      if (!list.length) { subjectsBox.innerHTML = noSubjects(cls); return; }
      subjectsBox.innerHTML = `<div class="subject-note">${icon("auto_awesome")}<span>All <strong>${list.length}</strong> subjects set for <strong>${esc(cls)}</strong> are selected. Untick any elective this student will not take.</span></div>
        <div class="subject-selection">${list.map(s => `<label class="subject-option selected"><input type="checkbox" name="subjects" value="${esc(s)}" checked><span>${esc(s.toUpperCase())}</span></label>`).join("")}</div>`;
    }

    function renderALevel(cls) {
      const principals = aLevelPrincipals(cls);
      if (!principals.length) { subjectsBox.innerHTML = noSubjects(cls); return; }
      const presets = A_LEVEL_COMBINATIONS.filter(c => c.subjects.every(s => principals.includes(s)));
      subjectsBox.innerHTML = `<div class="alevel-box">
        <div class="alevel-head">
          <div><h4>A'Level Subject Combination</h4><p class="muted small">Pick exactly 3 principal subjects and 1 subsidiary subject. General Paper is compulsory.</p></div>
          <div class="combo-badge"><small>Combination</small><strong id="comboCode">—</strong></div>
        </div>
        ${presets.length ? `<div class="combo-presets"><span class="muted small">Common combinations:</span>${presets.map(c => `<button type="button" class="combo-chip" data-combo="${esc(c.code)}" title="${esc(c.subjects.join(", "))}">${esc(c.code)}</button>`).join("")}</div>` : ""}
        <h5 class="alevel-label">Principal subjects <span class="badge badge-grey" id="principalCount">0 / 3</span></h5>
        <div class="subject-selection">${principals.map(s => `<label class="subject-option principal-option"><input type="checkbox" name="principals" value="${esc(s)}"><span>${esc(s.toUpperCase())}</span><b class="principal-letter">${esc(subjectLetter(s))}</b></label>`).join("")}</div>
        <h5 class="alevel-label">Subsidiary subjects</h5>
        <div class="subject-selection">
          <label class="subject-option locked selected"><input type="checkbox" checked disabled><span>GENERAL PAPER</span><small>Compulsory</small></label>
          <label class="subject-option"><input type="radio" name="subsidiary" value="Subsidiary Mathematics"><span>SUBSIDIARY MATHEMATICS</span></label>
          <label class="subject-option"><input type="radio" name="subsidiary" value="Subsidiary ICT"><span>SUBSIDIARY ICT</span></label>
        </div>
        <p class="muted small pad-t" id="subsidiaryNote"></p>
      </div>`;
      updateCombo();
    }

    function chosenPrincipals() {
      return [...subjectsBox.querySelectorAll('input[name="principals"]:checked')].map(b => b.value);
    }

    function updateCombo() {
      if (!subjectsBox.querySelector(".alevel-box")) return;
      const chosen = chosenPrincipals();
      subjectsBox.querySelectorAll('input[name="principals"]').forEach(b => {
        b.disabled = !b.checked && chosen.length >= 3;
        b.closest("label").classList.toggle("selected", b.checked);
        b.closest("label").classList.toggle("disabled", b.disabled);
      });
      const count = document.getElementById("principalCount");
      count.textContent = `${chosen.length} / 3`;
      count.className = `badge ${chosen.length === 3 ? "badge-green" : "badge-grey"}`;
      const code = chosen.length === 3 ? combinationCode(chosen) : "—";
      document.getElementById("comboCode").textContent = code;
      subjectsBox.querySelectorAll(".combo-chip").forEach(c => c.classList.toggle("active", c.dataset.combo === code));
      const subMath = subjectsBox.querySelector('input[value="Subsidiary Mathematics"]');
      const subIct = subjectsBox.querySelector('input[value="Subsidiary ICT"]');
      const mathPrincipal = chosen.includes("Mathematics");
      subMath.disabled = mathPrincipal;
      if (mathPrincipal && !subIct.checked) subIct.checked = true;
      subMath.closest("label").classList.toggle("disabled", mathPrincipal);
      [subMath, subIct].forEach(r => r.closest("label").classList.toggle("selected", r.checked));
      document.getElementById("subsidiaryNote").textContent = mathPrincipal
        ? "Students taking Mathematics as a principal subject do Subsidiary ICT." : "";
    }

    subjectsBox.addEventListener("change", event => {
      const box = event.target;
      if (box.name === "subjects") box.closest("label").classList.toggle("selected", box.checked);
      else updateCombo();
    });
    subjectsBox.addEventListener("click", event => {
      const chip = event.target.closest("[data-combo]");
      if (!chip) return;
      const preset = A_LEVEL_COMBINATIONS.find(c => c.code === chip.dataset.combo);
      subjectsBox.querySelectorAll('input[name="principals"]').forEach(b => { b.checked = preset.subjects.includes(b.value); });
      updateCombo();
    });

    // Subjects chosen on step 3, in the shape saved on the student record.
    function selectedSubjects() {
      const cls = el.class.value;
      if (!isALevel(cls)) return { subjects: [...form.querySelectorAll('input[name="subjects"]:checked')].map(i => i.value), combination: "" };
      const principals = chosenPrincipals();
      const sub = form.querySelector('input[name="subsidiary"]:checked')?.value || "";
      return { subjects: [...principals, "General Paper", ...(sub ? [sub] : [])], combination: principals.length === 3 ? combinationCode(principals) : "", principals, sub };
    }

    function showStep(number) {
      current = number;
      if (current === 3) renderSubjects();
      steps.forEach(panel => panel.classList.toggle("active", Number(panel.dataset.step) === current));
      indicators.forEach(item => {
        const n = Number(item.dataset.step);
        item.classList.toggle("active", n === current);
        item.classList.toggle("completed", n < current);
        const span = item.querySelector("span");
        if (span) span.textContent = n < current ? "✓" : String(n);
      });
      back.disabled = current === 1 || current === total;
      back.hidden = current === total;
      next.hidden = current === total;
      if (current === total) makeReview();
      content.querySelector(".admission-card")?.scrollIntoView({ block: "start", behavior: "smooth" });
    }

    const fail = (input, message) => {
      if (input) { input.setCustomValidity(message); input.reportValidity(); input.focus(); input.addEventListener("input", () => input.setCustomValidity(""), { once: true }); }
      else toast(message);
      return false;
    };

    async function validateStep() {
      const panel = steps[current - 1];
      for (const f of panel.querySelectorAll("input,select,textarea")) {
        if (f.type !== "radio" && f.type !== "checkbox" && !f.checkValidity()) { f.reportValidity(); f.focus(); return false; }
      }
      if (current === 1) {
        const name = el["full name"].value.trim().replace(/\s+/g, " ");
        el["full name"].value = name;
        if (!/^[A-Za-z][A-Za-z' .\-]{2,79}$/.test(name)) return fail(el["full name"], "Use letters only for the name (apostrophes and hyphens are allowed).");
        const lin = el.lin.value.trim();
        if (lin && allStudents().some(s => s.id !== savedId && keyOf(s.lin) === keyOf(lin)))
          return fail(el.lin, "Another student already has this LIN.");
        const fee = Number(el["fees-payable"].value);
        const expected = structureFee(el.class.value, el["study-status"].value);
        if (expected && fee > expected && !await askConfirm(`Fees payable (${money(fee)}) is more than the ${el.class.value} fee (${money(expected)}). Continue anyway?`)) return false;
      }
      if (current === 2) {
        const phone = normalizePhone(el.guardianPhone.value);
        if (!phone) return fail(el.guardianPhone, "Enter a valid Ugandan phone number, e.g. 0772123456 or +256772123456.");
        el.guardianPhone.value = phone;
        const email = el.guardianEmail.value.trim();
        if (email && !validEmail(email)) return fail(el.guardianEmail, "Enter a valid email address or leave it blank.");
      }
      if (current === 3) {
        const cls = el.class.value;
        const sel = selectedSubjects();
        if (isALevel(cls)) {
          if (!subjectsBox.querySelector(".alevel-box")) return fail(null, `Set the subjects for ${cls} in Subject Selection first.`);
          if (sel.principals.length !== 3) return fail(null, `Pick exactly 3 principal subjects (${sel.principals.length} picked).`);
          if (!sel.sub) return fail(null, "Pick a subsidiary subject: Subsidiary Mathematics or Subsidiary ICT.");
        } else if (!sel.subjects.length) return fail(null, "Select at least one subject.");
      }
      return true;
    }

    async function saveAdmission() {
      const get = key => String(el[key]?.value || "").trim();
      const { subjects, combination } = selectedSubjects();
      const record = {
        name: get("full name"), lin: get("lin"), house: get("house"), gender: get("gender"),
        class: get("class"), stream: classStreams(get("class")).includes(get("stream")) ? get("stream") : "",
        status: get("study-status"), previousSchool: get("previousSchool"),
        guardianName: get("guardianName"), relationship: get("relationship"), guardianPhone: get("guardianPhone"),
        guardianEmail: get("guardianEmail"), occupation: get("occupation"), address: get("address"),
        subjects, combination,
        feePayable: ownFee(el["fees-payable"].value, get("class"), get("study-status"))
      };
      let students = allStudents();
      if (!savedId) {
        const dup = students.find(s => s.state !== "alumni" && keyOf(s.name) === keyOf(record.name) && s.class === record.class && normalizePhone(s.guardianPhone) === record.guardianPhone);
        if (dup && !await askConfirm(`${dup.name} (${dup.admNo}) is already in ${dup.class} with the same guardian phone. Admit again anyway?`)) return false;
      }
      if (savedId && students.some(s => s.id === savedId)) {
        students = students.map(s => (s.id === savedId ? { ...s, ...record } : s));
      } else {
        savedId = uid();
        const newId = nextLearnerId(record.class);
        if (!newId) { savedId = null; toast(`All 200 Learner's ID numbers for ${record.class} are already used.`, "error"); return false; }
        students.push({ id: savedId, admNo: newId, state: "active", admittedOn: todayISO(), ...record });
      }
      if (!save("students", students)) return false;
      if (typeof SSDB.flushStudents === "function") {
        const result = await SSDB.flushStudents();
        if (!result?.ok) {
          toast(`The learner was kept in this browser, but Supabase did not confirm the save: ${result?.error || "Database save failed."}`, "error");
          return false;
        }
      }

      toast(`${record.name} admitted and saved to Supabase.`);
      return true;
    }

    function makeReview() {
      const s = savedId ? findStudent(savedId) : null;
      if (!s) { review.innerHTML = ""; return; }
      const rows = [
        ["Learner's ID", s.admNo], ["Full name", s.name], ["LIN", s.lin || "—"], ["Gender", s.gender],
        ["Class", classLabel(s)], ["Study status", statusLabel(s.status)], ["House", s.house || "—"],
        ["Fees payable", money(expectedFee(s))],
        ["Guardian", `${s.guardianName} (${s.relationship})`], ["Guardian phone", s.guardianPhone],
        ...(s.combination ? [["Combination", s.combination]] : []),
        ["Subjects", s.subjects.join(", ")]
      ];
      review.innerHTML = `<div class="admission-review-card"><h4>Admission Summary</h4>${rows.map(([l, v]) => `<p><strong>${esc(l)}:</strong> ${esc(v)}</p>`).join("")}</div>`;
    }

    el.class.addEventListener("change", () => { refreshStreams(); refreshFee(); });
    el["study-status"].addEventListener("change", refreshFee);
    el["fees-payable"].addEventListener("input", () => { feeTouched = true; refreshFee(); });
    feeHint.addEventListener("click", event => {
      if (!event.target.closest("[data-fee-reset]")) return;
      feeTouched = false;
      refreshFee();
    });
    next.addEventListener("click", async () => {
      if (!(await validateStep()) || current >= total) return;
      if (current === total - 1 && !(await saveAdmission())) return;
      showStep(current + 1);
    });
    back.addEventListener("click", () => { if (current > 1) showStep(current - 1); });
    form.addEventListener("submit", event => event.preventDefault());
    content.querySelector(".admit-another-btn").addEventListener("click", () => {
      form.reset();
      savedId = null; feeTouched = false; subjectsFor = ""; subjectsBox.innerHTML = ""; review.innerHTML = "";
      refreshStreams(); refreshFee(); showStep(1);
    });
    content.querySelector(".finish-next-btn").addEventListener("click", () => navigate("students"));

    refreshStreams();
    refreshFee();
    showStep(1);
    return { refresh: () => { refreshStreams(); if (current < 3) subjectsFor = ""; } };
  }

  /* ---------- Class streams ---------- */
  function initStreamsPanel(onChange) {
    const body = document.getElementById("streamBody");
    function draw() {
      const map = streamsMap();
      const students = activeStudents();
      body.innerHTML = CLASSES.map(c => {
        const list = map[c] || [];
        const counts = list.map(st => `${esc(st)}: ${students.filter(s => s.class === c && s.stream === st).length}`).join(" · ");
        return `<tr><td><strong>${c}</strong></td>
          <td><input type="text" class="cell-input stream-input" data-class="${c}" value="${esc(list.join(", "))}" placeholder="e.g. East, West" aria-label="${c} streams"></td>
          <td class="muted small">${counts || "No streams"}</td></tr>`;
      }).join("");
    }
    document.getElementById("streamSave").addEventListener("click", async () => {
      const map = {};
      for (const input of body.querySelectorAll(".stream-input")) {
        input.classList.remove("invalid");
        const names = input.value.split(",").map(v => v.trim().replace(/\s+/g, " ")).filter(Boolean);
        const bad = names.find(n => !/^[A-Za-z0-9][A-Za-z0-9 '\-]{0,19}$/.test(n));
        if (bad) { input.classList.add("invalid"); input.focus(); return toast(`"${bad}" is not a valid stream name. Use letters and numbers, up to 20 characters.`); }
        const lower = names.map(n => n.toLowerCase());
        if (new Set(lower).size !== lower.length) { input.classList.add("invalid"); input.focus(); return toast(`${input.dataset.class} has the same stream listed twice.`); }
        if (names.length) map[input.dataset.class] = names;
      }
      const students = allStudents();
      const orphans = students.filter(s => s.state !== "alumni" && s.stream && !(map[s.class] || []).includes(s.stream));
      if (orphans.length && !await askConfirm(`${orphans.length} student(s) are in streams you removed. They will be left without a stream. Continue?`)) return;
      if (orphans.length) save("students", students.map(s => (orphans.includes(s) ? { ...s, stream: "" } : s)));
      if (save("streams", map)) { draw(); onChange?.(); toast("Class streams saved."); }
    });
    return { draw };
  }

  /* ---------- CSV bulk upload ---------- */
  const BULK_MAX_ROWS = 2000;
  const BULK_COLUMNS = [
    { key: "name", label: "Full Name", required: true, aliases: ["studentname", "name", "names"] },
    { key: "gender", label: "Gender", required: true, aliases: ["sex"] },
    { key: "class", label: "Class", required: true, aliases: ["classtojoin", "level"] },
    { key: "stream", label: "Stream", aliases: [] },
    { key: "status", label: "Study Status", required: true, aliases: ["status", "boardingstatus", "residence", "section"] },
    { key: "fees", label: "Fees Payable", aliases: ["fees", "feespaid", "amount"] },
    { key: "lin", label: "LIN", aliases: ["learneridentificationnumber", "learnerid", "learnersid"] },
    { key: "house", label: "House", aliases: [] },
    { key: "previousSchool", label: "Previous School", aliases: ["formerschool", "lastschool"] },
    { key: "guardianName", label: "Guardian Name", required: true, aliases: ["parentname", "guardian", "parent"] },
    { key: "relationship", label: "Relationship", required: true, aliases: ["relationshiptostudent", "relation"] },
    { key: "guardianPhone", label: "Guardian Phone", required: true, aliases: ["phone", "phonenumber", "parentphone", "contact", "telephone"] },
    { key: "guardianEmail", label: "Guardian Email", aliases: ["email", "parentemail"] },
    { key: "occupation", label: "Occupation", aliases: ["guardianoccupation"] },
    { key: "address", label: "Home Address", aliases: ["address", "residenceaddress"] },
    { key: "subjects", label: "Subjects", aliases: ["olevelsubjects"] },
    { key: "principals", label: "Principal Subjects", aliases: ["principals", "combination", "alevelsubjects"] },
    { key: "subsidiary", label: "Subsidiary", aliases: ["subsidiarysubject", "sub"] }
  ];

  function parseCSV(text) {
    text = String(text).replace(/^﻿/, "");
    const first = text.split(/\r?\n/, 1)[0];
    const count = ch => first.split(ch).length - 1;
    const delim = count("\t") > count(",") && count("\t") > count(";") ? "\t" : count(";") > count(",") ? ";" : ",";
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
        else cell += ch;
      } else if (ch === '"' && cell.trim() === "") { cell = ""; quoted = true; }
      else if (ch === delim) { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return { rows, unclosed: quoted };
  }

  function bulkTemplate() {
    const header = BULK_COLUMNS.map(c => c.label + (c.required ? " *" : ""));
    const blank = () => BULK_COLUMNS.map(() => "");
    const example = values => { const r = blank(); Object.entries(values).forEach(([k, v]) => { r[BULK_COLUMNS.findIndex(c => c.key === k)] = v; }); return r; };
    const oStream = classStreams("S.1")[0] || "";
    const aStream = classStreams("S.5")[0] || "";
    const rows = [
      example({ name: "# EXAMPLE: Nakato Sarah", gender: "Female", class: "S.1", stream: oStream, status: "Boarder", fees: "", lin: "", house: houses()[0] || "", previousSchool: "Kampala Parents School", guardianName: "Mukasa John", relationship: "Father", guardianPhone: "0772123456", guardianEmail: "", occupation: "Teacher", address: "Ntinda, Kampala", subjects: "" }),
      example({ name: "# EXAMPLE: Okello Brian", gender: "Male", class: "S.5", stream: aStream, status: "Day", fees: "350000", guardianName: "Akello Grace", relationship: "Mother", guardianPhone: "+256701234567", address: "Gulu City", principals: "Physics; Chemistry; Mathematics", subsidiary: "Sub-ICT" }),
      example({ name: "# Lines starting with # are ignored. Delete them or type your students below." })
    ];
    exportCSV("smart-scholar-admission-template.csv", header, rows);
    toast("Template downloaded. Open it in Excel, fill it in and save as CSV.");
  }

  function bulkGuide() {
    const rows = [];
    CLASSES.forEach(c => {
      const f = fees()[c] || {};
      rows.push([c, isALevel(c) ? "A'Level" : "O'Level", classStreams(c).join(", ") || "(no streams)", f.day || 0, f.boarder || 0,
        isALevel(c) ? aLevelPrincipals(c).join("; ") : classSubjects(c).join("; "), isALevel(c) ? "Sub-Math or Sub-ICT (General Paper is added automatically)" : ""]);
    });
    rows.push([], ["Combination codes accepted in Principal Subjects"]);
    A_LEVEL_COMBINATIONS.forEach(c => rows.push([c.code, c.subjects.join("; ")]));
    rows.push([], ["Gender", "Male, Female (or M, F)"], ["Study Status", "Boarder, Day (or B, D)"], ["Relationship", RELATIONSHIPS.join(", ")],
      ["Guardian Phone", "0772123456, 772123456, 256772123456 or +256772123456"], ["House", houses().join(", ") || "(no houses set in General Settings)"]);
    exportCSV("smart-scholar-valid-values.csv", ["Class", "Level", "Streams", "Day fee", "Boarding fee", "Subjects / Principal subjects", "Subsidiary"], rows);
  }

  // Checks every row and returns { rows, fileErrors }.
  function validateBulk(text) {
    const { rows: raw, unclosed } = parseCSV(text);
    const fileErrors = [];
    if (unclosed) fileErrors.push("The file has an unclosed quote (\"). Re-save it from Excel as CSV UTF-8.");
    const headerIndex = raw.findIndex(r => r.some(c => c.trim()) && !String(r[0]).trim().startsWith("#"));
    if (headerIndex < 0) return { rows: [], fileErrors: ["The file is empty."] };
    const header = raw[headerIndex].map(h => keyOf(h));
    const colIndex = {};
    BULK_COLUMNS.forEach(c => {
      const names = [keyOf(c.label), keyOf(c.key), ...c.aliases];
      const i = header.findIndex(h => names.includes(h));
      if (i >= 0) colIndex[c.key] = i;
    });
    const missing = BULK_COLUMNS.filter(c => c.required && colIndex[c.key] === undefined).map(c => c.label);
    if (missing.length) fileErrors.push(`Missing required column(s): ${missing.join(", ")}. Download the template and keep its header row.`);
    const unknown = raw[headerIndex].filter((h, i) => h.trim() && !Object.values(colIndex).includes(i));
    const notes = unknown.length ? [`Ignored column(s) not in the template: ${unknown.join(", ")}.`] : [];
    if (missing.length) return { rows: [], fileErrors, notes };

    const dataRows = raw.map((cells, i) => ({ cells, line: i + 1 })).slice(headerIndex + 1)
      .filter(r => r.cells.some(c => c.trim()) && !String(r.cells[0]).trim().startsWith("#"));
    if (!dataRows.length) fileErrors.push("No student rows found under the header. (Lines starting with # are ignored.)");
    if (dataRows.length > BULK_MAX_ROWS) fileErrors.push(`The file has ${dataRows.length} students. Upload at most ${BULK_MAX_ROWS} at a time.`);
    if (fileErrors.length) return { rows: [], fileErrors, notes };

    const existing = allStudents();
    const houseList = houses();
    const seenLin = new Map(), seenKey = new Map();
    const rows = dataRows.map(({ cells, line }) => {
      const v = key => String(colIndex[key] !== undefined ? cells[colIndex[key]] ?? "" : "").trim().replace(/\s+/g, " ");
      const errors = [], warnings = [];
      const rec = { raw: Object.fromEntries(BULK_COLUMNS.map(c => [c.key, v(c.key)])) };

      rec.name = v("name");
      if (!rec.name) errors.push("Full Name is required.");
      else if (!/^[A-Za-z][A-Za-z' .\-]{2,79}$/.test(rec.name)) errors.push("Full Name must be 3–80 letters (apostrophes and hyphens allowed).");
      else if (!rec.name.includes(" ")) warnings.push("Only one name given.");

      rec.gender = normGender(v("gender"));
      if (!rec.gender) errors.push(v("gender") ? `Gender "${v("gender")}" is not valid. Use Male or Female.` : "Gender is required.");

      rec.class = normClass(v("class"));
      if (!rec.class) errors.push(v("class") ? `Class "${v("class")}" is not valid. Use S.1 to S.6.` : "Class is required.");

      rec.status = normStatus(v("status"));
      if (!rec.status) errors.push(v("status") ? `Study Status "${v("status")}" is not valid. Use Boarder or Day.` : "Study Status is required.");

      // Stream (optional, must exist when given)
      rec.stream = "";
      if (rec.class && v("stream")) {
        const list = classStreams(rec.class);
        const hit = list.find(s => keyOf(s) === keyOf(v("stream")));
        if (hit) rec.stream = hit;
        else errors.push(list.length ? `Stream "${v("stream")}" does not exist in ${rec.class}. Use: ${list.join(", ")}.`
          : `${rec.class} has no streams. Add them under Class Streams or clear this cell.`);
      }

      // Fees payable: blank = fee structure amount
      const expected = rec.class && rec.status ? structureFee(rec.class, rec.status) : 0;
      const feeText = v("fees").replace(/ugx|shs?|[,\s]/gi, "");
      if (!feeText) { rec.fees = expected; rec.feeFromStructure = true; if (rec.class && rec.status && !expected) warnings.push(`No fee is set for ${rec.class} ${rec.status === "boarder" ? "boarders" : "day scholars"}; fees payable is 0 until you set it.`); }
      else if (!/^\d+(\.\d+)?$/.test(feeText)) errors.push(`Fees Payable "${v("fees")}" is not a number.`);
      else {
        rec.fees = Number(feeText);
        if (expected && rec.fees > expected) warnings.push(`Fees Payable is more than the class fee (${money(expected)}).`);
        if (expected && rec.fees === 0) warnings.push("Fees Payable is 0, so this student will owe nothing. Leave it blank to charge the class fee.");
      }

      rec.lin = v("lin");
      if (rec.lin) {
        const k = keyOf(rec.lin);
        if (existing.some(s => keyOf(s.lin) === k)) errors.push(`LIN ${rec.lin} already belongs to an admitted student.`);
        else if (seenLin.has(k)) errors.push(`LIN ${rec.lin} is repeated (also on row ${seenLin.get(k)}).`);
        else seenLin.set(k, line);
      }

      rec.house = "";
      if (v("house")) {
        const hit = houseList.find(h => keyOf(h) === keyOf(v("house")));
        if (hit) rec.house = hit;
        else if (houseList.length) errors.push(`House "${v("house")}" does not exist. Use: ${houseList.join(", ")}.`);
        else { rec.house = v("house"); warnings.push("No houses are set in General Settings; house saved as typed."); }
      }

      rec.previousSchool = v("previousSchool").slice(0, 100);
      rec.guardianName = v("guardianName");
      if (!rec.guardianName) errors.push("Guardian Name is required.");
      else if (!/^[A-Za-z][A-Za-z' .\-]{2,79}$/.test(rec.guardianName)) errors.push("Guardian Name must be 3–80 letters.");

      const rel = v("relationship");
      rec.relationship = RELATIONSHIPS.find(r => keyOf(r) === keyOf(rel)) || "";
      if (!rel) errors.push("Relationship is required.");
      else if (!rec.relationship) { rec.relationship = "Other"; warnings.push(`Relationship "${rel}" saved as Other.`); }

      rec.guardianPhone = normalizePhone(v("guardianPhone"));
      if (!rec.guardianPhone) errors.push(v("guardianPhone") ? `Phone "${v("guardianPhone")}" is not a valid Ugandan number.` : "Guardian Phone is required.");

      rec.guardianEmail = v("guardianEmail");
      if (rec.guardianEmail && !validEmail(rec.guardianEmail)) errors.push(`Email "${rec.guardianEmail}" is not valid.`);
      rec.occupation = v("occupation").slice(0, 60);
      rec.address = v("address").slice(0, 200);

      // Subjects
      rec.subjects = []; rec.combination = "";
      const split = text => text.split(/[;|,\/]/).map(s => s.trim()).filter(Boolean);
      if (rec.class && !isALevel(rec.class)) {
        const list = classSubjects(rec.class);
        if (v("principals") || v("subsidiary")) warnings.push("Principal/Subsidiary columns are only for S.5–S.6 and were ignored.");
        if (!list.length) errors.push(`No subjects are set for ${rec.class}. Set them in Subject Selection first.`);
        else if (!v("subjects")) rec.subjects = [...list];
        else {
          const bad = [];
          split(v("subjects")).forEach(s => { const hit = matchSubject(s, list); if (hit) { if (!rec.subjects.includes(hit)) rec.subjects.push(hit); } else bad.push(s); });
          if (bad.length) errors.push(`Not taught in ${rec.class}: ${bad.join(", ")}.`);
        }
      } else if (rec.class) {
        const list = aLevelPrincipals(rec.class);
        if (v("subjects")) warnings.push("The Subjects column is for S.1–S.4; Principal Subjects was used instead.");
        const tokens = split(v("principals"));
        const preset = tokens.length === 1 ? A_LEVEL_COMBINATIONS.find(c => keyOf(c.code) === keyOf(tokens[0])) : null;
        const principals = [], bad = [];
        (preset ? preset.subjects : tokens).forEach(s => { const hit = matchSubject(s, list); if (hit) { if (!principals.includes(hit)) principals.push(hit); } else bad.push(s); });
        if (!tokens.length) errors.push("Principal Subjects is required for S.5–S.6 (3 subjects or a code like PCM).");
        else if (bad.length) errors.push(`Not offered in ${rec.class}: ${bad.join(", ")}.`);
        else if (principals.length !== 3) errors.push(`Exactly 3 principal subjects are needed (${principals.length} given).`);
        let sub = normSubsidiary(v("subsidiary"));
        const mathP = principals.includes("Mathematics");
        if (sub === null) errors.push(`Subsidiary "${v("subsidiary")}" is not valid. Use Sub-Math or Sub-ICT.`);
        else if (!sub && mathP) { sub = "Subsidiary ICT"; warnings.push("Subsidiary set to Sub-ICT (Mathematics is a principal subject)."); }
        else if (!sub) errors.push("Subsidiary is required for S.5–S.6 (Sub-Math or Sub-ICT).");
        else if (sub === "Subsidiary Mathematics" && mathP) errors.push("Students taking Mathematics as a principal subject do Sub-ICT, not Sub-Math.");
        if (principals.length === 3 && sub) {
          rec.subjects = [...principals, "General Paper", sub];
          rec.combination = combinationCode(principals);
        }
      }

      // Duplicates
      if (rec.name && rec.class) {
        const dupKey = `${keyOf(rec.name)}|${rec.class}|${rec.guardianPhone || ""}`;
        const already = existing.find(s => s.state !== "alumni" && keyOf(s.name) === keyOf(rec.name) && s.class === rec.class);
        if (already && normalizePhone(already.guardianPhone) === rec.guardianPhone) errors.push(`Already admitted as ${already.admNo}.`);
        else if (already) warnings.push(`A student with this name is already in ${rec.class} (${already.admNo}).`);
        if (seenKey.has(dupKey)) errors.push(`Same student as row ${seenKey.get(dupKey)}.`);
        else seenKey.set(dupKey, line);
      }

      return { line, rec, errors, warnings };
    });
    return { rows, fileErrors, notes };
  }

  function initBulkUpload() {
    const input = document.getElementById("bulkFile");
    const drop = document.getElementById("bulkDrop");
    const result = document.getElementById("bulkResult");
    const fileName = document.getElementById("bulkFileName");
    let checked = null; // last validation
    let filter = "all";

    document.getElementById("bulkTemplate").addEventListener("click", bulkTemplate);
    document.getElementById("bulkGuide").addEventListener("click", bulkGuide);

    function readFile(file) {
      if (!file) return;
      if (!/\.csv$/i.test(file.name)) return toast("Please choose a .csv file. In Excel use File → Save As → CSV UTF-8.");
      if (file.size > 2 * 1024 * 1024) return toast("The file is larger than 2 MB. Split it into smaller files.");
      fileName.textContent = `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
      const reader = new FileReader();
      reader.onload = () => {
        let text = String(reader.result);
        if (text.includes("�")) toast("Some characters could not be read. Save the file as CSV UTF-8 for best results.");
        checked = validateBulk(text);
        filter = "all";
        draw();
      };
      reader.onerror = () => toast("The file could not be read.");
      reader.readAsText(file, "utf-8");
    }

    input.addEventListener("change", () => { readFile(input.files[0]); input.value = ""; });
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("dragging"); }));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("dragging"); }));
    drop.addEventListener("drop", e => readFile(e.dataTransfer.files[0]));

    function draw() {
      if (!checked) { result.innerHTML = ""; return; }
      const { rows, fileErrors, notes = [] } = checked;
      if (fileErrors.length) {
        result.innerHTML = `<section class="content-card"><div class="bulk-alert error">${icon("error")}<div><strong>The file could not be checked</strong><ul>${fileErrors.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div></div></section>`;
        return;
      }
      const ok = rows.filter(r => !r.errors.length);
      const bad = rows.length - ok.length;
      const warn = ok.filter(r => r.warnings.length).length;
      const totalFees = ok.reduce((sum, r) => sum + (r.rec.fees || 0), 0);
      const shown = rows.filter(r => filter === "all" || (filter === "errors" ? r.errors.length : filter === "warnings" ? !r.errors.length && r.warnings.length : !r.errors.length));
      result.innerHTML = `<section class="content-card">
        <div class="card-head"><h2>Check Results</h2><div class="card-tools">
          ${bad ? btn("Download Error Report", "download", "btn-light", 'id="bulkErrors"') : ""}
          ${btn(ok.length ? `Import ${ok.length} Student${ok.length === 1 ? "" : "s"}` : "Nothing to import", "how_to_reg", "btn-primary", `id="bulkImport"${ok.length ? "" : " disabled"}`)}
        </div></div>
        <div class="bulk-summary">
          <button type="button" class="bulk-chip${filter === "all" ? " active" : ""}" data-filter="all"><strong>${rows.length}</strong><span>Rows checked</span></button>
          <button type="button" class="bulk-chip ok${filter === "ok" ? " active" : ""}" data-filter="ok"><strong>${ok.length}</strong><span>Ready to import</span></button>
          <button type="button" class="bulk-chip warn${filter === "warnings" ? " active" : ""}" data-filter="warnings"><strong>${warn}</strong><span>Ready, with warnings</span></button>
          <button type="button" class="bulk-chip bad${filter === "errors" ? " active" : ""}" data-filter="errors"><strong>${bad}</strong><span>With errors (skipped)</span></button>
        </div>
        ${notes.map(n => `<p class="muted small pad-b">${icon("info")} ${esc(n)}</p>`).join("")}
        ${bad ? `<div class="bulk-alert warn">${icon("warning")}<div>Rows with errors will <strong>not</strong> be imported. Fix them in your file and upload it again, or import the ready rows now and upload the fixed rows later.</div></div>` : ""}
        <div class="table-wrap bulk-table"><table class="data-table"><thead><tr><th>Row</th><th>Student</th><th>Class</th><th>Status</th><th>Fees payable</th><th>Subjects</th><th>Check</th></tr></thead><tbody>
          ${shown.length ? shown.map(({ line, rec, errors, warnings }) => `<tr class="${errors.length ? "row-error" : warnings.length ? "row-warn" : ""}">
            <td>${line}</td>
            <td><strong>${esc(rec.name || rec.raw.name || "—")}</strong><br><small class="muted">${esc(rec.guardianPhone || rec.raw.guardianPhone || "")}</small></td>
            <td>${esc(rec.class ? classLabel(rec) : rec.raw.class || "—")}</td>
            <td>${esc(rec.status ? statusLabel(rec.status) : rec.raw.status || "—")}</td>
            <td>${rec.fees !== undefined ? `${money(rec.fees)}${rec.feeFromStructure ? `<br><small class="muted">from fee structure</small>` : ""}` : "—"}</td>
            <td>${rec.combination ? `<span class="badge badge-blue">${esc(rec.combination)}</span> ` : ""}<small>${esc(rec.subjects.length ? (rec.combination ? rec.subjects.slice(3).join(", ") : `${rec.subjects.length} subjects`) : "—")}</small></td>
            <td>${errors.length ? `<span class="badge badge-red">Error</span>` : warnings.length ? `<span class="badge badge-amber">Warning</span>` : `<span class="badge badge-green">OK</span>`}
              ${[...errors, ...warnings].length ? `<ul class="bulk-msgs">${errors.map(e => `<li class="text-red">${esc(e)}</li>`).join("")}${warnings.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}</td>
          </tr>`).join("") : emptyRow(7, "No rows in this view.")}
        </tbody></table></div>
        ${ok.length ? `<p class="muted small pad-t">Total fees payable by these students: ${money(totalFees)} per term. No payments are recorded by this import.</p>` : ""}
      </section>`;
    }

    result.addEventListener("click", event => {
      const chip = event.target.closest("[data-filter]");
      if (chip) { filter = chip.dataset.filter; draw(); return; }
      if (event.target.closest("#bulkErrors")) {
        const badRows = checked.rows.filter(r => r.errors.length);
        exportCSV("admission-errors.csv", ["File Row", "Problems", ...BULK_COLUMNS.map(c => c.label + (c.required ? " *" : ""))],
          badRows.map(r => [r.line, r.errors.join(" | "), ...BULK_COLUMNS.map(c => r.rec.raw[c.key])]));
        return;
      }
      if (event.target.closest("#bulkImport")) runImport();
    });

    async function runImport() {
      const ok = checked.rows.filter(r => !r.errors.length);
      if (!ok.length) return;
      const skipped = checked.rows.length - ok.length;
      if (!await askConfirm(`Import ${ok.length} student(s)?${skipped ? ` ${skipped} row(s) with errors will be skipped.` : ""}`)) return;
      const students = allStudents();
      const today = todayISO();
      const need = {}; ok.forEach(({ rec }) => { need[rec.class] = (need[rec.class] || 0) + 1; });
      const full = Object.keys(need).find(c => need[c] > idsLeft(c));
      if (full) return toast(`${full} has only ${idsLeft(full)} Learner's ID number(s) left, but the file has ${need[full]} learners for it.`, "error");
      const added = ok.map(({ rec }) => {
        const id = uid();
        const s = { id, admNo: nextLearnerId(rec.class), state: "active", admittedOn: today, name: rec.name, lin: rec.lin, house: rec.house,
          gender: rec.gender, class: rec.class, stream: rec.stream, status: rec.status, previousSchool: rec.previousSchool,
          guardianName: rec.guardianName, relationship: rec.relationship, guardianPhone: rec.guardianPhone,
          guardianEmail: rec.guardianEmail, occupation: rec.occupation, address: rec.address,
          subjects: rec.subjects, combination: rec.combination, importedOn: today,
          feePayable: rec.feeFromStructure ? null : ownFee(rec.fees, rec.class, rec.status) };
        students.push(s);
        return s;
      });
      if (!save("students", students)) return;
      checked = null;
      fileName.textContent = `.csv only · up to ${BULK_MAX_ROWS.toLocaleString()} students · max 2 MB`;
      result.innerHTML = `<section class="content-card"><div class="bulk-alert success">${icon("check_circle")}<div>
        <strong>${added.length} student(s) admitted</strong> (${esc(added[0].admNo)} to ${esc(added[added.length - 1].admNo)}).${skipped ? ` ${skipped} row(s) with errors were skipped. Fix them and upload them again.` : ""}
        <div class="form-actions left">${btn("View Students", "groups", "btn-primary", 'data-page="students"')}</div></div></div></section>`;
      toast(`${added.length} student(s) imported.`);
    }
  }

  /* ---------- ACTIVE STUDENTS ---------- */
  pages.students = (params = {}) => {
    content.innerHTML = `${heading("Active Students", "View, search and manage all students currently enrolled.",
      btn("Export CSV", "download", "btn-light", 'id="stExport"') + btn("Admit Student", "person_add", "btn-primary", 'data-page="admission"'))}
      ${window.__studentDatabaseLoadError ? `<div class="notice notice-warning">Could not load Supabase student records: ${esc(window.__studentDatabaseLoadError)}</div>` : ""}
      <section class="content-card">
        <div class="toolbar">
          <input type="search" id="stSearch" class="table-search grow" placeholder="Search name, learner's ID or guardian" value="${esc(params.q || "")}" aria-label="Search students">
          <select id="stClass" aria-label="Filter by class">${opts(CLASSES, params.cls || "", "All classes")}</select>
          <select id="stStream" aria-label="Filter by stream" hidden></select>
          <select id="stGender" aria-label="Filter by gender">${opts(["Male", "Female"], "", "All genders")}</select>
          <span class="muted small" id="stCount"></span>
        </div>
        ${tableShell(["Learner's ID", "Name", "Gender", "Class", "Status", "Guardian", "Phone", "Actions"], "stBody")}
      </section>`;

    const search = document.getElementById("stSearch");
    const cls = document.getElementById("stClass");
    const gender = document.getElementById("stGender");
    const stream = document.getElementById("stStream");
    const body = document.getElementById("stBody");
    function fillStreams() {
      const list = classStreams(cls.value);
      stream.innerHTML = opts(list, "", "All streams");
      stream.hidden = !list.length;
    }
    let current = [];

    function draw() {
      const q = search.value.trim().toLowerCase();
      current = activeStudents(cls.value).filter(s =>
        (!gender.value || s.gender === gender.value) && (stream.hidden || !stream.value || s.stream === stream.value) &&
        (!q || [s.name, s.admNo, s.guardianName, s.guardianPhone].some(v => String(v || "").toLowerCase().includes(q))));
      document.getElementById("stCount").textContent = `${current.length} student${current.length === 1 ? "" : "s"}`;
      body.innerHTML = current.length ? current.map(s => `<tr>
          <td>${esc(s.admNo)}</td><td><strong>${esc(s.name)}</strong></td><td>${esc(s.gender)}</td>
          <td>${esc(classLabel(s))}${s.combination ? ` <span class="badge badge-blue">${esc(s.combination)}</span>` : ""}</td><td><span class="badge ${s.status === "boarder" ? "badge-blue" : "badge-grey"}">${statusLabel(s.status)}</span></td>
          <td>${esc(s.guardianName || "—")}</td><td>${esc(s.guardianPhone || "—")}</td>
          <td class="actions-col">${iconBtn("badge", "View profile", `data-page="student-profile" data-id="${s.id}"`)}${iconBtn("edit", "Edit student", `data-page="students-update" data-id="${s.id}"`)}${iconBtn("delete", "Delete student", `data-del="${s.id}"`, "danger")}</td>
        </tr>`).join("") : emptyRow(8, allStudents().length ? "No students match your filters." : "No students yet. Use Admission to register students.");
    }

    cls.addEventListener("change", fillStreams);
    [search, cls, gender, stream].forEach(el => el.addEventListener("input", draw));
    body.addEventListener("click", async event => {
      const del = event.target.closest("[data-del]");
      if (!del) return;
      const s = findStudent(del.dataset.del);
      if (s && await askConfirm(`Delete ${s.name}? This removes the student record permanently.`)) {
        if (!save("students", allStudents().filter(x => x.id !== s.id))) return;
        const result = typeof SSDB.flushStudents === "function" ? await SSDB.flushStudents() : { ok: false, error: "Student database bridge is unavailable." };
        if (!result?.ok) return toast(`Student was removed from this browser, but Supabase could not confirm deletion: ${result?.error || "Database error."}`, "error");
        draw();
        toast("Student deleted from Supabase.");
      }
    });
    document.getElementById("stExport").addEventListener("click", () => {
      if (!current.length) return toast("There are no students to export.");
      exportCSV("active-students.csv",
        ["Learner's ID", "Name", "LIN", "Gender", "Class", "Stream", "Combination", "Status", "House", "Guardian", "Relationship", "Phone", "Email", "Address", "Subjects", "Admitted On", "Fees Payable"],
        current.map(s => [s.admNo, s.name, s.lin, s.gender, s.class, s.stream, s.combination, statusLabel(s.status), s.house, s.guardianName, s.relationship, s.guardianPhone, s.guardianEmail, s.address, (s.subjects || []).join("; "), s.admittedOn, expectedFee(s)]));
    });
    fillStreams();
    draw();
  };

  /* ---------- UPDATE STUDENT DATA ---------- */
  function studentFields() {
    return [
      { name: "name", label: "Full name", required: true },
      { name: "lin", label: "Learner Identification Number" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
      { name: "class", label: "Class", type: "select", options: CLASSES, required: true },
      { name: "stream", label: "Stream", type: "select", options: [...new Set(Object.values(streamsMap()).flat())], placeholder: "No stream" },
      { name: "status", label: "Study status", type: "select", options: [["boarder", "Boarder"], ["day-scholar", "Day scholar"]], required: true },
      { name: "house", label: "House", type: "select", options: houses(), placeholder: "No house" },
      { name: "feePayable", label: "Fees payable per term (blank = class fee)", type: "number" },
      { name: "previousSchool", label: "Previous school" },
      { name: "guardianName", label: "Guardian name", required: true },
      { name: "relationship", label: "Relationship to student", type: "select", options: ["Father", "Mother", "Guardian", "Other"] },
      { name: "guardianPhone", label: "Guardian phone", type: "tel", required: true },
      { name: "guardianEmail", label: "Guardian email", type: "email" },
      { name: "occupation", label: "Guardian occupation" },
      { name: "address", label: "Home address", type: "textarea", full: true }
    ];
  }

  pages["students-update"] = (params = {}) => {
    if (!activeStudents().length) {
      content.innerHTML = heading("Update Student Data", "Correct or complete student details.") +
        `<section class="content-card">${emptyState("person_search", "No students yet", "Admit students first, then you can update their details here.", btn("Admit Student", "person_add", "btn-primary", 'data-page="admission"'))}</section>`;
      return;
    }
    content.innerHTML = `${heading("Update Student Data", "Select a student to correct or complete their details.")}
      <section class="content-card"><div class="toolbar">
        <label class="inline-field"><span>Class</span><select id="upClass">${opts(CLASSES, "", "All classes")}</select></label>
        <label class="inline-field grow"><span>Student</span><select id="upStudent"></select></label>
      </div></section>
      <div id="upFormArea"></div>`;

    const clsSel = document.getElementById("upClass");
    const stSel = document.getElementById("upStudent");
    const area = document.getElementById("upFormArea");

    function fillStudents(selectedId = "") {
      stSel.innerHTML = opts(activeStudents(clsSel.value).map(s => [s.id, `${s.name} — ${s.admNo} (${s.class})`]), selectedId, "Select a student");
    }

    function showForm(id) {
      const s = findStudent(id);
      if (!s) { area.innerHTML = ""; return; }
      const fields = studentFields();
      area.innerHTML = card(`Editing: ${s.name}`, `<form id="upForm" novalidate>${formFields(fields, s, "up")}
          <h3 class="sub-title">Subjects</h3>
          <p class="muted small pad-b">Subjects set for ${esc(s.class)}${isALevel(s.class) ? ". A'Level: tick 3 principal subjects, General Paper and one subsidiary" : ""}.</p>
          <div class="subject-selection">${[...new Set([...classSubjects(s.class), ...(s.subjects || [])])].map(sub => `<label class="subject-option"><input type="checkbox" name="subjects" value="${esc(sub)}"${(s.subjects || []).includes(sub) ? " checked" : ""}><span>${esc(sub.toUpperCase())}</span></label>`).join("")}</div>
          <div class="form-actions">${btn("Cancel", "close", "btn-light", 'id="upCancel"')}
            <button type="submit" class="btn btn-primary">${icon("save")}<span>Save Changes</span></button></div>
        </form>`, `<span class="badge badge-blue">${esc(s.admNo)}</span>`);

      const form = document.getElementById("upForm");
      form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = readFields(form, fields);
        const typed = form.elements.feePayable.value;
        // A special amount belongs to one class and study status; drop it if either changes and it was not retyped.
        const moved = data.class !== s.class || data.status !== s.status;
        const untouched = typed !== "" && Number(typed) === Number(s.feePayable ?? NaN);
        data.feePayable = typed === "" || (moved && untouched) ? null : ownFee(typed, data.class, data.status);
        data.subjects = [...form.querySelectorAll('input[name="subjects"]:checked')].map(i => i.value);
        if (!classStreams(data.class).includes(data.stream)) data.stream = "";
        const principals = data.subjects.filter(x => !A_LEVEL_SUBSIDIARY.includes(x));
        if (isALevel(data.class) && principals.length !== 3) return toast(`A'Level students need exactly 3 principal subjects (${principals.length} ticked).`);
        data.combination = isALevel(data.class) ? combinationCode(principals) : "";
        if (data.guardianPhone) {
          const phone = normalizePhone(data.guardianPhone);
          if (!phone) return toast("Enter a valid Ugandan guardian phone number.");
          data.guardianPhone = phone;
        }
        if (save("students", allStudents().map(x => (x.id === id ? { ...x, ...data } : x)))) {
          const result = typeof SSDB.flushStudents === "function" ? await SSDB.flushStudents() : { ok: false, error: "Student database bridge is unavailable." };
          if (!result?.ok) return toast(`Changes remain in this browser, but Supabase did not confirm the update: ${result?.error || "Database save failed."}`, "error");
          toast("Student details updated in Supabase.");
          fillStudents(id);
          showForm(id);
        }
      });
      document.getElementById("upCancel").addEventListener("click", () => { stSel.value = ""; area.innerHTML = ""; });
    }

    clsSel.addEventListener("change", () => { fillStudents(); area.innerHTML = ""; });
    stSel.addEventListener("change", () => showForm(stSel.value));
    fillStudents(params.id);
    if (params.id) showForm(params.id);
  };

  /* ---------- PROMOTE STUDENTS ---------- */
  pages["promote-students"] = () => {
    content.innerHTML = `${heading("Promote Students", "Move students to the next class at the end of the year.")}
      <section class="content-card">
        <div class="toolbar">
          <label class="inline-field"><span>From class</span><select id="prFrom">${opts(CLASSES, "", "Select class")}</select></label>
          ${icon("arrow_forward")}
          <label class="inline-field"><span>To class</span><select id="prTo">${opts([...CLASSES, ["__alumni", "Completed school (move to Alumni)"]], "", "Select class")}</select></label>
        </div>
        <div id="prList"><p class="muted pad">Choose the class you want to promote from.</p></div>
      </section>`;

    const from = document.getElementById("prFrom");
    const to = document.getElementById("prTo");
    const list = document.getElementById("prList");

    function draw() {
      if (!from.value) { list.innerHTML = `<p class="muted pad">Choose the class you want to promote from.</p>`; return; }
      const students = activeStudents(from.value);
      if (!students.length) { list.innerHTML = `<p class="muted pad">There are no active students in ${esc(from.value)}.</p>`; return; }
      list.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr>
          <th><input type="checkbox" id="prAll" checked aria-label="Select all"></th><th>Learner's ID</th><th>Name</th><th>Gender</th><th>Status</th></tr></thead>
          <tbody>${students.map(s => `<tr><td><input type="checkbox" class="pr-check" value="${s.id}" checked aria-label="Select ${esc(s.name)}"></td>
            <td>${esc(s.admNo)}</td><td>${esc(s.name)}</td><td>${esc(s.gender)}</td><td>${statusLabel(s.status)}</td></tr>`).join("")}</tbody></table></div>
        <div class="form-actions"><span class="muted small grow" id="prCount"></span>${btn("Promote Selected", "upgrade", "btn-primary", 'id="prGo"')}</div>`;
      count();
    }

    function count() {
      const n = list.querySelectorAll(".pr-check:checked").length;
      const el = document.getElementById("prCount");
      if (el) el.textContent = `${n} student${n === 1 ? "" : "s"} selected`;
    }

    from.addEventListener("change", () => {
      const i = CLASSES.indexOf(from.value);
      to.value = i === CLASSES.length - 1 ? "__alumni" : CLASSES[i + 1] || "";
      draw();
    });

    list.addEventListener("change", event => {
      if (event.target.id === "prAll") list.querySelectorAll(".pr-check").forEach(c => { c.checked = event.target.checked; });
      count();
    });

    list.addEventListener("click", async event => {
      if (!event.target.closest("#prGo")) return;
      const ids = [...list.querySelectorAll(".pr-check:checked")].map(c => c.value);
      if (!ids.length) return toast("Select at least one student.");
      if (!to.value || to.value === from.value) return toast("Choose a different class to promote to.");
      const target = to.value === "__alumni" ? "Alumni" : to.value;
      if (!await askConfirm(`Move ${ids.length} student(s) from ${from.value} to ${target}?`)) return;
      const year = termInfo().year;
      const updated = allStudents().map(s => {
        if (!ids.includes(s.id)) return s;
        return to.value === "__alumni" ? { ...s, state: "alumni", lastClass: s.class, completedYear: year } : { ...s, class: to.value, feePayable: null };   // the new class fee applies
      });
      if (save("students", updated)) { toast(`${ids.length} student(s) moved to ${target}.`); draw(); }
    });
  };

  /* ---------- ALUMNI ---------- */
  pages.alumni = (params = {}) => {
    content.innerHTML = `${heading("Alumni", "Former students who have completed school.")}
      ${card("Alumni Records", tableShell(["Learner's ID", "Name", "Gender", "Last Class", "Completed", "Guardian Phone", "Actions"], "alBody"),
        `<input type="search" id="alSearch" class="table-search" placeholder="Search alumni…" value="${esc(params.q || "")}" aria-label="Search alumni">`)}`;
    const body = document.getElementById("alBody");
    const search = document.getElementById("alSearch");

    function draw() {
      const q = search.value.trim().toLowerCase();
      const list = allStudents().filter(s => s.state === "alumni" && (!q || [s.name, s.admNo].some(v => String(v || "").toLowerCase().includes(q)))).sort(byName);
      body.innerHTML = list.length ? list.map(s => `<tr><td>${esc(s.admNo)}</td><td><strong>${esc(s.name)}</strong></td><td>${esc(s.gender)}</td>
          <td>${esc(s.lastClass || s.class)}</td><td>${esc(s.completedYear || "—")}</td><td>${esc(s.guardianPhone || "—")}</td>
          <td class="actions-col">${iconBtn("undo", "Restore to active students", `data-restore="${s.id}"`)}</td></tr>`).join("")
        : emptyRow(7, "No alumni yet. Promote Primary Seven students to “Completed school” to add them here.");
    }

    body.addEventListener("click", async event => {
      const r = event.target.closest("[data-restore]");
      if (!r) return;
      const s = findStudent(r.dataset.restore);
      if (s && await askConfirm(`Restore ${s.name} to active students in ${s.lastClass || s.class}?`)) {
        save("students", allStudents().map(x => (x.id === s.id ? { ...x, state: "active", class: x.lastClass || x.class } : x)));
        draw();
        toast("Student restored.");
      }
    });
    search.addEventListener("input", draw);
    draw();
  };

  /* ---------- ADD TEACHER ---------- */
  const teacherFields = () => [
    { name: "name", label: "Full name", required: true },
    { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
    { name: "phone", label: "Phone number", type: "tel", required: true },
    { name: "email", label: "Email address", type: "email", required: true},
    { name: "role", label: "Role", type: "select", options: STAFF_ROLES, required: true },
    { name: "classAssigned", label: "Class teacher of", type: "select", options: CLASSES, placeholder: "Not a class teacher" },
    { name: "classesTaught", label: "Classes assigned (teaches)", type: "checks", options: CLASSES, full: true },
    { name: "subjects", label: "Subjects taught", hint: "e.g. English, Science" },
    { name: "qualification", label: "Qualification", hint: "e.g. Grade III Certificate" },
    { name: "dateJoined", label: "Date joined", type: "date" }
  ];

  pages["teacher-add"] = (params = {}) => {
    const teachers = load("teachers", []);
    const existing = params.id ? teachers.find(t => t.id === params.id) : null;
    const fields = teacherFields();
    content.innerHTML = `${heading(existing ? "Edit Teacher" : "Add Teacher", existing ? `Update the details of ${existing.name}.` : "Register a new teacher or staff member.",
      btn("Teacher List", "list", "btn-light", 'data-page="teachers"'))}
      ${card("Staff Details", `<form id="tForm" novalidate>${formFields(fields, existing || { dateJoined: todayISO() }, "t")}
        <div class="form-actions">${btn("Clear", "restart_alt", "btn-light", 'id="tClear"')}
          <button type="submit" class="btn btn-primary">${icon("save")}<span>${existing ? "Update Teacher" : "Save Teacher"}</span></button></div></form>`)}`;

    const form = document.getElementById("tForm");
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = readFields(form, fields);
      if (data.classAssigned && !data.classesTaught.includes(data.classAssigned)) data.classesTaught.push(data.classAssigned);
      if (!data.classesTaught.length) { toast("Assign at least one class to this teacher.", "warning"); return; }
      const list = load("teachers", []);
      if (existing) {
        save("teachers", list.map(t => (t.id === existing.id ? { ...t, ...data } : t)));
        toast("Teacher updated.");
        navigate("teachers");
      } else {
        list.push({ id: uid(), staffNo: `ST-${String(nextNumber("staffCounter")).padStart(3, "0")}`, ...data });
        if (save("teachers", list)) {
          toast(`${data.name} added to staff.`);
          fillFields(form, fields, { dateJoined: todayISO() });
        }
      }
    });
    document.getElementById("tClear").addEventListener("click", () => fillFields(form, fields, existing || { dateJoined: todayISO() }));
  };

  /* ---------- TEACHER LIST ---------- */
  pages.teachers = () => {
    content.innerHTML = `${heading("Teacher List", "All teachers and staff members.",
      btn("Export CSV", "download", "btn-light", 'id="tExport"') + btn("Add Teacher", "person_add", "btn-primary", 'data-page="teacher-add"'))}
      ${card("Staff", tableShell(["Staff No.", "Name", "Role", "Phone", "Email", "Class Teacher", "Classes Assigned", "Subjects", "Actions"], "tBody"),
        `<input type="search" id="tSearch" class="table-search" placeholder="Search staff…" aria-label="Search staff">`)}`;
    const body = document.getElementById("tBody");
    const search = document.getElementById("tSearch");

    function list() {
      const q = search.value.trim().toLowerCase();
      return load("teachers", []).filter(t => !q || [t.name, t.role, t.phone, t.subjects, t.staffNo].some(v => String(v || "").toLowerCase().includes(q))).sort(byName);
    }
    function draw() {
      const l = list();
      body.innerHTML = l.length ? l.map(t => `<tr><td>${esc(t.staffNo || "—")}</td><td><strong>${esc(t.name)}</strong></td><td>${esc(t.role)}</td>
          <td>${esc(t.phone)}</td><td>${esc(t.email || "—")}</td><td>${esc(t.classAssigned || "—")}</td><td>${esc((t.classesTaught || []).join(", ") || "—")}</td><td>${esc(t.subjects || "—")}</td>
          <td class="actions-col">${iconBtn("edit", "Edit", `data-page="teacher-add" data-id="${t.id}"`)}${iconBtn("delete", "Delete", `data-del="${t.id}"`, "danger")}</td></tr>`).join("")
        : emptyRow(9, "No staff yet. Click “Add Teacher” to register staff.");
    }
    body.addEventListener("click", async event => {
      const del = event.target.closest("[data-del]");
      if (!del) return;
      const t = load("teachers", []).find(x => x.id === del.dataset.del);
      if (t && await askConfirm(`Remove ${t.name} from staff?`)) {
        save("teachers", load("teachers", []).filter(x => x.id !== t.id));
        draw();
        toast("Staff member removed.");
      }
    });
    search.addEventListener("input", draw);
    document.getElementById("tExport").addEventListener("click", () => {
      const l = list();
      if (!l.length) return toast("There is no staff to export.");
      exportCSV("staff-list.csv", ["Staff No", "Name", "Gender", "Role", "Phone", "Email", "Class Teacher", "Classes Assigned", "Subjects", "Qualification", "Date Joined"],
        l.map(t => [t.staffNo, t.name, t.gender, t.role, t.phone, t.email, t.classAssigned, (t.classesTaught || []).join("; "), t.subjects, t.qualification, t.dateJoined]));
    });
    draw();
  };

  /* ---------- TIMETABLES ---------- */
  // Saved shape per class: { periods: [{ time, label }], cells: { "row-day": { subject, teacher } } }.
  // Older saves (plain "row-day": "Subject" strings) are read and upgraded automatically.
  function ttData(cls) {
    const raw = load("timetables", {})[cls] || {};
    if (raw.periods) return { periods: raw.periods, cells: raw.cells || {} };
    const cells = {};
    Object.entries(raw).forEach(([k, v]) => { cells[k] = typeof v === "string" ? { subject: v, teacher: "" } : v; });
    return { periods: PERIODS.map(p => ({ ...p })), cells };
  }

  pages.timetables = () => {
    content.innerHTML = `${heading("Timetables", "Plan the weekly lesson timetable for each class (Monday – Saturday).")}
      <section class="content-card">
        <div class="toolbar">
          <label class="inline-field"><span>Class</span><select id="ttClass">${opts(CLASSES, CLASSES[3])}</select></label>
          <span class="grow"></span>
          ${btn("Add Lesson Row", "add", "btn-light", 'id="ttAddRow"')}${btn("Add Break Row", "free_breakfast", "btn-light", 'id="ttAddBreak"')}
          ${btn("Print", "print", "btn-light", 'id="ttPrint"')}${btn("Save Timetable", "save", "btn-primary", 'id="ttSave"')}
        </div>
        <div id="ttArea"></div>
      </section>`;
    const clsSel = document.getElementById("ttClass");
    const area = document.getElementById("ttArea");
    let state = ttData(clsSel.value);

    const teachers = () => load("teachers", []).sort(byName);
    const classTeacher = cls => teachers().find(t => t.classAssigned === cls);
    const subjectTeachers = cls => {
      const all = teachers();
      const mine = all.filter(t => (t.classesTaught || []).includes(cls) || t.classAssigned === cls);
      return mine.length ? mine : all;
    };

    // Reads what is typed on screen back into state before redrawing or saving.
    function collect() {
      area.querySelectorAll("[data-ptime]").forEach(i => { state.periods[+i.dataset.ptime].time = i.value.trim(); });
      area.querySelectorAll("[data-plabel]").forEach(i => { state.periods[+i.dataset.plabel].label = i.value.trim() || "BREAK"; });
      const cells = {};
      area.querySelectorAll("[data-cell]").forEach(td => {
        const subject = td.querySelector(".tt-subject").value.trim();
        const teacher = td.querySelector(".tt-teacher").value;
        if (subject || teacher) cells[td.dataset.cell] = { subject, teacher };
      });
      state.cells = cells;
    }

    function draw() {
      const cls = clsSel.value;
      const ct = classTeacher(cls);
      const tList = subjectTeachers(cls);
      area.innerHTML = `<div class="timetable-print">
        <h2 class="tt-heading">${esc(cls.toUpperCase())}</h2>
        <p class="tt-class-teacher"><strong>Class Teacher:</strong> ${ct ? esc(ct.name) : '<span class="muted">Not assigned — set “Class teacher of” on the teacher’s profile</span>'}</p>
        <datalist id="ttSubjects">${classSubjects(cls).map(s => `<option value="${esc(s)}">`).join("")}</datalist>
        <div class="table-wrap"><table class="data-table timetable"><thead><tr><th>Time</th>${DAYS.map(d => `<th>${d}</th>`).join("")}<th class="no-print"></th></tr></thead><tbody>
        ${state.periods.map((p, pi) => p.label
          ? `<tr class="tt-break"><td><input class="cell-input tt-time-input" data-ptime="${pi}" value="${esc(p.time)}" aria-label="Break time"></td>
              <td colspan="${DAYS.length}"><input class="cell-input tt-label-input" data-plabel="${pi}" value="${esc(p.label)}" aria-label="Break name"></td>
              <td class="no-print">${iconBtn("delete", "Remove row", `data-delrow="${pi}"`, "danger")}</td></tr>`
          : `<tr><td class="tt-time"><input class="cell-input tt-time-input" data-ptime="${pi}" value="${esc(p.time)}" aria-label="Lesson time"></td>
              ${DAYS.map((d, di) => { const c = state.cells[`${pi}-${di}`] || {}; return `<td data-cell="${pi}-${di}">
                <input class="cell-input tt-subject" list="ttSubjects" value="${esc(c.subject || "")}" placeholder="Subject" aria-label="${d} ${esc(p.time)} subject">
                <select class="cell-input tt-teacher" aria-label="${d} ${esc(p.time)} teacher">${opts([...new Set([...tList.map(t => t.name), ...(c.teacher ? [c.teacher] : [])])], c.teacher || "", "Teacher…")}</select></td>`; }).join("")}
              <td class="no-print">${iconBtn("delete", "Remove row", `data-delrow="${pi}"`, "danger")}</td></tr>`).join("")}
        </tbody></table></div></div>`;
    }

    // Removing a row shifts the cell keys of the rows below it.
    function removeRow(idx) {
      collect();
      const cells = {};
      Object.entries(state.cells).forEach(([k, v]) => {
        const [r, d] = k.split("-").map(Number);
        if (r < idx) cells[k] = v; else if (r > idx) cells[`${r - 1}-${d}`] = v;
      });
      state.periods.splice(idx, 1);
      state.cells = cells;
      draw();
    }

    clsSel.addEventListener("change", () => { state = ttData(clsSel.value); draw(); });
    document.getElementById("ttAddRow").addEventListener("click", () => { collect(); state.periods.push({ time: "" }); draw(); });
    document.getElementById("ttAddBreak").addEventListener("click", () => { collect(); state.periods.push({ time: "", label: "BREAK" }); draw(); });
    area.addEventListener("click", async event => {
      const del = event.target.closest("[data-delrow]");
      if (del && await askConfirm("Remove this row from the timetable?")) removeRow(+del.dataset.delrow);
    });
    document.getElementById("ttSave").addEventListener("click", () => {
      collect();
      const all = load("timetables", {});
      all[clsSel.value] = { periods: state.periods, cells: state.cells };
      if (save("timetables", all)) toast(`${clsSel.value} timetable queued for Supabase.`);
    });
    document.getElementById("ttPrint").addEventListener("click", () => { collect(); draw(); printArea(area.querySelector(".timetable-print")); });
    draw();
  };

  /* ---------- ANNOUNCEMENTS ---------- */
  // Collects every saved email for the chosen audience (system users, staff, parents/guardians).
  function announcementEmails(audience) {
    const ok = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || "").trim());
    const staff = [...load("users", []).map(u => u.email), ...load("teachers", []).map(t => t.email)];
    const parents = load("students", []).map(s => s.guardianEmail);
    const pick = audience === "Staff" ? staff : (audience === "Parents" || audience === "Students") ? parents : [...staff, ...parents];
    return [...new Set(pick.filter(ok).map(e => e.trim().toLowerCase()))];
  }

  pages.announcements = () => {
    const fields = [
      { name: "title", label: "Title", required: true },
      { name: "audience", label: "Audience", type: "select", options: ["Everyone", "Staff", "Parents", "Students"], required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "message", label: "Message", type: "textarea", required: true, full: true }
    ];
    content.innerHTML = `${heading("Announcements", "Share notices with staff, parents and students.")}
      <div class="page-stack">
        ${card("New Announcement", `<form id="anForm" novalidate>${formFields(fields, { audience: "Everyone", date: todayISO() }, "an")}
          <div class="form-actions"><button type="submit" class="btn btn-primary">${icon("campaign")}<span>Publish</span></button></div></form>`)}
        ${card("All Announcements", `<div id="anList" class="announcement-list"></div>`)}
      </div>`;
    const form = document.getElementById("anForm");
    const listEl = document.getElementById("anList");

    function draw() {
      const list = load("announcements", []);
      listEl.innerHTML = list.length ? list.map(a => `<article class="announcement-card">
          <div class="announcement-top"><h3>${esc(a.title)}</h3>${iconBtn("delete", "Delete announcement", `data-del="${a.id}"`, "danger")}</div>
          <p>${esc(a.message).replace(/\n/g, "<br>")}</p>
          <small><span class="badge badge-blue">${esc(a.audience)}</span> ${fmtDate(a.date)}${a.sentTo ? ` · emailed to ${a.sentTo}` : ""}</small>
        </article>`).join("") : `<p class="muted pad">No announcements yet.</p>`;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const list = load("announcements", []);
      const ann = { id: uid(), ...readFields(form, fields) };
      const recipients = announcementEmails(ann.audience);
      ann.sentTo = recipients.length;
      list.unshift(ann);
      list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      if (save("announcements", list)) {
        if (recipients.length) {
          const subject = `${schoolName()}: ${ann.title}`;
          const body = `${ann.message}\n\n— ${schoolName()} (${fmtDate(ann.date)})`;
          window.location.href = `mailto:?bcc=${encodeURIComponent(recipients.join(","))}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          toast(`Announcement published. Email opened for ${recipients.length} recipient(s).`);
        } else toast("Announcement published. No email addresses found for this audience.", "warning");
        fillFields(form, fields, { audience: "Everyone", date: todayISO() });
        draw();
      }
    });
    listEl.addEventListener("click", async event => {
      const del = event.target.closest("[data-del]");
      if (del && await askConfirm("Delete this announcement?")) {
        save("announcements", load("announcements", []).filter(a => a.id !== del.dataset.del));
        draw();
      }
    });
    draw();
  };

  /* ---------- SUBJECT SELECTION ---------- */
  pages["subject-selection"] = () => {
    content.innerHTML = `${heading("Subject Selection", "Choose the subjects taught in each class. These are used for marks, results and report cards.")}
      <div class="page-stack">
        <section class="content-card">
          <div class="toolbar">
            <label class="inline-field"><span>Class</span><select id="ssClass">${opts(CLASSES, CLASSES[3])}</select></label>
            <span class="grow"></span>
            <input type="text" id="ssNew" class="table-search" placeholder="Add another subject…" aria-label="New subject name">
            ${btn("Add", "add", "btn-light", 'id="ssAdd"')}
            <input type="text" id="ssRemove" class="table-search" placeholder="Remove an added subject…" aria-label="Subject to remove">
            ${btn("Delete", "remove", "btn-light", 'id="ssDelete"')}
          </div>
          <p class="muted small pad-b" id="ssNote"></p>
          <div class="subject-selection" id="ssGrid"></div>
          <div class="form-actions">${btn("Save Subjects", "save", "btn-primary", 'id="ssSave"')}</div>
        </section>
        ${card("Overview", tableShell(["Class", "No. of Subjects", "Subjects"], "ssOverview"))}
      </div>`;
    const clsSel = document.getElementById("ssClass");
    const grid = document.getElementById("ssGrid");

    function draw() {
      const chosen = classSubjects(clsSel.value);
      document.getElementById("ssNote").textContent = isALevel(clsSel.value)
        ? "A'Level: tick the principal subjects offered. General Paper, Subsidiary Mathematics and Subsidiary ICT are the subsidiary papers. Students pick 3 principals at admission."
        : "O'Level: every subject ticked here is selected automatically when a student is admitted to this class.";
      grid.innerHTML = subjectPool(clsSel.value).map(s => `<label class="subject-option"><input type="checkbox" value="${esc(s)}"${chosen.includes(s) ? " checked" : ""}><span>${esc(s.toUpperCase())}</span></label>`).join("");
      const map = load("classSubjects", defaultClassSubjects);
      document.getElementById("ssOverview").innerHTML = CLASSES.map(c => `<tr><td><strong>${esc(c)}</strong></td><td>${(map[c] || []).length}</td><td>${esc((map[c] || []).join(", ") || "—")}</td></tr>`).join("");
    }

    clsSel.addEventListener("change", draw);
    document.getElementById("ssAdd").addEventListener("click", () => {
      const input = document.getElementById("ssNew");
      const name = input.value.trim();
      if (!name) return toast("Type a subject name first.");
      if (allSubjects().some(s => s.toLowerCase() === name.toLowerCase())) return toast("That subject already exists.");
      save("customSubjects", [...load("customSubjects", []), name]);
      input.value = "";
      draw();
      toast(`${name} added. Tick it and save to assign it to a class.`);
    });
    document.getElementById("ssDelete").addEventListener("click", async () => {
      const input = document.getElementById("ssRemove");
      const custom = load("customSubjects", []);
      const name = custom.find(s => s.toLowerCase() === input.value.trim().toLowerCase());
      if (!name) return toast("Only subjects you added can be deleted. Untick built-in subjects instead.");
      if (!await askConfirm(`Delete ${name} from every class?`)) return;
      save("customSubjects", custom.filter(s => s !== name));
      const map = load("classSubjects", defaultClassSubjects);
      Object.keys(map).forEach(c => { map[c] = map[c].filter(s => s !== name); });
      save("classSubjects", map);
      input.value = "";
      draw();
      toast(`${name} deleted.`);
    });
    document.getElementById("ssSave").addEventListener("click", () => {
      const map = load("classSubjects", defaultClassSubjects);
      map[clsSel.value] = [...grid.querySelectorAll("input:checked")].map(i => i.value);
      if (save("classSubjects", map)) { draw(); toast(`Subjects saved for ${clsSel.value}.`); }
    });
    draw();
  };

  /* ---------- EXAMINATIONS, PAPERS & INITIALS ---------- */
  // Examinations belong to a term. They can be created and deleted; nothing is hard-wired.
  function examList() {
    const map = load("exams", {});
    const list = map.terms?.[termTag()] || map.latest || DEFAULT_EXAMS;
    return [...list];
  }
  function saveExamList(list) {
    const map = load("exams", {});
    map.terms = { ...(map.terms || {}), [termTag()]: list };
    map.latest = list;
    return save("exams", map);
  }
  // Keeps this term's own copy of the exam list, so later changes in another term don't hide its marks.
  function pinTermExams() {
    if (!load("exams", {}).terms?.[termTag()]) saveExamList(examList());
  }

  const markKey = (exam, cls, subjectKey) => `${termTag()}|${exam}|${cls}|${subjectKey}`;
  const paperKey = (subject, paper) => (paper > 1 ? `${subject}#P${paper}` : subject);

  // A'Level subjects can have several papers; O'Level subjects always have one.
  function paperCount(cls, subject) {
    if (!isALevel(cls)) return 1;
    const map = load("papers", {});
    return Number(map[`${termTag()}|${cls}|${subject}`] || map[`${cls}|${subject}`] || 1);
  }
  function setPaperCount(cls, subject, n) {
    const map = load("papers", {});
    map[`${termTag()}|${cls}|${subject}`] = n;
    map[`${cls}|${subject}`] = n;
    return save("papers", map);
  }

  const initialsKey = (cls, stream, subjectKey) => `${termTag()}|${cls}|${stream || ""}|${subjectKey}`;

  /* ---------- COLUMNS & TOTALS (mark sheet and report cards) ---------- */
  const COLUMN_CHOICES = [
    { key: "total", label: "Total marks", hint: "Mark sheet and report card" },
    { key: "subjectAvg", label: "Subject average (AVG)", hint: "Mark sheet and report card" },
    { key: "average", label: "Overall average (AVG/100)", hint: "Report card totals row" },
    { key: "position", label: "Position", hint: "Report card" },
    { key: "numericGrade", label: "O'Level D1–F9 grade", hint: "Mark sheet and report card" },
    { key: "fees", label: "Fees balance", hint: "Report card" }
  ];
  const reportCols = () => ({ total: true, subjectAvg: true, average: true, position: true, numericGrade: true, fees: false, ...load("reportColumns", {}) });
  function columnsPanel() {
    const cols = reportCols();
    return card("Columns & Totals", `<p class="muted small pad-b">Tick what to show. Untick to remove it. Changes are saved straight away.</p>
      <div class="check-grid" data-columns>${COLUMN_CHOICES.map(c => `<label class="check-card"><input type="checkbox" value="${c.key}"${cols[c.key] ? " checked" : ""}>
        <span><strong>${esc(c.label)}</strong><small>${esc(c.hint)}</small></span></label>`).join("")}</div>`);
  }
  function bindColumnsPanel(onChange) {
    content.querySelector("[data-columns]")?.addEventListener("change", event => {
      const cols = reportCols();
      cols[event.target.value] = event.target.checked;
      if (save("reportColumns", cols)) onChange?.();
    });
  }

  /* ---------- ENTER MARKS ---------- */
  const markText = v => (v === undefined || v === null ? "" : String(v));
  const parseMark = text => {
    const t = String(text).trim();
    if (t === "") return null;
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(t) || Number(t) > 100) return NaN;
    return Number(t);
  };
  const mean = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

  pages["enter-marks"] = () => {
    content.innerHTML = `${heading("Enter Marks", `Marks out of 100 for ${termTag()}.`)}
      <div class="page-stack">
        ${card("Examinations", `<p class="muted small pad-b">Create the examinations your school sets this term. Each one can appear on report cards. Deleting one removes it and its marks.</p>
          <div class="exam-chips" id="mkExamChips"></div>
          <form class="toolbar exam-add" id="mkExamForm" novalidate>
            <input type="text" id="mkExamName" class="table-search" maxlength="14" placeholder="New examination, e.g. May Test" aria-label="New examination name" autocomplete="off">
            <button type="submit" class="btn btn-light">${icon("add")}<span>Create Examination</span></button>
          </form>`)}
        ${card("Mark Sheet", `<div class="toolbar">
            <label class="inline-field"><span>Class</span><select id="mkClass">${opts(CLASSES, "", "Select class")}</select></label>
            <label class="inline-field" id="mkStreamWrap" hidden><span>Stream</span><select id="mkStream"></select></label>
            <label class="inline-field"><span>Subject</span><select id="mkSubject">${opts([], "", "Select subject")}</select></label>
            <label class="inline-field" id="mkPapersWrap" hidden><span>No. of papers</span><select id="mkPapers">${opts([1, 2, 3, 4, 5, 6], 1)}</select></label>
            <label class="inline-field" id="mkPaperWrap" hidden><span>Paper</span><select id="mkPaper"></select></label>
            <label class="inline-field"><span>Examination</span><select id="mkExam"></select></label>
            <label class="inline-field"><span>Teacher's initials *</span><input type="text" id="mkInitials" maxlength="6" placeholder="e.g. KPK" autocomplete="off"></label>
          </div>
          <div id="mkArea"></div>`)}
        ${columnsPanel()}
      </div>`;

    const $ = id => document.getElementById(id);
    const clsSel = $("mkClass"), streamSel = $("mkStream"), subSel = $("mkSubject"), paperSel = $("mkPaper");
    const papersSel = $("mkPapers"), examSel = $("mkExam"), initials = $("mkInitials"), area = $("mkArea");
    const selectors = [clsSel, streamSel, subSel, paperSel, examSel];
    let sheet = null;            // the mark sheet on screen
    let dirty = false;
    let initialsTouched = false;
    let previous = selectors.map(s => s.value);

    unsavedCheck = () => dirty;

    function drawExams() {
      const list = examList();
      $("mkExamChips").innerHTML = list.length ? list.map(name => `<span class="exam-chip">${esc(name)}
          <button type="button" data-del-exam="${esc(name)}" title="Delete ${esc(name)}" aria-label="Delete ${esc(name)}">${icon("close")}</button></span>`).join("")
        : `<span class="muted">No examinations yet. Create one below.</span>`;
      const keep = examSel.value;
      examSel.innerHTML = opts(list, list.includes(keep) ? keep : "", "All examinations");
    }

    function fillClassFields() {
      const cls = clsSel.value, streams = classStreams(cls);
      streamSel.innerHTML = opts(streams, "", "All streams");
      $("mkStreamWrap").hidden = !streams.length;
      subSel.innerHTML = opts(classSubjects(cls), "", "Select subject");
      fillPaperFields();
    }

    function fillPaperFields(keep) {
      const cls = clsSel.value, sub = subSel.value;
      const show = isALevel(cls) && !!sub;
      const n = show ? paperCount(cls, sub) : 1;
      $("mkPapersWrap").hidden = !show;
      $("mkPaperWrap").hidden = !show;
      papersSel.value = String(n);
      paperSel.innerHTML = opts(Array.from({ length: n }, (_, i) => [i + 1, `Paper ${i + 1}`]), keep && keep <= n ? keep : 1);
    }

    // Initials already saved for the learners on screen ("" when none, null when streams differ).
    function savedInitials(students, cls, key) {
      const map = load("initials", {});
      const found = new Set(students.map(s => map[initialsKey(cls, s.stream, key)] || ""));
      if (found.has("")) return "";     // someone on the sheet has none yet, so ask
      return found.size > 1 ? null : [...found][0] || "";
    }

    function draw() {
      sheet = null;
      dirty = false;
      const cls = clsSel.value, subject = subSel.value, exams = examList();
      const message = text => { area.innerHTML = `<p class="muted pad">${text}</p>`; };
      if (!exams.length) return message("Create an examination above to start entering marks.");
      if (!cls || !subject) return message("Choose a class and subject, then enter your initials to start.");
      const students = activeStudents(cls).filter(s => (!streamSel.value || s.stream === streamSel.value)
        && (!(s.subjects || []).length || s.subjects.includes(subject)));
      if (!students.length) return message(`No active students in ${esc(cls)}${streamSel.value ? ` ${esc(streamSel.value)}` : ""} take ${esc(subject)}.`);

      const alevel = isALevel(cls);
      const paper = alevel ? Number(paperSel.value || 1) : 1;
      const key = paperKey(subject, paper);
      const all = load("marks", {});
      const values = {};
      students.forEach(s => {
        values[s.id] = Object.fromEntries(exams.map(e => [e, markText(all[markKey(e, cls, key)]?.[s.id])]));
      });
      const existing = savedInitials(students, cls, key);
      if (!initialsTouched) initials.value = existing || "";
      initials.placeholder = existing === null ? "Differs by stream" : "e.g. KPK";

      const editable = examSel.value ? [examSel.value] : exams;
      sheet = { cls, subject, key, paper, alevel, students, exams, editable, values, original: clone(values), cols: reportCols() };
      render();
    }

    function render() {
      const { students, exams, editable, values, cols, alevel, cls, subject, paper } = sheet;
      const subsidiary = A_LEVEL_SUBSIDIARY.includes(subject);
      const papers = alevel ? paperCount(cls, subject) : 1;
      const head = ["#", "Learner", ...exams];
      if (cols.total) head.push("Total");
      if (cols.subjectAvg) head.push("AVG");
      if (alevel) head.push("Paper grade", papers > 1 ? "Subject grade (all papers)" : "Subject grade", "Points");
      else { if (cols.numericGrade) head.push("GRD"); head.push("GRD", "Descriptor"); }

      area.innerHTML = `<div class="sheet-title"><strong>${esc(cls)}${streamSel.value ? ` ${esc(streamSel.value)}` : ""} · ${esc(subject)}${alevel ? ` · Paper ${paper}` : ""}</strong>
          <span class="badge ${alevel ? "badge-blue" : "badge-green"}">${alevel ? (subsidiary ? "A'Level subsidiary" : "A'Level principal") : "O'Level"}</span></div>
        <p class="sheet-warning" id="mkNeedInitials" role="status">Enter the teacher's initials above to start entering marks.</p>
        <div class="table-wrap"><table class="data-table mark-sheet"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>
        ${students.map((s, row) => `<tr data-id="${s.id}"><td>${row + 1}</td>
          <td class="learner-cell"><strong>${esc(s.name)}</strong><small>${esc(s.admNo)}${s.stream ? ` · ${esc(s.stream)}` : ""}</small></td>
          ${exams.map((e, col) => editable.includes(e)
            ? `<td><input type="text" inputmode="decimal" maxlength="6" class="cell-input mark-input" data-exam="${esc(e)}" data-row="${row}" data-col="${col}" value="${esc(values[s.id][e])}" aria-label="${esc(e)} mark for ${esc(s.name)}"></td>`
            : `<td class="mark-locked">${values[s.id][e] === "" ? "—" : esc(values[s.id][e])}</td>`).join("")}
          ${cols.total ? `<td data-out="total"></td>` : ""}${cols.subjectAvg ? `<td data-out="avg"></td>` : ""}
          ${alevel ? `<td data-out="paper"></td><td data-out="subject"></td><td data-out="points"></td>`
            : `${cols.numericGrade ? `<td data-out="num"></td>` : ""}<td data-out="comp"></td><td data-out="level"></td>`}</tr>`).join("")}
        </tbody><tfoot><tr><td></td><td><strong>Class average</strong></td>${exams.map(e => `<td data-foot="${esc(e)}"></td>`).join("")}<td colspan="${head.length - exams.length - 2}"></td></tr></tfoot></table></div>
        <div class="form-actions"><span class="muted small grow" id="mkStatus">Leave a box empty if the learner did not sit. Press Enter to move down.</span>
          ${btn("Save Marks", "save", "btn-primary", 'id="mkSave"')}</div>`;
      students.forEach(s => updateRow(s.id));
      updateFoot();
      updateLock();
    }

    function updateRow(id) {
      const row = area.querySelector(`tr[data-id="${id}"]`);
      if (!row) return;
      const got = sheet.exams.map(e => parseMark(sheet.values[id][e])).filter(v => v !== null && !isNaN(v));
      const avg = got.length ? Math.round(mean(got)) : null;
      const put = (name, value) => { const el = row.querySelector(`[data-out="${name}"]`); if (el) el.textContent = value ?? "—"; };
      put("total", got.length ? Math.round(got.reduce((a, b) => a + b, 0) * 100) / 100 : null);
      put("avg", avg);
      if (!sheet.alevel) {
        const c = competencyFor(avg);
        put("num", gradeFor(avg)?.grade);
        put("comp", c?.grade);
        put("level", c?.level);
        return;
      }
      put("paper", gradeFor(avg)?.grade);
      // The subject grade combines this paper (as typed) with the other papers already saved.
      const all = load("marks", {});
      const paperMeans = Array.from({ length: paperCount(sheet.cls, sheet.subject) }, (_, i) => {
        if (i + 1 === sheet.paper) return mean(got);
        const k = paperKey(sheet.subject, i + 1);
        return mean(sheet.exams.map(e => all[markKey(e, sheet.cls, k)]?.[id]).filter(v => v !== undefined && v !== null).map(Number));
      });
      const result = aLevelResult(sheet.subject, paperMeans);
      put("subject", result.grade);
      put("points", result.complete ? result.points : null);
    }

    function updateFoot() {
      sheet.exams.forEach(e => {
        const got = sheet.students.map(s => parseMark(sheet.values[s.id][e])).filter(v => v !== null && !isNaN(v));
        const cell = area.querySelector(`[data-foot="${CSS.escape(e)}"]`);
        if (cell) cell.textContent = got.length ? mean(got).toFixed(1) : "—";
      });
    }

    const validInitials = () => /^[A-Za-z][A-Za-z.\-/]{0,5}$/.test(initials.value.trim());

    function updateLock() {
      if (!sheet) return;
      // "Differs by stream": marks may be edited and each stream keeps its own initials.
      const mixed = initials.value.trim() === "" && savedInitials(sheet.students, sheet.cls, sheet.key) === null;
      const ok = validInitials() || mixed;
      area.querySelectorAll(".mark-input").forEach(i => { i.disabled = !ok; });
      $("mkSave").disabled = !ok;
      $("mkNeedInitials").hidden = ok;
    }

    async function save_() {
      if (!sheet) return false;
      const typed = initials.value.trim().toUpperCase();
      const existing = savedInitials(sheet.students, sheet.cls, sheet.key);
      if (!(validInitials() || (!typed && existing === null))) { initials.focus(); toast("Enter the teacher's initials (letters only, up to 6).", "warning"); return false; }
      const bad = [...area.querySelectorAll(".mark-input")].find(i => Number.isNaN(parseMark(i.value)));
      if (bad) { bad.focus(); toast("Marks must be numbers from 0 to 100.", "warning"); return false; }

      const all = load("marks", {});
      let count = 0;
      sheet.editable.forEach(exam => {
        const key = markKey(exam, sheet.cls, sheet.key);
        const record = { ...(all[key] || {}) };   // keeps learners who are not on this sheet (e.g. other streams)
        sheet.students.forEach(s => {
          const v = parseMark(sheet.values[s.id][exam]);
          if (v === null) delete record[s.id];
          else { record[s.id] = v; count++; }
        });
        all[key] = record;
      });
      const map = load("initials", {});
      if (typed) sheet.students.forEach(s => { map[initialsKey(sheet.cls, s.stream, sheet.key)] = typed; });
      pinTermExams();
      if (!save("marks", all) || !save("initials", map)) return false;
      if (sheet.alevel) setPaperCount(sheet.cls, sheet.subject, paperCount(sheet.cls, sheet.subject));
      initials.value = typed;
      initialsTouched = false;
      dirty = false;
      sheet.original = clone(sheet.values);
      $("mkStatus").textContent = `Saved ${count} mark(s).`;
      toast(`${count} mark(s) saved for ${sheet.subject}.`, "success");
      return true;
    }

    const confirmDiscard = () => askConfirm({ title: "Discard unsaved marks?", icon: "warning", tone: "danger", confirmText: "Discard", cancelText: "Keep editing", message: "You have marks on this sheet that are not saved yet." });

    async function changeSelection(select) {
      if (dirty && !await confirmDiscard()) {
        selectors.forEach((s, i) => { s.value = previous[i]; });
        return;
      }
      dirty = false;
      if (select === clsSel) fillClassFields();
      if (select === subSel) fillPaperFields();
      // Initials belong to a class, stream, subject and paper.
      if (select !== examSel) { initials.value = ""; initialsTouched = false; }
      previous = selectors.map(s => s.value);
      draw();
    }

    selectors.forEach(select => select.addEventListener("change", () => changeSelection(select)));

    papersSel.addEventListener("change", async () => {
      const cls = clsSel.value, sub = subSel.value, n = Number(papersSel.value), old = paperCount(cls, sub);
      if (dirty && !await confirmDiscard()) { papersSel.value = String(old); return; }
      if (n < old) {
        const all = load("marks", {});
        const used = examList().some(e => Array.from({ length: old - n }, (_, i) => paperKey(sub, n + i + 1))
          .some(k => Object.keys(all[markKey(e, cls, k)] || {}).length));
        if (used && !await askConfirm({ title: `Reduce to ${n} paper(s)?`, tone: "danger", icon: "warning", confirmText: "Reduce",
          message: "Marks already entered for the removed paper(s) will no longer count or appear on reports." })) { papersSel.value = String(old); return; }
      }
      dirty = false;
      setPaperCount(cls, sub, n);
      fillPaperFields(Number(paperSel.value));
      previous = selectors.map(s => s.value);
      initials.value = ""; initialsTouched = false;
      draw();
    });

    initials.addEventListener("input", () => { initialsTouched = true; updateLock(); });

    area.addEventListener("input", event => {
      const el = event.target;
      if (!el.classList.contains("mark-input") || !sheet) return;
      const id = el.closest("tr").dataset.id;
      sheet.values[id][el.dataset.exam] = el.value.trim();
      el.classList.toggle("invalid", Number.isNaN(parseMark(el.value)));
      dirty = JSON.stringify(sheet.values) !== JSON.stringify(sheet.original);
      $("mkStatus").textContent = dirty ? "Unsaved changes." : "No changes.";
      updateRow(id);
      updateFoot();
    });
    area.addEventListener("keydown", event => {
      const el = event.target;
      if (!el.classList.contains("mark-input") || !["Enter", "ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      const step = event.key === "ArrowUp" || (event.key === "Enter" && event.shiftKey) ? -1 : 1;
      const next = area.querySelector(`.mark-input[data-col="${el.dataset.col}"][data-row="${Number(el.dataset.row) + step}"]`);
      if (next) { next.focus(); next.select(); }
    });
    area.addEventListener("click", event => { if (event.target.closest("#mkSave")) save_(); });

    $("mkExamForm").addEventListener("submit", async event => {
      event.preventDefault();
      const input = $("mkExamName");
      const name = input.value.trim().replace(/\s+/g, " ");
      const list = examList();
      if (!name) return toast("Type the name of the examination first.", "warning");
      if (/[|#]/.test(name)) return toast("The name cannot contain | or #.", "warning");
      if (list.some(e => e.toLowerCase() === name.toLowerCase())) return toast("That examination already exists.", "warning");
      if (list.length >= 8) return toast("A report card fits at most 8 examinations. Delete one first.", "warning");
      if (dirty && !await confirmDiscard()) return;
      if (!saveExamList([...list, name])) return;
      input.value = "";
      drawExams(); previous = selectors.map(s => s.value); draw();
      toast(`${name} created.`, "success");
    });

    $("mkExamChips").addEventListener("click", async event => {
      const del = event.target.closest("[data-del-exam]");
      if (!del) return;
      const name = del.dataset.delExam;
      const prefix = `${termTag()}|${name}|`;
      const count = Object.entries(load("marks", {})).filter(([k]) => k.startsWith(prefix)).reduce((n, [, v]) => n + Object.keys(v).length, 0);
      if (!await askConfirm({ title: `Delete ${name}?`, tone: "danger", icon: "delete", confirmText: "Delete examination",
        message: `${name} will be removed from ${termTag()} and from report cards.${count ? `\n\n${count} mark(s) entered for it will be permanently deleted.` : ""}${dirty ? "\n\nUnsaved marks on the sheet will also be lost." : ""}` })) return;
      if (!saveExamList(examList().filter(e => e !== name))) return;
      const all = load("marks", {});
      Object.keys(all).filter(k => k.startsWith(prefix)).forEach(k => delete all[k]);
      save("marks", all);
      dirty = false;
      drawExams(); previous = selectors.map(s => s.value); draw();
      toast(`${name} deleted.`, "success");
    });

    bindColumnsPanel(() => {
      if (!sheet) return;
      sheet.cols = reportCols();
      render();
    });

    drawExams();
    draw();
  };

  /* ---------- RESULTS (shared calculation) ---------- */
  // A subsidiary is passed with a distinction or credit (D1–C6) and earns 1 point.
  function aLevelResult(subject, paperMeans) {
    const complete = paperMeans.every(v => v !== null);
    const got = paperMeans.filter(v => v !== null);
    const avg = got.length ? Math.round(mean(got)) : null;
    if (!complete) return { complete, avg, grade: got.length ? "X" : "—", points: 0 };
    if (A_LEVEL_SUBSIDIARY.includes(subject)) {
      const numeric = gradeFor(avg);
      const pass = !!numeric && Number(numeric.points) <= 6;
      return { complete, avg, grade: numeric ? (pass ? "O" : "F") : "—", points: pass ? 1 : 0 };
    }
    const g = aGradeFor(avg);
    return { complete, avg, grade: g?.grade ?? "—", points: Number(g?.points) || 0 };
  }

  /* Works out every learner's subjects, totals and position from the chosen examinations. */
  function classResults(cls, exams, { positionBy = "stream" } = {}) {
    const names = [].concat(exams);
    const all = load("marks", {});
    const initialsMap = load("initials", {});
    const alevel = isALevel(cls);
    const offered = classSubjects(cls);

    const rows = activeStudents(cls).map(s => {
      const own = s.subjects || [];
      const candidates = [...new Set([...offered, ...own])].filter(sub => !own.length || own.includes(sub));
      let subjects = candidates.map(name => {
        const papers = Array.from({ length: paperCount(cls, name) }, (_, i) => {
          const key = paperKey(name, i + 1);
          const marks = names.map(e => { const v = all[markKey(e, cls, key)]?.[s.id]; return v === undefined || v === null || v === "" ? null : Number(v); });
          const exact = mean(marks.filter(m => m !== null));
          return { number: i + 1, marks, exact, avg: exact === null ? null : Math.round(exact),
            initials: initialsMap[initialsKey(cls, s.stream, key)] || "" };
        });
        const sat = papers.some(p => p.avg !== null);
        if (!alevel) return { name, papers, sat, avg: papers[0].avg };
        return { name, papers, sat, subsidiary: A_LEVEL_SUBSIDIARY.includes(name), ...aLevelResult(name, papers.map(p => p.exact)) };
      });
      const count = subjects.filter(x => x.sat).length;
      // A'Level lists every subject the learner takes; O'Level lists the subjects with marks.
      subjects = alevel && own.length ? subjects : subjects.filter(x => x.sat);
      if (alevel) subjects.sort((a, b) => Number(a.subsidiary) - Number(b.subsidiary));
      const scored = subjects.filter(x => x.sat && x.avg !== null && (!alevel || x.complete));
      const total = scored.reduce((sum, x) => sum + x.avg, 0);
      const avg = scored.length ? total / scored.length : null;
      const agg = !alevel && scored.length ? scored.reduce((sum, x) => sum + (Number(gradeFor(x.avg)?.points) || 0), 0) : null;
      const points = alevel && count ? subjects.reduce((sum, x) => sum + (x.points || 0), 0) : null;
      return { s, subjects, total, avg, agg, points, count, pos: null, outOf: 0 };
    });

    const groups = new Map();
    rows.filter(r => r.count).forEach(r => {
      const g = positionBy === "stream" ? r.s.stream || "" : "";
      (groups.get(g) || groups.set(g, []).get(g)).push(r);
    });
    const score = (a, b) => (alevel ? b.points - a.points : 0) || b.total - a.total;
    groups.forEach(list => {
      list.sort(score);
      list.forEach((r, i) => { r.pos = i > 0 && score(r, list[i - 1]) === 0 ? list[i - 1].pos : i + 1; r.outOf = list.length; });
    });
    rows.sort((a, b) => score(a, b) * (a.count && b.count ? 1 : 0) || Number(!a.count) - Number(!b.count) || byName(a.s, b.s));
    const used = new Set(rows.flatMap(r => r.subjects.filter(x => x.sat).map(x => x.name)));
    return { alevel, exams: names, subjects: offered.filter(x => used.has(x)).concat([...used].filter(x => !offered.includes(x))), rows, ranked: rows.filter(r => r.count).length };
  }

  pages.results = () => {
    const exams = examList();
    content.innerHTML = `${heading("View Results", `Class performance for ${termTag()}.`)}
      <section class="content-card">
        <div class="toolbar">
          <label class="inline-field"><span>Class</span><select id="rsClass">${opts(CLASSES, "", "Select class")}</select></label>
          <label class="inline-field"><span>Examination</span><select id="rsExam">${opts(exams, "", "All examinations (average)")}</select></label>
          <span class="grow"></span>
          ${btn("Export CSV", "download", "btn-light", 'id="rsExport"')}${btn("Print", "print", "btn-light", 'id="rsPrint"')}
        </div>
        <div id="rsArea"><p class="muted pad">Choose a class to view results.</p></div>
      </section>`;
    const clsSel = document.getElementById("rsClass");
    const examSel = document.getElementById("rsExam");
    const area = document.getElementById("rsArea");
    let result = null;
    const cell = (r, name) => r.subjects.find(x => x.name === name && x.sat);
    const gradeOf = x => (result.alevel ? x.grade : competencyFor(x.avg)?.grade || "");
    const label = () => examSel.value || "All examinations";

    function draw() {
      result = null;
      if (!clsSel.value) { area.innerHTML = `<p class="muted pad">Choose a class to view results.</p>`; return; }
      if (!exams.length) { area.innerHTML = `<p class="muted pad">Create an examination under Enter Marks first.</p>`; return; }
      result = classResults(clsSel.value, examSel.value ? [examSel.value] : exams, { positionBy: "class" });
      if (!result.rows.length) { area.innerHTML = `<p class="muted pad">There are no active students in ${esc(clsSel.value)}.</p>`; return; }
      area.innerHTML = `<div class="results-print"><h2 class="print-only">${esc(schoolName())} — ${esc(clsSel.value)} ${esc(label())} Results (${esc(termTag())})</h2>
        <div class="table-wrap"><table class="data-table results-table"><thead><tr><th>Pos.</th><th>Name</th>
          ${result.subjects.map(s => `<th title="${esc(s)}">${esc(s.length > 10 ? s.slice(0, 9) + "…" : s)}</th>`).join("")}
          <th>Total</th><th>Average</th><th>${result.alevel ? "Points" : "Agg."}</th></tr></thead><tbody>
          ${result.rows.map(r => `<tr><td>${r.pos ?? "—"}</td><td><strong>${esc(r.s.name)}</strong></td>
            ${result.subjects.map(sub => { const x = cell(r, sub); return `<td>${x ? `${x.avg ?? "—"} <small class="muted">${esc(gradeOf(x))}</small>` : '<span class="muted">—</span>'}</td>`; }).join("")}
            <td><strong>${r.count ? r.total : "—"}</strong></td><td>${r.avg === null ? "—" : r.avg.toFixed(1)}</td><td>${(result.alevel ? r.points : r.agg) ?? "—"}</td></tr>`).join("")}
        </tbody></table></div>
        <p class="muted small pad">${result.ranked} of ${result.rows.length} students have marks. Enter marks under Assessments → Enter Marks.</p></div>`;
    }

    clsSel.addEventListener("change", draw);
    examSel.addEventListener("change", draw);
    document.getElementById("rsExport").addEventListener("click", () => {
      if (!result || !result.rows.length) return toast("Choose a class with students first.");
      exportCSV(`results-${clsSel.value}-${label()}.csv`.replace(/\s+/g, "-"),
        ["Position", "Learner's ID", "Name", ...result.subjects, "Total", "Average", result.alevel ? "Points" : "Aggregate"],
        result.rows.map(r => [r.pos ?? "", r.s.admNo, r.s.name, ...result.subjects.map(sub => cell(r, sub)?.avg ?? ""), r.count ? r.total : "", r.avg === null ? "" : r.avg.toFixed(1), (result.alevel ? r.points : r.agg) ?? ""]));
    });
    document.getElementById("rsPrint").addEventListener("click", () => {
      const el = area.querySelector(".results-print");
      el ? printArea(el) : toast("Choose a class first.");
    });
  };

  /* =====================================================================
     STUDENT PROFILE
  ===================================================================== */
  function loadJsPDF() {
    if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      s.onload = () => (window.jspdf?.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error("The PDF tool did not load correctly.")));
      s.onerror = () => reject(new Error("The PDF tool could not be loaded. Check your internet connection and try again."));
      document.head.appendChild(s);
    });
  }
  function studentSummary(s) {
    const expected = expectedFee(s), paid = paidThisTerm(s.id);
    const results = examList().map(exam => {
      try {
        const r = classResults(s.class, [exam], { positionBy: "class" }), row = r.rows.find(x => x.s.id === s.id);
        return { exam, avg: row && row.avg !== null ? row.avg : null, agg: (r.alevel ? row?.points : row?.agg) ?? null, pos: row?.pos ?? null, ranked: r.ranked, count: row?.count || 0 };
      } catch { return { exam, avg: null, agg: null, pos: null, ranked: 0, count: 0 }; }
    });
    return { expected, paid, balance: Math.max(0, expected - paid), results, subjects: (s.subjects && s.subjects.length ? s.subjects : classSubjects(s.class)) };
  }

  async function downloadProfilePDF(s) {
    const JsPDF = await loadJsPDF();
    const sum = studentSummary(s), st = settings(), t = termInfo();
    const doc = new JsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const M = 12, W = 210 - 2 * M; let y = M;
    const fmt = d => (/^data:image\/png/.test(d) ? "PNG" : /^data:image\/webp/.test(d) ? "WEBP" : "JPEG");
    const put = (d, x, yy, w, h) => { try { doc.addImage(d, fmt(d), x, yy, w, h); return true; } catch { return false; } };
    const gap = need => { if (y + need > 284) { doc.addPage(); y = M; } };

    const logo = getRaw(logoKey);
    if (logo) put(logo, M, y, 24, 24);
    doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(31, 111, 178).text(schoolName().toUpperCase(), 105, y + 7, { align: "center" });
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(60, 70, 85);
    [st.address, [st.phone, st.phone2].filter(Boolean).join(" / "), [st.email, st.website].filter(Boolean).join("  ·  ")].filter(Boolean)
      .forEach((line, i) => doc.text(line, 105, y + 12 + i * 4.5, { align: "center" }));
    y += 27;
    doc.setDrawColor(31, 111, 178).setLineWidth(0.6).line(M, y, M + W, y); y += 6;
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(20, 30, 50).text("STUDENT PROFILE", 105, y, { align: "center" }); y += 7;

    // Identity block
    const hasPhoto = s.photo && put(s.photo, M, y, 30, 38);
    if (!hasPhoto) { doc.setFillColor(238, 242, 247).rect(M, y, 30, 38, "F"); doc.setFontSize(9).setTextColor(130, 140, 155).text("No photo", M + 15, y + 20, { align: "center" }); }
    doc.setFont("helvetica", "bold").setFontSize(15).setTextColor(20, 30, 50).text(String(s.name || ""), M + 36, y + 8);
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60, 70, 85);
    [["Learner's ID", s.admNo], ["Class", classLabel(s) + (s.combination ? ` (${s.combination})` : "")], ["Study status", statusLabel(s.status)], ["Term", `${t.term} ${t.year}`]]
      .forEach(([k, v], i) => { doc.setFont("helvetica", "bold").text(k + ":", M + 36, y + 16 + i * 6); doc.setFont("helvetica", "normal").text(String(v || "—"), M + 66, y + 16 + i * 6); });
    y += 44;

    const section = title => { gap(14); doc.setFillColor(31, 111, 178).rect(M, y, W, 6.5, "F"); doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(255, 255, 255).text(title.toUpperCase(), M + 2, y + 4.6); y += 9.5; };
    const pairs = (list, cols = 2) => {
      const cw = W / cols;
      for (let i = 0; i < list.length; i += cols) {
        const row = list.slice(i, i + cols);
        const lines = row.map(([, v]) => doc.setFont("helvetica", "normal").setFontSize(10).splitTextToSize(String(v || "—"), cw - 4));
        const h = Math.max(...lines.map(l => l.length)) * 4.6 + 5; gap(h);
        row.forEach(([k], j) => {
          doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(110, 120, 135).text(k.toUpperCase(), M + 2 + j * cw, y);
          doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(20, 30, 50).text(lines[j], M + 2 + j * cw, y + 4.4);
        });
        y += h; doc.setDrawColor(225, 230, 238).setLineWidth(0.2).line(M, y - 2, M + W, y - 2);
      }
      y += 2;
    };
    section("Student details");
    pairs([["Learner identification no. (LIN)", s.lin], ["Gender", s.gender], ["House", s.house], ["Stream", s.stream], ["Previous school", s.previousSchool], ["Admitted on", s.admittedOn ? fmtDate(s.admittedOn) : ""]]);
    section("Parent / guardian");
    pairs([["Name", s.guardianName], ["Relationship", s.relationship], ["Phone", s.guardianPhone], ["Email", s.guardianEmail], ["Occupation", s.occupation], ["Home address", s.address]]);
    section("Subjects");
    pairs([["Subjects offered", sum.subjects.join(", ")]], 1);
    section(`School fees · ${termTag()}`);
    pairs([["Fees payable", money(sum.expected)], ["Paid", money(sum.paid)], ["Balance", money(sum.balance)]], 3);
    section("Assessment summary");
    const cols = [["Exam", 40], ["Average", 40], [isALevel(s.class) ? "Points" : "Aggregate", 40], ["Position", W - 120]];
    gap(10); doc.setFillColor(238, 242, 247).rect(M, y - 1, W, 6.5, "F");
    let x = M + 2; doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(60, 70, 85);
    cols.forEach(([c, w]) => { doc.text(c, x, y + 3.4); x += w; }); y += 7.5;
    sum.results.forEach(r => {
      gap(7); x = M + 2; doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(20, 30, 50);
      [r.exam, r.avg === null ? "—" : r.avg.toFixed(1), r.agg ?? "—", r.pos ? `${r.pos} out of ${r.ranked}` : "—"].forEach((v, i) => { doc.text(String(v), x, y + 3); x += cols[i][1]; });
      y += 6.5; doc.setDrawColor(225, 230, 238).setLineWidth(0.2).line(M, y - 1.5, M + W, y - 1.5);
    });
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p); doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(130, 140, 155);
      doc.text(`Generated on ${fmtDate(todayISO())} · ${schoolName()}`, M, 291); doc.text(`Page ${p} of ${pages}`, 210 - M, 291, { align: "right" });
    }
    doc.save(`${String(s.name || "student").replace(/[^\w]+/g, "-")}-profile.pdf`);
  }

  pages["student-profile"] = (params = {}) => {
    content.innerHTML = `${heading("Student Profile", "Search a student to see their full profile, download it as a PDF or view their report card.")}
      <div class="page-stack">
        <section class="content-card">
          <div class="toolbar">
            <input type="search" id="spSearch" class="table-search grow" placeholder="Search by name, learner's ID, LIN or guardian phone" aria-label="Search students" autocomplete="off">
            <select id="spClass" aria-label="Filter by class">${opts(CLASSES, "", "All classes")}</select>
          </div>
          <div id="spResults" class="sp-results"></div>
        </section>
        <div id="spProfile"></div>
      </div>`;
    const search = document.getElementById("spSearch"), cls = document.getElementById("spClass");
    const results = document.getElementById("spResults"), area = document.getElementById("spProfile");
    let currentId = null;

    function drawResults() {
      const q = search.value.trim().toLowerCase();
      if (!q && !cls.value) { results.innerHTML = `<p class="muted small pad-t">Type a name, Learner's ID, LIN or guardian phone, or choose a class.</p>`; return; }
      const list = activeStudents(cls.value).filter(s => !q || [s.name, s.admNo, s.lin, s.guardianPhone, s.guardianName].some(v => String(v || "").toLowerCase().includes(q)));
      results.innerHTML = list.length ? list.slice(0, 12).map(s => `<button type="button" class="sp-result${s.id === currentId ? " active" : ""}" data-id="${s.id}">${avatarHTML(s)}
          <span><strong>${esc(s.name)}</strong><small>${esc(s.admNo)} · ${esc(classLabel(s))}</small></span></button>`).join("") + (list.length > 12 ? `<p class="muted small pad-t">Showing 12 of ${list.length}. Type more to narrow down.</p>` : "")
        : `<p class="muted pad-t">No student matches your search.</p>`;
    }

    function showProfile(id) {
      const s = findStudent(id);
      if (!s) { area.innerHTML = ""; return; }
      currentId = id; drawResults();
      const sum = studentSummary(s);
      const row = (k, v) => `<div class="sp-row"><span>${esc(k)}</span><strong>${esc(v || "—")}</strong></div>`;
      area.innerHTML = `
        <section class="content-card sp-hero">
          <div class="sp-photo">${s.photo ? `<img src="${s.photo}" alt="Photo of ${esc(s.name)}">` : `<span class="material-symbols-outlined">person</span>`}</div>
          <div class="sp-hero-text"><h2>${esc(s.name)}</h2><p>${esc(s.admNo)}</p>
            <div><span class="badge badge-blue">${esc(classLabel(s))}</span> <span class="badge ${s.status === "boarder" ? "badge-blue" : "badge-grey"}">${esc(statusLabel(s.status))}</span>
            ${s.combination ? `<span class="badge badge-green">${esc(s.combination)}</span>` : ""}${s.house ? ` <span class="badge badge-grey">${esc(s.house)}</span>` : ""}</div></div>
          <div class="sp-actions">
            ${btn("Download PDF", "picture_as_pdf", "btn-primary", 'id="spPdf"')}
            ${btn("Print", "print", "btn-light", 'id="spPrint"')}
            <label class="btn btn-light" for="spPhoto">${icon("photo_camera")}<span>${s.photo ? "Update photo" : "Add photo"}</span></label><input type="file" id="spPhoto" accept="image/*" hidden>
            ${btn("Edit details", "edit", "btn-light", `data-page="students-update" data-id="${s.id}"`)}
          </div>
        </section>
        <div id="spPrintArea">
          <div class="sp-grid">
            ${card("Student details", row("Learner's ID", s.admNo) + row("LIN", s.lin) + row("Gender", s.gender) + row("Class", classLabel(s)) + row("Study status", statusLabel(s.status)) + row("House", s.house) + row("Previous school", s.previousSchool) + row("Admitted on", s.admittedOn ? fmtDate(s.admittedOn) : ""))}
            ${card("Parent / guardian", row("Name", s.guardianName) + row("Relationship", s.relationship) + row("Phone", s.guardianPhone) + row("Email", s.guardianEmail) + row("Occupation", s.occupation) + row("Home address", s.address))}
            ${card(`School fees · ${termTag()}`, row("Fees payable", money(sum.expected)) + row("Paid", money(sum.paid)) + `<div class="sp-row"><span>Balance</span><strong class="${sum.balance ? "text-red" : "text-green"}">${money(sum.balance)}</strong></div>`)}
            ${card("Subjects", `<div class="sp-chips">${sum.subjects.length ? sum.subjects.map(x => `<span class="badge badge-grey">${esc(x)}</span>`).join("") : '<span class="muted">No subjects selected yet.</span>'}</div>`)}
          </div>
          ${card("Assessment summary", `<div class="table-wrap"><table class="data-table"><thead><tr><th>Exam</th><th>Average</th><th>${isALevel(s.class) ? "Points" : "Aggregate"}</th><th>Position</th></tr></thead><tbody>
            ${sum.results.map(r => `<tr><td>${esc(r.exam)}</td><td>${r.avg === null ? "—" : r.avg.toFixed(1)}</td><td>${r.agg ?? "—"}</td><td>${r.pos ? `${r.pos} out of ${r.ranked}` : "—"}</td></tr>`).join("")}</tbody></table></div>`)}
        </div>
        ${card("Report card", `${examPicker("spExams", examList(), examList())}
            <div class="form-actions">${btn("View report card", "description", "btn-primary", 'id="spReportBtn"')}${btn("Download report PDF", "picture_as_pdf", "btn-primary", 'id="spReportPdf"')}${btn("Print report card", "print", "btn-light", 'id="spReportPrint"')}</div><div id="spReport" class="report-area"></div>`)}`;

      bindExamPicker("spExams", () => { document.getElementById("spReport").innerHTML = ""; });
      const studentReport = async () => {
        const chosen = pickedExams("spExams");
        if (!chosen.length) { toast("Select at least one examination.", "warning"); return null; }
        const { models } = await buildReports(s.class, chosen, { studentId: s.id });
        if (!models.length) { document.getElementById("spReport").innerHTML = ""; toast(`No marks have been entered for ${s.name} in the chosen examination(s).`, "warning"); return null; }
        const layouts = models.map(layoutReport);
        document.getElementById("spReport").innerHTML = layouts.map(reportSVG).join("");
        return layouts;
      };
      document.getElementById("spPdf").addEventListener("click", async () => {
        const b = document.getElementById("spPdf"); b.disabled = true;
        try { await downloadProfilePDF(s); toast("Profile PDF downloaded."); }
        catch (err) { toast(err.message, "error"); }
        b.disabled = false;
      });
      document.getElementById("spPrint").addEventListener("click", () => printArea(document.getElementById("spPrintArea")));
      document.getElementById("spPhoto").addEventListener("change", async e => {
        const f = e.target.files[0]; if (!f) return;
        try { const photo = await imageToDataURL(f); if (save("students", allStudents().map(x => (x.id === id ? { ...x, photo } : x)))) { toast("Photo updated."); showProfile(id); } }
        catch (err) { toast(err.message, "error"); }
      });
      document.getElementById("spReportBtn").addEventListener("click", studentReport);
      document.getElementById("spReportPdf").addEventListener("click", async () => {
        const layouts = await studentReport();
        if (layouts) { savePDF(layouts, `${s.name}-report-${termTag()}`); toast("Report PDF downloaded.", "success"); }
      });
      document.getElementById("spReportPrint").addEventListener("click", async () => {
        const layouts = await studentReport();
        if (layouts) printReports(layouts);
      });
      area.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    [search, cls].forEach(el => el.addEventListener("input", drawResults));
    results.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) showProfile(b.dataset.id); });
    drawResults();
    if (params.id) showProfile(params.id);
  };

  /* =====================================================================
     REPORT CARDS — A4 portrait, narrow (12.7 mm) margins.
     Each card is laid out once as a list of shapes, then drawn as SVG
     (preview and print) or written into a PDF, so all three always match.
     The drawing area is 960 units wide (= 184.6 mm).
  ===================================================================== */
  const PAGE = { w: 210, h: 297, margin: 12.7, units: 960 };
  PAGE.unit = (PAGE.w - 2 * PAGE.margin) / PAGE.units;                 // mm per unit
  PAGE.height = Math.floor((PAGE.h - 2 * PAGE.margin) / PAGE.unit);    // usable height in units

  const INK = { navy: "#0e1377", blue: "#003caa", head: "#0a3f9e", text: "#0b1438", green: "#04830f",
    greenLine: "#3f9150", blueLine: "#23467c", pale: "#a9d4fb", line: "#0050b4", white: "#ffffff" };

  // Character widths (per 1000) of the standard PDF fonts, ASCII 32–126.
  const widthTable = s => s.split(" ").map(Number);
  const FONT_WIDTHS = {
    r: widthTable("278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584"),
    b: widthTable("278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584"),
    // Times Italic: only used for the fixed "invalid without School Stamp" line.
    t: widthTable("250 333 420 500 500 833 778 214 333 333 500 675 250 333 250 278 500 500 500 500 500 500 500 500 500 500 333 333 675 675 675 500 920 611 611 667 722 611 611 722 722 333 444 667 556 833 667 722 611 722 611 500 556 722 611 833 611 556 556 389 278 389 422 500 333 500 500 444 500 444 278 500 500 278 278 444 278 722 500 500 500 500 389 389 278 500 444 667 444 444 389 400 275 400 541")
  };
  const WIN_ANSI = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151 };
  const cleanText = s => Array.from(String(s ?? "").replace(/[\t\r\n]+/g, " ")).map(c => {
    const n = c.codePointAt(0);
    if ((n >= 32 && n <= 126) || (n >= 160 && n <= 255) || WIN_ANSI[c]) return c;
    const base = c.normalize("NFD")[0];
    return base.charCodeAt(0) >= 32 && base.charCodeAt(0) <= 126 ? base : "?";
  }).join("");
  const fontWidths = f => FONT_WIDTHS[f === "ti" ? "t" : f.startsWith("b") ? "b" : "r"];
  // Widths of the punctuation outside ASCII: [regular, bold].
  const MARK_WIDTHS = { "‘": [222, 278], "’": [222, 278], "“": [333, 500], "”": [333, 500], "·": [278, 278], "•": [350, 350], "–": [556, 556], "—": [1000, 1000], "…": [1000, 1000] };
  function textWidth(s, size, font = "r") {
    const roboto = reportFonts?.[robotoKey(font)];
    if (roboto) {
      let total = 0;
      for (const c of s) total += roboto.widths[(WIN_ANSI[c] || c.charCodeAt(0)) - 32] ?? roboto.widths[0];
      return total * size / 1000;
    }
    const table = fontWidths(font);
    let total = 0;
    for (const c of s) {
      let n = c.charCodeAt(0);
      if (n > 126) n = c.normalize("NFD").charCodeAt(0);
      total += MARK_WIDTHS[c]?.[font.startsWith("b") ? 1 : 0] ?? table[n - 32] ?? 556;
    }
    return total * size / 1000;
  }

  /* ---- Roboto (the app's display font) for report cards and their PDFs ---- */
  // Loaded once from the font CDN; if it cannot be fetched (offline), cards fall back to Helvetica.
  const ROBOTO_FILES = { r: "400-normal", b: "700-normal", i: "400-italic", bi: "700-italic" };
  const ROBOTO_NAMES = { r: "Roboto-Regular", b: "Roboto-Bold", i: "Roboto-Italic", bi: "Roboto-BoldItalic" };
  const robotoKey = f => (f === "ti" ? "i" : ROBOTO_FILES[f] ? f : "r");
  let reportFonts = null, reportFontsLoading = null;

  // Reads the metrics a PDF needs from a TrueType file; widths are per 1000 for WinAnsi codes 32–255.
  function parseTTF(buf) {
    const d = new DataView(buf), tables = {};
    for (let i = 0, n = d.getUint16(4); i < n; i++) {
      const o = 12 + i * 16;
      tables[String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3))] = d.getUint32(o + 8);
    }
    const k = 1000 / d.getUint16(tables.head + 18);
    const bbox = [36, 38, 40, 42].map(o => Math.round(d.getInt16(tables.head + o) * k));
    const hhea = tables.hhea, metrics = d.getUint16(hhea + 34);
    const advance = g => d.getUint16(tables.hmtx + 4 * Math.min(g, metrics - 1));
    let sub = 0;
    for (let i = 0, n = d.getUint16(tables.cmap + 2); i < n; i++) {
      const rec = tables.cmap + 4 + i * 8, at = tables.cmap + d.getUint32(rec + 4);
      if (d.getUint16(at) === 4 && (!sub || d.getUint16(rec) === 3)) sub = at;
    }
    const seg = d.getUint16(sub + 6), ends = sub + 14, starts = ends + seg + 2, deltas = starts + seg, ranges = deltas + seg;
    const glyph = u => {
      for (let i = 0; i < seg; i += 2) {
        if (d.getUint16(ends + i) < u) continue;
        const first = d.getUint16(starts + i);
        if (first > u) return 0;
        const ro = d.getUint16(ranges + i);
        if (!ro) return (u + d.getInt16(deltas + i)) & 0xffff;
        const g = d.getUint16(ranges + i + ro + 2 * (u - first));
        return g ? (g + d.getInt16(deltas + i)) & 0xffff : 0;
      }
      return 0;
    };
    const fromWin = Object.fromEntries(Object.entries(WIN_ANSI).map(([c, n]) => [n, c.codePointAt(0)]));
    const widths = [];
    for (let c = 32; c <= 255; c++) {
      const u = c >= 128 && c < 160 ? fromWin[c] : c;
      widths.push(Math.round(advance(u ? glyph(u) : 0) * k));
    }
    const os2 = tables["OS/2"];
    const ascent = Math.round(d.getInt16(hhea + 4) * k), descent = Math.round(d.getInt16(hhea + 6) * k);
    const capHeight = os2 && d.getUint16(os2) >= 2 ? Math.round(d.getInt16(os2 + 88) * k) : Math.round(ascent * 0.7);
    return { bytes: new Uint8Array(buf), widths, ascent, descent, bbox, capHeight };
  }

  function loadReportFonts() {
    if (reportFonts) return Promise.resolve(reportFonts);
    if (!reportFontsLoading) {
      reportFontsLoading = Promise.all(Object.entries(ROBOTO_FILES).map(async ([key, file]) => {
        const res = await fetch(`https://cdn.jsdelivr.net/fontsource/fonts/roboto@latest/latin-${file}.ttf`);
        if (!res.ok) throw new Error("font");
        return [key, parseTTF(await res.arrayBuffer())];
      })).then(list => (reportFonts = Object.fromEntries(list))).catch(() => { reportFontsLoading = null; return null; });
    }
    return reportFontsLoading;
  }

  function createSheet() {
    const shapes = [];
    const S = {
      shapes,
      rect: (x, y, w, h, o = {}) => shapes.push({ t: "rect", x, y, w, h, ...o }),
      line: (x1, y1, x2, y2, o = {}) => shapes.push({ t: "line", x1, y1, x2, y2, stroke: INK.blueLine, sw: 1, ...o }),
      circle: (cx, cy, r, o = {}) => shapes.push({ t: "circle", cx, cy, r, ...o }),
      image: (img, x, y, w, h, cover) => {
        const k = (cover ? Math.max : Math.min)(w / img.w, h / img.h);
        const iw = img.w * k, ih = img.h * k;
        shapes.push({ t: "image", img, x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, clip: cover ? { x, y, w, h } : null });
      },
      // Writes one line, shrinking (then trimming) it so that it never leaves maxW.
      text: (x, y, value, o = {}) => {
        let s = cleanText(value);
        if (!s) return 0;
        const font = o.font || "r";
        let size = o.size || 18;
        if (o.maxW) {
          const w = textWidth(s, size, font);
          if (w > o.maxW) size = Math.max(o.minSize || size * 0.62, size * o.maxW / w);
          if (textWidth(s, size, font) > o.maxW + 0.01) {
            while (s.length > 1 && textWidth(s + "…", size, font) > o.maxW) s = s.slice(0, -1);
            s += "…";
          }
        }
        const w = textWidth(s, size, font);
        const left = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
        shapes.push({ t: "text", x: left, y, s, size, font, fill: o.fill || INK.text, w });
        if (o.underline) shapes.push({ t: "line", x1: left, y1: y + size * 0.17, x2: left + w, y2: y + size * 0.17, stroke: o.fill || INK.text, sw: Math.max(1, size * 0.06) });
        return w;
      },
      // Text inside a table cell, vertically centred.
      cell: (x, y, w, h, value, o = {}) => {
        const size = o.size || 18, pad = o.pad ?? 8;
        const align = o.align || "center";
        const tx = align === "center" ? x + w / 2 : align === "right" ? x + w - pad : x + pad;
        return S.text(tx, y + h / 2 + size * 0.35, value, { ...o, size, align, maxW: w - pad * (align === "center" ? 1 : 2) });
      },
      // A row of bordered cells. cols = [[x, width], ...]
      grid: (y, h, cols, o = {}) => cols.forEach(([x, w]) => S.rect(x, y, w, h, { fill: o.fill, stroke: o.stroke || INK.blueLine, sw: 1 }))
    };
    return S;
  }

  function wrapText(value, maxW, size, font = "r") {
    const lines = [];
    let line = "";
    cleanText(value).split(/ +/).filter(Boolean).forEach(word => {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next, size, font) > maxW) { lines.push(line); line = word; }
      else line = next;
    });
    if (line) lines.push(line);
    return lines;
  }

  // Column heading: long examination names go onto two lines.
  function headCell(S, c, y, left) {
    S.rect(c.x, y, c.w, 38, { fill: INK.head, stroke: INK.white, sw: 0.7 });
    const o = { size: 18, minSize: 10, font: "b", fill: INK.white, align: left ? "left" : "center", pad: left ? 10 : 5 };
    const lines = wrapText(c.head, c.w - 10, 14, "b");
    if (textWidth(c.head, 15, "b") <= c.w - 10 || lines.length < 2) return S.cell(c.x, y, c.w, 38, c.head, o);
    [lines[0], lines.slice(1).join(" ")].forEach((line, i) => S.cell(c.x, y + 2 + i * 17, c.w, 17, line, { ...o, size: 14 }));
  }

  // Shares the table width between the fixed columns and n examination columns.
  function fitColumns(fixed, n, examMax) {
    const used = () => fixed.reduce((a, c) => a + c.w, 0);
    const examMin = 58;
    let examW = (TABLE_W - used()) / n;
    if (examW < examMin) {
      const room = fixed.reduce((a, c) => a + c.w - c.min, 0);
      const k = Math.min(1, (examMin - examW) * n / room);
      fixed.forEach(c => { c.w -= (c.w - c.min) * k; });
      examW = (TABLE_W - used()) / n;
    }
    if (examW > examMax) {
      const spare = (examW - examMax) * n;
      const wide = fixed.filter(c => c.key === "subject" || c.key === "desc");
      wide.forEach(c => { c.w += spare / wide.length; });
      examW = examMax;
    }
    return examW;
  }

  const ordinalSuffix = n => (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const columnsFrom = (x, widths) => widths.map(w => { const c = [x, w]; x += w; return c; });
  const TABLE_X = 11, TABLE_W = 937;

  const HEADER_END = 261;                 // first free row below the report title
  /* ---- page header: logo, school details, photo, banner ---- */
  function drawHeader(S, m) {
    if (m.logo) S.image(m.logo, 12, 24, 172, 168);
    else {
      S.rect(28, 38, 140, 140, { stroke: INK.greenLine, sw: 2, r: 14 });
      S.cell(28, 38, 140, 140, "SCHOOL LOGO", { size: 15, font: "b", fill: INK.greenLine });
    }
    const mid = 481, maxW = 576;
    // Same order and styling as the header preview in School Settings.
    S.text(mid, 46, m.school.name, { size: 34, font: "b", fill: "#1f6fb2", align: "center", maxW });
    let y = 74;
    const line = (value, o = {}) => { if (value) { S.text(mid, y, value, { size: 19, align: "center", maxW, fill: "#334155", ...o }); y += 22; } };
    line(m.school.address);
    line(m.school.phones);
    line(m.school.email, { fill: "#1f6fb2", underline: true });
    line(m.school.website, { fill: "#1f6fb2", underline: true });
    if (m.school.motto) line(`“${m.school.motto}”`, { font: "i" });

    S.rect(796, 18, 142, 186, { fill: "#eef2f7" });
    if (m.photo) S.image(m.photo, 796, 18, 142, 186, true);
    else S.cell(796, 18, 142, 186, "PHOTO", { size: 18, font: "b", fill: "#8a97ab" });

    // Single rule below the logo and photo, just above the report title.
    S.line(TABLE_X, 211, TABLE_X + TABLE_W, 211, { stroke: INK.blueLine, sw: 2 });
    S.rect(254, 217, 453, 38, { fill: INK.green, r: 8 });
    S.cell(254, 217, 453, 38, m.title, { size: 29, font: "b", fill: INK.white });
  }

  /* ---- learner details ---- */
  function drawInfo(S, y, rows) {
    const cols = [[TABLE_X, 357], [368, 347], [715, 233]], h = 36;
    rows.forEach(row => {
      S.grid(y, h, cols, { stroke: INK.greenLine });
      row.forEach((item, i) => {
        if (!item) return;
        const [label, value, sup] = item;
        const [x, w] = cols[i];
        const base = y + 25;
        const lw = S.text(x + 10, base, label, { size: 19, font: "b" });
        const room = w - lw - 26 - (sup ? 18 : 0);
        const vw = S.text(x + 16 + lw, base, value, { size: 19, font: "b", fill: INK.blue, maxW: room });
        if (sup) S.text(x + 17 + lw + vw, base - 7, sup, { size: 12, font: "b", fill: INK.blue });
      });
      y += h;
    });
    return y;
  }

  /* ---- comments, term dates, theme, stamp space and stripes ---- */
  function commentRows(m) {
    const rows = [["Class Teacher’s Comment:", m.comments.teacher], ["Head Teacher’s Comment:", m.comments.head]]
      .map(([label, value]) => { const lines = wrapText(value, 660, 16.5).slice(0, 3); return { label, lines, h: Math.max(30, lines.length * 20 + 10) }; });
    return { rows, height: rows.reduce((n, r) => n + r.h, 0) + 30 + (m.fees === null ? 0 : 30) };
  }
  function drawComments(S, y, m, block) {
    block.rows.forEach(r => {
      S.grid(y, r.h, [[TABLE_X, 251], [262, 686]], { stroke: INK.greenLine });
      S.cell(TABLE_X, y, 251, r.h, r.label, { size: 18, font: "b", fill: INK.navy, align: "left", pad: 10 });
      r.lines.forEach((line, i) => S.text(272, y + r.h / 2 + 6 + (i - (r.lines.length - 1) / 2) * 20, line, { size: 16.5, maxW: 666 }));
      y += r.h;
    });
    const cols = [[TABLE_X, 251], [262, 226], [488, 234], [722, 226]];
    S.grid(y, 30, cols, { stroke: INK.greenLine });
    ["This Term Ends", m.dates.ends, "Next Term Begins:", m.dates.next].forEach((v, i) =>
      S.cell(cols[i][0], y, cols[i][1], 30, v, { size: 18, font: "b", fill: i % 2 ? INK.blue : INK.navy, align: "left", pad: 10 }));
    y += 30;
    if (m.fees !== null) {
      S.grid(y, 30, [[TABLE_X, 251], [262, 686]], { stroke: INK.greenLine });
      S.cell(TABLE_X, y, 251, 30, "Fees Balance:", { size: 18, font: "b", fill: INK.navy, align: "left", pad: 10 });
      S.cell(262, y, 686, 30, m.fees, { size: 18, font: "b", fill: INK.blue, align: "left", pad: 10 });
    }
  }
  const FOOTER_HEIGHT = 200;
  function drawFooter(S, y, m) {
    const bottom = y + FOOTER_HEIGHT;
    if (m.theme) {
      const size = 23, label = "THEME:  ", theme = cleanText(m.theme.toUpperCase());
      const lw = textWidth(label, size, "bi"), tw = Math.min(textWidth(theme, size, "bi"), 520 - lw);
      const x = 480 - (lw + tw) / 2;
      S.text(x, y + 54, label, { size, font: "bi", fill: INK.navy });
      S.text(x + lw, y + 54, theme, { size, font: "bi", fill: INK.navy, underline: true, maxW: tw + 0.5, minSize: 13 });
    }
    S.text(480, y + 90, "This Report Card is invalid without School Stamp", { size: 24, font: "ti", fill: INK.navy, align: "center" });
    void bottom;
  }

  // Picks comfortable row heights that fill the page; very long cards are scaled down to stay on one page.
  const fitRows = (fixed, flex) => {
    const min = fixed + flex.reduce((n, f) => n + f.count * f.min, 0);
    const max = fixed + flex.reduce((n, f) => n + f.count * f.max, 0);
    const k = max === min ? 0 : Math.max(0, Math.min(1, (PAGE.height - min) / (max - min)));
    return { heights: flex.map(f => f.min + (f.max - f.min) * k), total: min + (max - min) * k };
  };

  /* ---- O'LEVEL card (layout of the school's sample report) ---- */
  function layoutOLevel(m) {
    const S = createSheet(), { row: r, cols: show } = m, n = m.exams.length;
    drawHeader(S, m);
    const infoEnd = drawInfo(S, HEADER_END, [
      [["Name:", r.s.name], ["ID No:", r.s.admNo], ["Class:", m.classLabel]],
      [["Term:", m.termLabel], show.position ? [`${m.positionLabel}:`, r.pos ?? "—", r.pos ? ordinalSuffix(r.pos) : ""] : null,
        show.position ? ["Out Of", r.outOf || "—"] : null]
    ]);

    const fixed = [
      { key: "subject", head: "Subject", w: 189, min: 165 },
      ...(show.subjectAvg ? [{ key: "avg", head: "AVG", w: 76, min: 52 }] : []),
      ...(show.numericGrade ? [{ key: "num", head: "GRD", w: 62, min: 46 }] : []),
      { key: "comp", head: "GRD", w: 64, min: 46 }, { key: "desc", head: "DESCRIPTOR", w: 161, min: 104 }, { key: "intt", head: "INTT", w: 69, min: 52 }
    ];
    const examW = fitColumns(fixed, n, 130);
    const columns = [fixed[0], ...m.exams.map((name, i) => ({ key: "exam", i, head: name, w: examW })), ...fixed.slice(1)];
    let x = TABLE_X;
    columns.forEach(c => { c.x = x; x += c.w; });

    const comments = commentRows(m);
    const showTotals = show.total || show.average;
    const scale = m.competency;
    const fixedHeight = infoEnd + 10 + 38 + (showTotals ? 36 : 0) + 18 + 30 + 14 + comments.height + FOOTER_HEIGHT;
    const { heights: [rowH, keyH], total } = fitRows(fixedHeight, [
      { count: Math.max(1, r.subjects.length), min: 27, max: 42 }, { count: scale.length, min: 38, max: 54 }]);

    let y = infoEnd + 10;
    columns.forEach(c => headCell(S, c, y, c.key === "subject"));
    y += 38;
    (r.subjects.length ? r.subjects : [null]).forEach(sub => {
      const comp = sub && m.competencyFor(sub.avg);
      columns.forEach(c => {
        S.rect(c.x, y, c.w, rowH, { stroke: INK.blueLine, sw: 1 });
        if (!sub) return;
        const value = c.key === "subject" ? sub.name : c.key === "exam" ? sub.papers[0].marks[c.i] ?? "—" : c.key === "avg" ? sub.avg ?? "—"
          : c.key === "num" ? m.gradeFor(sub.avg)?.grade ?? "—" : c.key === "comp" ? comp?.grade ?? "—" : c.key === "desc" ? comp?.level ?? "—" : sub.papers[0].initials;
        S.cell(c.x, y, c.w, rowH, value, { size: 19, align: c.key === "subject" ? "left" : "center", pad: c.key === "subject" ? 10 : 6 });
      });
      y += rowH;
    });

    if (showTotals) {
      const avgCol = columns.find(c => c.key === "avg");
      const first = columns[1];
      const cells = [[columns[0].x, columns[0].w]];
      const inColumn = show.total && avgCol;
      const spanEnd = avgCol ? avgCol.x : columns.find(c => c.key === "num" || c.key === "comp").x;
      cells.push([first.x, spanEnd - first.x]);
      columns.filter(c => c.x >= spanEnd).forEach(c => cells.push([c.x, c.w]));
      S.grid(y, 36, cells, { fill: INK.pale });
      S.cell(columns[0].x, y, columns[0].w, 36, "TOTALS", { size: 20, font: "b", fill: INK.navy, align: "left", pad: 10 });
      const parts = [];
      if (show.total && !inColumn) parts.push(["TOTAL: ", r.count ? r.total : "—"]);
      if (show.average) parts.push(["AVG/100: ", r.avg === null ? "—" : r.avg.toFixed(2)]);
      const span = spanEnd - first.x;
      const widths = parts.map(([a, b]) => textWidth(a + b, 19, "b"));
      const size = Math.min(19, 19 * (span - 12) / (widths.reduce((a, b) => a + b, 0) + 24 * Math.max(0, parts.length - 1) || 1));
      let px = first.x + span / 2 - (widths.reduce((a, b) => a + b, 0) + 24 * Math.max(0, parts.length - 1)) * (size / 19) / 2;
      parts.forEach(([label, value]) => {
        px += S.text(px, y + 25, label, { size, font: "b" });
        px += S.text(px, y + 25, value, { size, font: "b", fill: INK.blue }) + 24 * size / 19;
      });
      if (inColumn) S.cell(avgCol.x, y, avgCol.w, 36, r.count ? r.total : "—", { size: 20, font: "b", fill: INK.navy });
      y += 36;
    }

    /* grade key */
    y += 18;
    const keyCols = columnsFrom(TABLE_X, [83, 113, 184, 557]);
    ["GRADE", "SCORE RANGE", "ACHIEVEMENT LEVEL", "DESCRIPTOR"].forEach((h, i) => {
      const [kx, w] = keyCols[i];
      S.rect(kx, y, w, 30, { fill: INK.head });
      S.cell(kx, y, w, 30, h, { size: 15.5, font: "b", fill: INK.white, align: i === 3 ? "left" : "center" });
    });
    y += 30;
    scale.forEach(g => {
      S.grid(y, keyH, keyCols);
      [g.grade, `${g.min}-${g.max}`, g.level].forEach((v, i) => S.cell(keyCols[i][0], y, keyCols[i][1], keyH, v, { size: 16, font: i === 0 ? "b" : "r" }));
      let size = 15, lines = wrapText(g.descriptor, 540, size);
      while (lines.length > 2 && size > 11) lines = wrapText(g.descriptor, 540, size -= 0.5);
      lines.slice(0, 2).forEach((line, i, list) => S.text(keyCols[3][0] + 9, y + keyH / 2 + size * 0.35 + (i - (list.length - 1) / 2) * (size + 3), line, { size, maxW: 542 }));
      y += keyH;
    });

    drawComments(S, y + 14, m, comments);
    drawFooter(S, Math.max(PAGE.height, total) - FOOTER_HEIGHT, m);
    return { shapes: S.shapes, height: Math.max(PAGE.height, total) };
  }

  /* ---- A'LEVEL card (UACE style: papers, principal grades, subsidiaries, points) ---- */
  function layoutALevel(m) {
    const S = createSheet(), { row: r, cols: show } = m, n = m.exams.length;
    drawHeader(S, m);
    const principalGrades = r.subjects.filter(x => !x.subsidiary).map(x => x.grade).join(" ");
    const infoEnd = drawInfo(S, HEADER_END, [
      [["Name:", r.s.name], ["ID No:", r.s.admNo], ["Class:", m.classLabel]],
      [["Term:", m.termLabel], show.position ? [`${m.positionLabel}:`, r.pos ?? "—", r.pos ? ordinalSuffix(r.pos) : ""] : null,
        show.position ? ["Out Of", r.outOf || "—"] : null],
      [["Combination:", r.s.combination || "—"], ["Principal Grades:", principalGrades || "—"], ["Points:", `${r.points ?? "—"} / 20`]]
    ]);

    const fixed = [
      { key: "subject", head: "Subject", w: 214, min: 170 }, { key: "paper", head: "Paper", w: 62, min: 44 },
      ...(show.subjectAvg ? [{ key: "avg", head: "AVG", w: 64, min: 46 }] : []),
      { key: "pgrade", head: "Paper Grade", w: 92, min: 58 }, { key: "grade", head: "Grade", w: 74, min: 52 }, { key: "points", head: "Points", w: 70, min: 52 }, { key: "intt", head: "INTT", w: 72, min: 50 }
    ];
    const examW = fitColumns(fixed, n, 125);
    const columns = [...fixed.slice(0, 2), ...m.exams.map((name, i) => ({ key: "exam", i, head: name, w: examW })), ...fixed.slice(2)];
    let x = TABLE_X;
    columns.forEach(c => { c.x = x; x += c.w; });

    const sections = [["PRINCIPAL SUBJECTS", r.subjects.filter(s => !s.subsidiary)], ["SUBSIDIARY SUBJECTS", r.subjects.filter(s => s.subsidiary)]]
      .filter(([, list]) => list.length);
    const paperRows = r.subjects.reduce((a, s) => a + s.papers.length, 0);
    const comments = commentRows(m);
    const notes = [
      `Subsidiary subjects: a pass (D1–C6) is recorded as O and earns 1 point; otherwise F, 0 points.  ·  X = a paper has no mark.`,
      `Paper grades:  ${m.numericScale.map(g => `${g.grade} ${g.min}-${g.max}`).join("  ·  ")}`
    ];
    const fixedHeight = infoEnd + 10 + 38 + sections.length * 26 + 36 + 16 + 30 + notes.length * 24 + 14 + comments.height + FOOTER_HEIGHT;
    const { heights: [rowH, keyH], total } = fitRows(fixedHeight, [
      { count: Math.max(1, paperRows), min: 26, max: 40 }, { count: m.alevelScale.length, min: 23, max: 32 }]);

    let y = infoEnd + 10;
    columns.forEach(c => headCell(S, c, y, c.key === "subject"));
    y += 38;
    if (!sections.length) { S.rect(TABLE_X, y, TABLE_W, rowH, { stroke: INK.blueLine }); y += rowH; }
    sections.forEach(([title, list]) => {
      S.rect(TABLE_X, y, TABLE_W, 26, { fill: "#e3f0fd", stroke: INK.blueLine });
      S.cell(TABLE_X, y, TABLE_W, 26, title, { size: 15, font: "b", fill: INK.navy, align: "left", pad: 10 });
      y += 26;
      list.forEach(sub => {
        const h = rowH * sub.papers.length;
        columns.forEach(c => {
          // Subject, grade and points span all the papers of a subject.
          if (["subject", "grade", "points"].includes(c.key)) {
            S.rect(c.x, y, c.w, h, { stroke: INK.blueLine });
            const value = c.key === "subject" ? sub.name : c.key === "grade" ? sub.grade : sub.complete ? sub.points : "—";
            S.cell(c.x, y, c.w, h, value, { size: c.key === "grade" ? 22 : 18, font: c.key === "subject" ? "r" : "b", fill: c.key === "grade" ? INK.blue : INK.text, align: c.key === "subject" ? "left" : "center", pad: c.key === "subject" ? 10 : 5 });
            return;
          }
          sub.papers.forEach((p, i) => {
            S.rect(c.x, y + i * rowH, c.w, rowH, { stroke: INK.blueLine });
            const value = c.key === "paper" ? `P${p.number}` : c.key === "exam" ? p.marks[c.i] ?? "—" : c.key === "avg" ? p.avg ?? "—"
              : c.key === "pgrade" ? m.gradeFor(p.avg)?.grade ?? "—" : p.initials;
            S.cell(c.x, y + i * rowH, c.w, rowH, value, { size: 18, pad: 5 });
          });
        });
        y += h;
      });
    });

    /* totals */
    const gradeCol = columns.find(c => c.key === "grade"), pointsCol = columns.find(c => c.key === "points"), intt = columns.find(c => c.key === "intt");
    S.grid(y, 36, [[TABLE_X, columns[0].w], [columns[1].x, gradeCol.x - columns[1].x], [gradeCol.x, gradeCol.w], [pointsCol.x, pointsCol.w], [intt.x, intt.w]], { fill: INK.pale });
    S.cell(TABLE_X, y, columns[0].w, 36, "TOTALS", { size: 20, font: "b", fill: INK.navy, align: "left", pad: 10 });
    const summary = [show.total ? `TOTAL MARKS: ${r.count ? r.total : "—"}` : "", show.average ? `AVG/100: ${r.avg === null ? "—" : r.avg.toFixed(2)}` : ""].filter(Boolean).join("   |   ");
    S.cell(columns[1].x, y, gradeCol.x - columns[1].x, 36, summary, { size: 19, font: "b", fill: INK.blue });
    S.cell(pointsCol.x, y, pointsCol.w, 36, r.points ?? "—", { size: 22, font: "b", fill: INK.navy });
    y += 36 + 16;

    /* grading key */
    const keyCols = columnsFrom(TABLE_X, [130, 200, 130, 477]);
    ["GRADE", "SCORE RANGE", "POINTS", "MEANING (PRINCIPAL SUBJECTS)"].forEach((h, i) => {
      const [kx, w] = keyCols[i];
      S.rect(kx, y, w, 30, { fill: INK.head });
      S.cell(kx, y, w, 30, h, { size: 15.5, font: "b", fill: INK.white, align: i === 3 ? "left" : "center" });
    });
    y += 30;
    m.alevelScale.forEach(g => {
      S.grid(y, keyH, keyCols);
      [g.grade, `${g.min}-${g.max}`, g.points, g.meaning].forEach((v, i) =>
        S.cell(keyCols[i][0], y, keyCols[i][1], keyH, v, { size: 15.5, font: i === 0 ? "b" : "r", align: i === 3 ? "left" : "center" }));
      y += keyH;
    });
    notes.forEach(note => { S.text(TABLE_X + 4, y + 18, note, { size: 14.5, fill: INK.navy, maxW: TABLE_W - 8, minSize: 10 }); y += 24; });

    drawComments(S, y + 14, m, comments);
    drawFooter(S, Math.max(PAGE.height, total) - FOOTER_HEIGHT, m);
    return { shapes: S.shapes, height: Math.max(PAGE.height, total) };
  }

  const layoutReport = m => (m.alevel ? layoutALevel(m) : layoutOLevel(m));
  // Scale and offset (in units) that keep a card inside the margins.
  const pageFit = layout => { const s = Math.min(1, PAGE.height / layout.height); return { s, dx: (PAGE.units - PAGE.units * s) / 2 }; };

  /* ---- SVG renderer (screen and print) ---- */
  let svgSerial = 0;
  function reportSVG(layout) {
    const { s, dx } = pageFit(layout);
    const page = ++svgSerial;
    let clip = 0;
    const paint = o => `fill="${o.fill || "none"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ""}`;
    const body = layout.shapes.map(o => {
      if (o.t === "rect") return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"${o.r ? ` rx="${o.r}"` : ""} ${paint(o)}/>`;
      if (o.t === "line") return `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${o.stroke}" stroke-width="${o.sw}"/>`;
      if (o.t === "circle") return `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" ${paint(o)}${o.dash ? ` stroke-dasharray="${o.dash.join(" ")}"` : ""}/>`;
      if (o.t === "image") {
        const img = `<image href="${o.img.src}" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" preserveAspectRatio="none"`;
        if (!o.clip) return `${img}/>`;
        const id = `rc${page}_${++clip}`;
        return `<clipPath id="${id}"><rect x="${o.clip.x}" y="${o.clip.y}" width="${o.clip.w}" height="${o.clip.h}"/></clipPath>${img} clip-path="url(#${id})"/>`;
      }
      const family = "Roboto, Arial, Helvetica, sans-serif";
      return `<text x="${o.x}" y="${o.y}" font-family="${family}" font-size="${o.size}" font-weight="${o.font.startsWith("b") ? 700 : 400}"${o.font.includes("i") ? ' font-style="italic"' : ""} fill="${o.fill}" textLength="${o.w.toFixed(2)}" lengthAdjust="spacingAndGlyphs" style="white-space:pre">${esc(o.s)}</text>`;
    }).join("");
    return `<svg class="report-page" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE.w} ${PAGE.h}" role="img" aria-label="Report card">
      <rect width="${PAGE.w}" height="${PAGE.h}" fill="#fff"/><g transform="translate(${PAGE.margin + dx * PAGE.unit} ${PAGE.margin}) scale(${PAGE.unit * s})">${body}</g></svg>`;
  }

  /* ---- PDF writer (no external library, works offline) ---- */
  function buildPDF(layouts) {
    const PT = 72 / 25.4, width = PAGE.w * PT, height = PAGE.h * PT;
    const ascii = s => Uint8Array.from(s, c => c.charCodeAt(0) & 255);
    const objects = [];                       // objects[i] = chunks of object number i + 1
    const reserve = () => objects.push(null);
    const set = (id, dict, stream) => { objects[id - 1] = stream ? [ascii(`${dict}\nstream\n`), stream, ascii("\nendstream")] : [ascii(dict)]; };
    const add = (dict, stream) => { const id = reserve(); set(id, dict, stream); return id; };
    const catalog = reserve(), tree = reserve();
    // F1–F5 = regular, bold, italic, bold italic, note italic. Roboto is embedded when it has loaded.
    const fontIds = reportFonts
      ? ["r", "b", "i", "bi", "i"].map((key, i, all) => {
          const first = all.indexOf(key);
          if (first < i) return null;
          const f = reportFonts[key], name = ROBOTO_NAMES[key], italic = key.includes("i");
          const file = add(`<< /Length ${f.bytes.length} /Length1 ${f.bytes.length} >>`, f.bytes);
          const desc = add(`<< /Type /FontDescriptor /FontName /${name} /Flags ${32 + (italic ? 64 : 0)} /FontBBox [${f.bbox.join(" ")}] /ItalicAngle ${italic ? -12 : 0} /Ascent ${f.ascent} /Descent ${f.descent} /CapHeight ${f.capHeight} /StemV ${key.startsWith("b") ? 140 : 80} /FontFile2 ${file} 0 R >>`);
          return add(`<< /Type /Font /Subtype /TrueType /BaseFont /${name} /FirstChar 32 /LastChar 255 /Widths [${f.widths.join(" ")}] /FontDescriptor ${desc} 0 R /Encoding /WinAnsiEncoding >>`);
        }).map((id, i, ids) => id ?? ids[2])
      : ["Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique", "Times-Italic"]
        .map(name => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`));
    const FONT_NAMES = { r: "F1", b: "F2", i: "F3", bi: "F4", ti: "F5" };
    const images = new Map();
    const imageName = img => {
      if (!images.has(img.src)) {
        const bytes = ascii(atob(img.src.split(",")[1]));
        const id = add(`<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes);
        images.set(img.src, { id, name: `Im${images.size + 1}` });
      }
      return images.get(img.src).name;
    };
    const num = v => Number(v.toFixed(3));
    const rgb = hex => [1, 3, 5].map(i => num(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
    const pdfString = s => `(${Array.from(s, c => {
      const n = WIN_ANSI[c] || c.charCodeAt(0);
      return c === "(" || c === ")" || c === "\\" ? `\\${c}` : n > 126 ? `\\${n.toString(8).padStart(3, "0")}` : c;
    }).join("")})`;
    const K = 0.5523;
    const ellipse = (cx, cy, r) => `${num(cx + r)} ${num(cy)} m ${[[1, K, K, 1, 0, 1], [-K, 1, -1, K, -1, 0], [-1, -K, -K, -1, 0, -1], [K, -1, 1, -K, 1, 0]]
      .map(p => `${num(cx + p[0] * r)} ${num(cy + p[1] * r)} ${num(cx + p[2] * r)} ${num(cy + p[3] * r)} ${num(cx + p[4] * r)} ${num(cy + p[5] * r)} c`).join(" ")}`;
    const rounded = (x, y, w, h, r) => {
      const c = r * (1 - K);
      return `${x + r} ${y} m ${x + w - r} ${y} l ${num(x + w - c)} ${y} ${x + w} ${num(y + c)} ${x + w} ${y + r} c ${x + w} ${y + h - r} l ${x + w} ${num(y + h - c)} ${num(x + w - c)} ${y + h} ${x + w - r} ${y + h} c ${x + r} ${y + h} l ${num(x + c)} ${y + h} ${x} ${num(y + h - c)} ${x} ${y + h - r} c ${x} ${y + r} l ${x} ${num(y + c)} ${num(x + c)} ${y} ${x + r} ${y} c h`;
    };

    const pageIds = layouts.map(layout => {
      const { s, dx } = pageFit(layout), k = PAGE.unit * s * PT;
      const ops = ["q", `${num(k)} 0 0 ${num(-k)} ${num((PAGE.margin + dx * PAGE.unit) * PT)} ${num(height - PAGE.margin * PT)} cm`];
      const used = new Set();
      const finish = o => {
        if (o.fill) ops.push(`${rgb(o.fill)} rg`);
        if (o.stroke) ops.push(`${rgb(o.stroke)} RG ${o.sw || 1} w`);
        return o.fill && o.stroke ? "B" : o.fill ? "f" : "S";
      };
      layout.shapes.forEach(o => {
        if (o.t === "rect") { const op = finish(o); ops.push(`${o.r ? rounded(o.x, o.y, o.w, o.h, o.r) : `${num(o.x)} ${num(o.y)} ${num(o.w)} ${num(o.h)} re`} ${op}`); }
        else if (o.t === "line") ops.push(`${rgb(o.stroke)} RG ${num(o.sw)} w ${num(o.x1)} ${num(o.y1)} m ${num(o.x2)} ${num(o.y2)} l S`);
        else if (o.t === "circle") { ops.push("q"); const op = finish(o); if (o.dash) ops.push(`[${o.dash.join(" ")}] 0 d`); ops.push(`${ellipse(o.cx, o.cy, o.r)} ${op}`, "Q"); }
        else if (o.t === "image") {
          const name = imageName(o.img);
          used.add(o.img.src);
          ops.push("q");
          if (o.clip) ops.push(`${o.clip.x} ${o.clip.y} ${o.clip.w} ${o.clip.h} re W n`);
          ops.push(`${num(o.w)} 0 0 ${num(-o.h)} ${num(o.x)} ${num(o.y + o.h)} cm /${name} Do`, "Q");
        } else ops.push(`BT /${FONT_NAMES[o.font]} ${num(o.size)} Tf ${rgb(o.fill)} rg 1 0 0 -1 ${num(o.x)} ${num(o.y)} Tm ${pdfString(o.s)} Tj ET`);
      });
      ops.push("Q");
      const stream = ascii(ops.join("\n"));
      const contentId = add(`<< /Length ${stream.length} >>`, stream);
      const xobjects = [...used].map(src => `/${images.get(src).name} ${images.get(src).id} 0 R`).join(" ");
      return add(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${num(width)} ${num(height)}] /Contents ${contentId} 0 R /Resources << /Font << ${fontIds.map((id, i) => `/F${i + 1} ${id} 0 R`).join(" ")} >> /XObject << ${xobjects} >> >> >>`);
    });
    set(catalog, `<< /Type /Catalog /Pages ${tree} 0 R >>`);
    set(tree, `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] >>`);

    const parts = [], offsets = [];
    let size = 0;
    const push = bytes => { parts.push(bytes); size += bytes.length; };
    push(ascii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));
    objects.forEach((chunks, i) => { offsets.push(size); push(ascii(`${i + 1} 0 obj\n`)); chunks.forEach(push); push(ascii("\nendobj\n")); });
    const xref = size;
    push(ascii(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    return new Blob(parts, { type: "application/pdf" });
  }

  /* ---- data for the cards ---- */
  // Converts a stored picture to JPEG on white, ready for both SVG and PDF.
  function reportImage(src) {
    return new Promise(resolve => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 500 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        const g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        try { resolve({ src: c.toDataURL("image/jpeg", 0.9), w: c.width, h: c.height }); } catch { resolve(null); }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function buildReports(cls, exams, { studentId = "", stream = "", positionBy = "stream", autoComments = true } = {}) {
    await loadReportFonts();               // measure text with Roboto so preview and PDF match
    const result = classResults(cls, exams, { positionBy });
    const chosen = result.rows.filter(r => (!studentId || r.s.id === studentId) && (!stream || r.s.stream === stream));
    const st = settings(), t = termInfo(), cols = reportCols();
    const logo = await reportImage(getRaw(logoKey));
    const shared = {
      alevel: result.alevel, exams, cols, logo,
      title: result.alevel ? "A’ LEVEL TERMLY REPORT" : "O’ LEVEL TERMLY REPORT",
      school: { name: schoolName(), address: st.address, phones: [st.phone, st.phone2].filter(Boolean).join(" / "), email: st.email, website: st.website, motto: st.motto },
      termLabel: `${String(t.term).replace(/\D+/g, "") || t.term}-${t.year}`,
      dates: { ends: t.closes || "—", next: t.nextOpens || "—" },
      theme: t.theme || "",
      competency: competencyScale(), alevelScale: aLevelScale(), numericScale: numericScale(), gradeFor, competencyFor
    };
    const models = [];
    for (const row of chosen.filter(r => r.count)) {
      const remark = autoComments ? remarkFor(row.avg) : null;
      const byStream = positionBy === "stream" && !!row.s.stream;
      models.push({
        ...shared, row, classLabel: classLabel(row.s), positionLabel: byStream ? "Stream Position" : "Class Position",
        photo: await reportImage(row.s.photo),
        comments: { teacher: remark?.teacher || "", head: remark?.head || "" },
        fees: cols.fees ? money(Math.max(0, expectedFee(row.s) - paidThisTerm(row.s.id))) : null
      });
    }
    return { models, noMarks: chosen.filter(r => !r.count).map(r => r.s.name),
      incomplete: chosen.filter(r => r.count && r.subjects.some(x => x.papers.some(p => p.marks.some(v => v === null)))).map(r => r.s.name) };
  }

  const safeFileName = text => String(text).replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "") || "report";
  function savePDF(layouts, name) { downloadFile(`${safeFileName(name)}.pdf`, buildPDF(layouts), "application/pdf"); }

  // Prints only the report pages, one per A4 sheet.
  function printReports(layouts) {
    document.querySelector(".report-print-root")?.remove();
    const root = document.createElement("div");
    root.className = "report-print-root";
    root.innerHTML = layouts.map(reportSVG).join("");
    const style = document.createElement("style");
    style.textContent = "@page { size: A4 portrait; margin: 0; }";
    const done = () => {
      document.body.classList.remove("printing-reports");
      root.remove(); style.remove();
      window.removeEventListener("afterprint", done);
    };
    document.head.appendChild(style);
    document.body.append(root);
    document.body.classList.add("printing-reports");
    window.addEventListener("afterprint", done);
    window.print();
  }

  /* ---------- examination tick boxes ---------- */
  const examPicker = (id, exams, selected) => `<fieldset class="exam-picker" id="${id}"><legend>Examinations on the report</legend>
      <label class="exam-tick all"><input type="checkbox" data-all${exams.length && selected.length === exams.length ? " checked" : ""}><span>Select all</span></label>
      ${exams.map(e => `<label class="exam-tick"><input type="checkbox" value="${esc(e)}"${selected.includes(e) ? " checked" : ""}><span>${esc(e)}</span></label>`).join("")}
      ${exams.length ? "" : `<span class="muted">No examinations yet. <a href="#enter-marks" data-page="enter-marks">Create one under Enter Marks</a>.</span>`}</fieldset>`;
  const pickedExams = id => [...document.querySelectorAll(`#${id} input[value]:checked`)].map(i => i.value);
  function bindExamPicker(id, onChange) {
    const box = document.getElementById(id);
    box.addEventListener("change", event => {
      const items = [...box.querySelectorAll("input[value]")], all = box.querySelector("[data-all]");
      if (event.target === all) items.forEach(i => { i.checked = all.checked; });
      else all.checked = items.every(i => i.checked);
      onChange?.();
    });
  }

  /* ---------- GENERATE REPORTS ---------- */
  pages["generate-reports"] = () => {
    const exams = examList();
    content.innerHTML = `${heading("Generate Reports", `A4 portrait report cards for ${termTag()}.`)}
      <div class="page-stack">
        <section class="content-card">
          <div class="toolbar">
            <label class="inline-field"><span>Class</span><select id="grClass">${opts(CLASSES, "", "Select class")}</select></label>
            <label class="inline-field" id="grStreamWrap" hidden><span>Stream</span><select id="grStream"></select></label>
            <label class="inline-field grow"><span>Student</span><select id="grStudent">${opts([], "", "All students")}</select></label>
            <label class="inline-field"><span>Position by</span><select id="grPosition">${opts([["stream", "Stream"], ["class", "Whole class"]], "stream")}</select></label>
          </div>
          ${examPicker("grExams", exams, exams)}
          <label class="check-line"><input type="checkbox" id="grComments" checked><span>Fill in teachers' comments automatically (from <a href="#remarks" data-page="remarks">Remarks</a>). Untick to leave blank for handwriting.</span></label>
          <p class="muted small pad-t">Theme and term dates come from <a href="#term-settings" data-page="term-settings">Termly Settings</a>; address, contacts and logo from <a href="#settings" data-page="settings">School Settings</a>.</p>
          <div class="form-actions">${btn("Generate", "description", "btn-primary", 'id="grGo"')}${btn("Download PDF", "picture_as_pdf", "btn-primary", 'id="grPdf"')}${btn("Print", "print", "btn-light", 'id="grPrint"')}</div>
          <div class="report-publish-panel">
            <div><strong>Parents Portal Publication</strong><p class="muted small">Publish the generated report cards for the selected class and term. Parents will only see cards after publication.</p></div>
            <div class="form-actions">${btn("Publish to Parents Portal", "publish", "btn-primary", 'id="grPublish"')}${btn("Unpublish", "visibility_off", "btn-light", 'id="grUnpublish"')}</div>
            <p id="grPublishStatus" class="muted small" role="status">Generate report cards first. Publication is saved to MySQL.</p>
          </div>
        </section>
        ${columnsPanel()}
        <div id="grNotes" aria-live="polite"></div>
        <div id="grArea" class="report-area"></div>
      </div>`;
    const $ = id => document.getElementById(id);
    const clsSel = $("grClass"), streamSel = $("grStream"), stSel = $("grStudent"), area = $("grArea"), notes = $("grNotes");
    let layouts = [], reportModels = [], fileName = "", run = 0, publishCsrf = "";
    fetch("report-publishing-api.php?action=csrf", { credentials: "same-origin", cache: "no-store" })
      .then(r => r.json()).then(d => { publishCsrf = d.csrf || ""; })
      .catch(() => { publishCsrf = ""; });

    const clear = () => { run++; layouts = []; reportModels = []; area.innerHTML = ""; notes.innerHTML = ""; $("grPublishStatus").textContent = "Generate report cards first. Publication is saved to MySQL."; };
    const fillStudents = () => {
      stSel.innerHTML = opts(activeStudents(clsSel.value).filter(s => !streamSel.value || s.stream === streamSel.value)
        .map(s => [s.id, `${s.name} — ${s.admNo}`]), "", "All students");
    };

    async function generate() {
      clear();
      const mine = run, cls = clsSel.value, chosen = pickedExams("grExams");
      if (!cls) { toast("Choose a class first.", "warning"); return false; }
      if (!chosen.length) { toast("Select at least one examination.", "warning"); return false; }
      const out = await buildReports(cls, chosen, { studentId: stSel.value, stream: streamSel.value, positionBy: $("grPosition").value, autoComments: $("grComments").checked });
      if (mine !== run) return false;          // settings changed while building
      const names = list => esc(list.slice(0, 8).join(", ")) + (list.length > 8 ? ` and ${list.length - 8} more` : "");
      notes.innerHTML = (out.noMarks.length ? `<p class="notice">No report for ${out.noMarks.length} learner(s) without marks in the chosen examination(s): ${names(out.noMarks)}.</p>` : "")
        + (out.incomplete.length ? `<p class="notice">${out.incomplete.length} learner(s) have missing marks (shown as “—”; averages use the marks entered): ${names(out.incomplete)}.</p>` : "");
      if (!out.models.length) { toast("No marks found for that selection. Enter marks first.", "warning"); return false; }
      reportModels = out.models;
      layouts = out.models.map(layoutReport);
      fileName = stSel.value ? `${out.models[0].row.s.name}-report-${termTag()}` : `${cls}-${streamSel.value}-reports-${termTag()}`;
      area.innerHTML = layouts.map(reportSVG).join("");
      $("grPublishStatus").textContent = `${reportModels.length} report card(s) ready. Review them before publishing.`;
      toast(`${layouts.length} report card(s) generated.`, "success");
      return true;
    }

    clsSel.addEventListener("change", () => {
      const streams = classStreams(clsSel.value);
      streamSel.innerHTML = opts(streams, "", "All streams");
      $("grStreamWrap").hidden = !streams.length;
      fillStudents(); clear();
    });
    streamSel.addEventListener("change", () => { fillStudents(); clear(); });
    [stSel, $("grPosition"), $("grComments")].forEach(el => el.addEventListener("change", clear));
    bindExamPicker("grExams", clear);
    bindColumnsPanel(() => { if (layouts.length) generate(); });
    $("grGo").addEventListener("click", generate);
    $("grPdf").addEventListener("click", async () => {
      if (!layouts.length && !await generate()) return;
      try { savePDF(layouts, fileName); toast("PDF downloaded.", "success"); }
      catch (error) { console.error(error); toast(`The PDF could not be created: ${error.message}`, "error"); }
    });
    $("grPrint").addEventListener("click", async () => {
      if (!layouts.length && !await generate()) return;
      printReports(layouts);
    });
    async function setPublication(action) {
      if (!reportModels.length && !await generate()) return;
      if (!publishCsrf) {
        try { const t = await fetch("report-publishing-api.php?action=csrf", { credentials: "same-origin", cache: "no-store" }); publishCsrf = (await t.json()).csrf || ""; } catch { /* handled below */ }
      }
      if (!publishCsrf) return toast("Could not verify your session. Refresh the page and sign in again.", "error");
      const cards = reportModels.map(m => {
        const r = m.row;
        return {
          learner_id: r.s.admNo,
          total_score: r.count ? r.total : null,
          average_score: r.avg,
          aggregate_points: m.alevel ? r.points : r.agg,
          class_position: r.pos,
          class_teacher_comment: m.comments?.teacher || "",
          head_teacher_comment: m.comments?.head || "",
          subjects: r.subjects.filter(x => x.sat).map(x => ({
            name: x.name,
            score: x.avg,
            grade: m.alevel ? x.grade : (m.competencyFor(x.avg)?.grade || ""),
            points: m.alevel ? x.points : (m.gradeFor(x.avg)?.points ?? null),
            remark: ""
          }))
        };
      });
      const term = termInfo();
      const response = await fetch("report-publishing-api.php", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, csrf: publishCsrf, year: String(term.year), term: term.term, class: clsSel.value, cards })
      });
      const result = await response.json().catch(() => ({ ok: false, error: "Unexpected server response." }));
      if (!result.ok) {
        $("grPublishStatus").textContent = result.error || "Publication could not be completed.";
        return toast(result.error || "Publication could not be completed.", "error");
      }
      const missingText = result.missing?.length ? ` ${result.missing.length} learner(s) were not found in MySQL.` : "";
      $("grPublishStatus").textContent = `${result.saved} report card(s) ${action === "publish" ? "published" : "unpublished"}.${missingText}`;
      toast(result.message || "Publication updated.", "success");
    }
    $("grPublish").addEventListener("click", () => setPublication("publish").catch(error => { console.error(error); toast("Could not publish report cards. Check your connection.", "error"); }));
    $("grUnpublish").addEventListener("click", () => setPublication("unpublish").catch(error => { console.error(error); toast("Could not unpublish report cards. Check your connection.", "error"); }));
  };

  /* ---------- ACADEMIC YEARS ---------- */
  pages["academic-years"] = () => {
    let rows=load("academicYears",[]).map(x=>({...x}));
    content.innerHTML=`${heading("Academic Years","Create and manage the school's academic years.")}${card("Academic Year Register",`<form id="ayForm" class="inline-form"><label>Academic year<input id="ayName" type="text" placeholder="e.g. 2027" required></label><label class="check-line"><input id="ayCurrent" type="checkbox"> Set as current year</label><button class="btn btn-primary" type="submit">Add Year</button></form><div class="table-wrap pad-t"><table class="data-table"><thead><tr><th>Academic year</th><th>Status</th><th>Action</th></tr></thead><tbody id="ayBody"></tbody></table></div><div class="form-actions"><button class="btn btn-primary" id="aySave" type="button">Save to Supabase</button></div>`)}`;
    const body=document.getElementById("ayBody");
    function draw(){body.innerHTML=rows.map((y,i)=>`<tr><td>${esc(y.year)}</td><td>${y.isCurrent?'<span class="status-badge">Current</span>':'—'}</td><td><button class="btn btn-light btn-sm" data-current="${i}">Make current</button> <button class="btn btn-danger btn-sm" data-remove="${i}">Remove</button></td></tr>`).join("")||emptyRow(3,"No academic years added yet.");}
    document.getElementById("ayForm").addEventListener("submit",e=>{e.preventDefault();const name=document.getElementById("ayName").value.trim();if(!name)return;if(rows.some(y=>String(y.year)===name))return toast("That academic year already exists.");const current=document.getElementById("ayCurrent").checked;rows.push({year:name,isCurrent:current||!rows.length});if(current)rows=rows.map(y=>({...y,isCurrent:String(y.year)===name}));draw();e.target.reset();});
    body.addEventListener("click",e=>{const c=e.target.closest("[data-current]"),d=e.target.closest("[data-remove]");if(c){const i=Number(c.dataset.current);rows=rows.map((y,j)=>({...y,isCurrent:i===j}));draw();}if(d){rows.splice(Number(d.dataset.remove),1);if(rows.length&&!rows.some(y=>y.isCurrent))rows[0].isCurrent=true;draw();}});
    document.getElementById("aySave").addEventListener("click",async()=>{save("academicYears",rows);const r=SSDB.syncAcademicYears?await SSDB.syncAcademicYears(rows):{ok:false,error:"Academic year database bridge unavailable."};if(!r.ok)toast(`Academic years could not be saved: ${r.error}`,"error");else toast("Academic years saved to Supabase.","success");});draw();
  };

  /* ---------- GRADING SCALES ---------- */
  pages["grading-scale"] = (params = {}) => {
    const scales = {
      competency: { tab: "O'Level (A–E)", key: "competency", defaults: DEFAULT_COMPETENCY, cardTitle: "O'Level Achievement Levels",
        note: "Used for the A–E grade, descriptor column and grade key on O'Level report cards. Marks are rounded to whole numbers first.",
        columns: [{ name: "min", label: "From", type: "number" }, { name: "max", label: "To", type: "number" }, { name: "grade", label: "Grade" }, { name: "level", label: "Achievement level" }, { name: "descriptor", label: "Descriptor" }] },
      numeric: { tab: "D1–F9", key: "grades", defaults: DEFAULT_GRADES, cardTitle: "D1–F9 Grades",
        note: "Used for the first O'Level GRD column, aggregates, and A'Level paper grades. Points 1–6 count as a pass in A'Level subsidiaries.",
        columns: [{ name: "min", label: "From (mark)", type: "number" }, { name: "max", label: "To (mark)", type: "number" }, { name: "grade", label: "Grade" }, { name: "points", label: "Points", type: "number" }, { name: "comment", label: "Comment" }] },
      alevel: { tab: "A'Level principal", key: "alevelGrades", defaults: DEFAULT_ALEVEL, cardTitle: "A'Level Principal Grades",
        note: "Used for principal subject grades and points. The score ranges are a school setting: check them against your school's marking guide.",
        columns: [{ name: "min", label: "From", type: "number" }, { name: "max", label: "To", type: "number" }, { name: "grade", label: "Grade" }, { name: "points", label: "Points", type: "number" }, { name: "meaning", label: "Meaning" }] }
    };
    const current = scales[params.scale] ? params.scale : "competency";
    editableTablePage({ ...scales[current], title: "Grading Scale", sub: "Set the grading used on mark sheets, results and report cards." });
    content.querySelector(".dashboard-heading").insertAdjacentHTML("afterend", `<div class="scale-tabs">${Object.entries(scales)
      .map(([id, s]) => btn(s.tab, "", id === current ? "btn-primary" : "btn-light", `data-scale="${id}" aria-pressed="${id === current}"`)).join("")}</div>`);
    content.querySelector(".scale-tabs").addEventListener("click", event => {
      const tab = event.target.closest("[data-scale]");
      if (tab) pages["grading-scale"]({ scale: tab.dataset.scale });
    });
  };

  /* ---------- REMARKS ---------- */
  pages.remarks = () => editableTablePage({
    key: "remarks", defaults: DEFAULT_REMARKS,
    title: "Remarks", sub: "Automatic report-card comments based on a student's average mark.",
    cardTitle: "Comments by Average", note: "The comment whose range contains the student's average is printed on the report card.",
    columns: [
      { name: "min", label: "From (avg)", type: "number" }, { name: "max", label: "To (avg)", type: "number" },
      { name: "teacher", label: "Class teacher's comment" }, { name: "head", label: "Head teacher's comment" }
    ]
  });

  /* ---------- TERMLY SETTINGS ---------- */
  pages["term-settings"] = () => {
    const fields = [
      { name: "year", label: "Academic year", type: "number", min: 2000, step: 1, required: true },
      { name: "term", label: "Current term", type: "select", options: TERMS, required: true },
      { name: "opens", label: "Term opening date", type: "date" },
      { name: "closes", label: "Term closing date", type: "date" },
      { name: "nextOpens", label: "Next term begins", type: "date" },
      { name: "feesDue", label: "Fees payment deadline", type: "date" },
      { name: "theme", label: "Theme (printed on report cards)", hint: "e.g. It starts with me", full: true }
    ];
    const t = termInfo();
    content.innerHTML = `${heading("Termly Settings", "Manage academic years here, choose the current term and set key dates. The separate Academic Years menu has been removed.")}
      <div class="summary-grid">
        <div class="mini-stat"><span>Current term</span><strong>${esc(termTag())}</strong></div>
        <div class="mini-stat"><span>Opens</span><strong>${fmtDate(t.opens)}</strong></div>
        <div class="mini-stat"><span>Closes</span><strong>${fmtDate(t.closes)}</strong></div>
        <div class="mini-stat"><span>Next term</span><strong>${fmtDate(t.nextOpens)}</strong></div>
      </div>
      ${card("Term Details", `<form id="tsForm" novalidate>${formFields(fields, t, "ts")}
        <p class="muted small pad-t">Changing the term starts a fresh set of marks and fee payments. Earlier terms are kept.</p>
        <div class="form-actions"><button type="submit" class="btn btn-primary">${icon("save")}<span>Save Settings</span></button></div></form>`)}`;
    const form = document.getElementById("tsForm");
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = readFields(form, fields);
      data.year = String(data.year);
      if (data.opens && data.closes && data.opens > data.closes) return toast("The closing date must be after the opening date.");
      if (save("term", data)) { if(SSDB.syncTermSettings) SSDB.syncTermSettings(data).then(r=>{if(!r?.ok)toast(`Term settings could not be saved to Supabase: ${r?.error}`,"error");else toast("Term settings saved to Supabase.","success");}); pages["term-settings"](); }
    });
  };

  /* ---------- SCHOOL FEES ---------- */
  pages["school-fees"] = (params = {}) => {
    const preset = params.id ? findStudent(params.id) : null;
    const structure = fees();
    content.innerHTML = `${heading("School Fees", `Set fees per class and record payments for ${termTag()}.`)}
      <div class="page-stack">
        ${card("Record Fee Payment", `<form id="payForm" novalidate>
          <div class="ss-form-grid">
            <label class="field" for="payClass"><span>Class</span><select id="payClass">${opts(CLASSES, preset?.class || "", "All classes")}</select></label>
            <label class="field" for="payStudent"><span>Student <b class="req">*</b></span><select id="payStudent" name="studentId" required></select></label>
            <label class="field" for="payAmount"><span>Amount paid <b class="req">*</b></span><input id="payAmount" name="amount" type="number" min="1" step="any" required></label>
            <label class="field" for="payMethod"><span>Payment method</span><select id="payMethod" name="method">${opts(PAY_METHODS, "Cash")}</select></label>
            <label class="field" for="payDate"><span>Date</span><input id="payDate" name="date" type="date" value="${todayISO()}"></label>
            <label class="field" for="payNote"><span>Reference / note</span><input id="payNote" name="note" placeholder="e.g. Mobile money transaction ID"></label>
          </div>
          <div id="payInfo" class="pay-info"></div>
          <div class="form-actions"><button type="submit" class="btn btn-primary">${icon("payments")}<span>Record Payment</span></button></div>
        </form>`)}
        ${card(`Fee Structure — ${termTag()}`, `<div class="table-wrap"><table class="data-table edit-table"><thead><tr><th>Class</th><th>Day scholar fee</th><th>Boarding fee</th></tr></thead><tbody>
          ${CLASSES.map(c => `<tr><td><strong>${esc(c)}</strong></td>
            <td><input type="number" class="cell-input" min="0" step="any" data-class="${esc(c)}" data-kind="day" value="${esc(structure[c]?.day ?? 0)}" aria-label="${esc(c)} day fee"></td>
            <td><input type="number" class="cell-input" min="0" step="any" data-class="${esc(c)}" data-kind="boarder" value="${esc(structure[c]?.boarder ?? 0)}" aria-label="${esc(c)} boarding fee"></td></tr>`).join("")}
          </tbody></table></div>
          <div class="form-actions">${btn("Save Fee Structure", "save", "btn-primary", 'id="feeSave"')}</div>`, `<span class="muted small">Amounts in ${esc(settings().currency)}</span>`, "fee-structure")}
      </div>`;

    const clsSel = document.getElementById("payClass");
    const stSel = document.getElementById("payStudent");
    const info = document.getElementById("payInfo");
    const form = document.getElementById("payForm");

    function fillStudents(selected = "") {
      stSel.innerHTML = opts(activeStudents(clsSel.value).map(s => [s.id, `${s.name} — ${s.admNo} (${s.class})`]), selected, "Select a student");
      showInfo();
    }
    function showInfo() {
      const s = findStudent(stSel.value);
      if (!s) { info.innerHTML = ""; return; }
      const exp = expectedFee(s);
      const paid = paidThisTerm(s.id);
      info.innerHTML = `<span>Fees payable: <strong>${money(exp)}</strong></span><span>Paid: <strong class="text-green">${money(paid)}</strong></span><span>Balance: <strong class="text-red">${money(Math.max(0, exp - paid))}</strong></span>`;
    }

    clsSel.addEventListener("change", () => fillStudents());
    stSel.addEventListener("change", showInfo);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const p = recordPayment({ studentId: stSel.value, amount: form.elements.amount.value, method: form.elements.method.value, date: form.elements.date.value, note: form.elements.note.value.trim() });
      if (p) {
        const synced = typeof SSDB.flushPayments === "function" ? await SSDB.flushPayments() : {ok:true};
        if (!synced?.ok) { toast(`Payment is in this browser but Supabase could not save it: ${synced?.error || "Check database access."}`, "error"); return; }
        toast(`Payment saved to Supabase. Receipt ${p.receiptNo}.`);
        form.elements.amount.value = "";
        form.elements.note.value = "";
        showInfo();
        if (await askConfirm(`Payment saved as receipt ${p.receiptNo}. Open the receipt now?`)) navigate("receipts", { id: p.id });
      }
    });
    document.getElementById("feeSave").addEventListener("click", async () => {
      const next = defaultFees();
      content.querySelectorAll(".fee-structure [data-class]").forEach(i => { next[i.dataset.class][i.dataset.kind] = Number(i.value) || 0; });
      if (save("fees", next)) {
        const synced = typeof SSDB.flushFinance === "function" ? await SSDB.flushFinance() : {ok:true};
        if (!synced?.ok) return toast(`Fee structure could not be saved to Supabase: ${synced?.error || "Check database access."}`, "error");
        toast("Fee structure and term invoices saved to Supabase."); showInfo();
      }
    });
    fillStudents(preset?.id || "");
  };

  /* ---------- RECEIPTS ---------- */
  function receiptHTML(p) {
    const s = findStudent(p.studentId);
    const st = settings();
    const logo = getRaw(logoKey);
    const balance = s ? Math.max(0, expectedFee(s) - paidThisTerm(s.id)) : 0;
    return `<div class="receipt">
      <header class="report-head">${logo ? `<img src="${esc(logo)}" alt="School logo">` : ""}
        <div><h2>${esc(schoolName())}</h2><p>${esc([st.address, st.phone, st.email].filter(Boolean).join(" · "))}</p></div></header>
      <h3 class="report-title">OFFICIAL RECEIPT</h3>
      <div class="report-info">
        <p><span>Receipt No.:</span> <strong>${esc(p.receiptNo)}</strong></p><p><span>Date:</span> ${fmtDate(p.date)}</p>
        <p><span>Received from:</span> ${esc(s?.guardianName || "—")}</p><p><span>Student:</span> <strong>${esc(s?.name || "Unknown")}</strong></p>
        <p><span>Class:</span> ${esc(s?.class || "—")}</p>
        <p><span>Term:</span> ${esc(p.term)}</p><p><span>Method:</span> ${esc(p.method)}</p>
      </div>
      <div class="receipt-amount"><span>Amount paid</span><strong>${money(p.amount)}</strong></div>
      ${p.note ? `<p class="muted small">Note: ${esc(p.note)}</p>` : ""}
      <p class="small">Balance for ${esc(termTag())}: <strong>${money(balance)}</strong></p>
      <div class="signatures"><p>Bursar</p><p>Stamp</p></div>
    </div>`;
  }

  pages.receipts = (params = {}) => {
    content.innerHTML = `${heading("Receipts", "All fee payments and their receipts.", btn("Record Payment", "add_card", "btn-primary", 'data-page="school-fees"'))}
      <div id="rcFix"></div>
      <div id="rcView"></div>
      ${card("Payment History", tableShell(["Receipt No.", "Date", "Student", "Class", "Amount", "Method", "Term", "Actions"], "rcBody"),
        `<input type="search" id="rcSearch" class="table-search" placeholder="Search receipts…" aria-label="Search receipts">`)}`;
    const body = document.getElementById("rcBody");
    const view = document.getElementById("rcView");
    const search = document.getElementById("rcSearch");

    function show(id) {
      const p = load("payments", []).find(x => x.id === id);
      if (!p) { view.innerHTML = ""; return; }
      view.innerHTML = card(`Receipt ${p.receiptNo}`, `<div id="rcPrintable">${receiptHTML(p)}</div>`,
        btn("Print", "print", "btn-light btn-sm", 'id="rcPrint"') + btn("Close", "close", "btn-light btn-sm", 'id="rcClose"'));
      document.getElementById("rcPrint").addEventListener("click", () => printArea(document.getElementById("rcPrintable")));
      document.getElementById("rcClose").addEventListener("click", () => { view.innerHTML = ""; });
      view.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function draw() {
      const q = search.value.trim().toLowerCase();
      const students = Object.fromEntries(allStudents().map(s => [s.id, s]));
      const list = load("payments", []).filter(p => !q || [p.receiptNo, students[p.studentId]?.name, p.method, p.term].some(v => String(v || "").toLowerCase().includes(q)));
      body.innerHTML = list.length ? list.map(p => `<tr><td><strong>${esc(p.receiptNo)}</strong></td><td>${fmtDate(p.date)}</td>
          <td>${esc(students[p.studentId]?.name || "Deleted student")}</td><td>${esc(students[p.studentId]?.class || "—")}</td>
          <td class="text-green"><strong>${money(p.amount)}</strong></td><td>${esc(p.method)}</td><td>${esc(p.term)}</td>
          <td class="actions-col">${iconBtn("visibility", "View receipt", `data-view="${p.id}"`)}${iconBtn("delete", "Delete payment", `data-del="${p.id}"`, "danger")}</td></tr>`).join("")
        : emptyRow(8, "No payments recorded yet.");
    }

    body.addEventListener("click", async event => {
      const v = event.target.closest("[data-view]");
      const del = event.target.closest("[data-del]");
      if (v) show(v.dataset.view);
      else if (del && await askConfirm("Delete this payment? The student's balance will go up by this amount.")) {
        if (!save("payments", load("payments", []).filter(p => p.id !== del.dataset.del))) return;
        const synced = typeof SSDB.flushPayments === "function" ? await SSDB.flushPayments() : {ok:true};
        if (!synced?.ok) return toast(`Payment deletion could not be saved to Supabase: ${synced?.error || "Check database access."}`, "error");
        view.innerHTML = ""; draw(); toast("Payment deleted from Supabase.");
      }
    });
    // Older versions saved the admission fee as money received. Let the user turn those entries into fees payable.
    const fix = document.getElementById("rcFix");
    const oldEntries = () => load("payments", []).filter(p => p.admissionOf);
    function drawFix() {
      const list = oldEntries();
      fix.innerHTML = list.length ? card("Old admission entries", `<p class="muted pad-b">${list.length} entr${list.length === 1 ? "y" : "ies"} totalling <strong>${money(list.reduce((n, p) => n + Number(p.amount || 0), 0))}</strong> were saved at admission as payments received. If these are amounts the students are meant to pay, convert them.</p>
        <div class="form-actions left">${btn("Convert to Fees Payable", "sync_alt", "btn-primary", 'id="rcConvert"')}</div>`) : "";
    }
    fix.addEventListener("click", async event => {
      if (!event.target.closest("#rcConvert")) return;
      if (!await askConfirm("Convert these admission entries to fees payable? Their receipts will be deleted and the students will show as owing those amounts. Do not continue if any of this money was really received. Export a backup first.")) return;
      const amounts = {};
      oldEntries().forEach(p => { amounts[p.studentId] = Number(p.amount) || 0; });
      const students = allStudents().map(s => (s.id in amounts ? { ...s, feePayable: ownFee(amounts[s.id], s.class, s.status) } : s));
      if (!save("students", students) || !save("payments", load("payments", []).filter(p => !p.admissionOf))) return;
      view.innerHTML = "";
      drawFix();
      draw();
      toast("Admission entries converted to fees payable.");
    });
    search.addEventListener("input", draw);
    drawFix();
    draw();
    if (params.id) show(params.id);
  };

  /* ---------- FEES BALANCES ---------- */
  pages["fees-balances"] = () => {
    content.innerHTML = `${heading("Fees Balances", `Outstanding fees per student for ${termTag()}.`, btn("Publish to Parents Portal", "publish", "btn-primary", 'id="fbPublish"') + btn("Export CSV", "download", "btn-light", 'id="fbExport"'))}
      <div class="summary-grid" id="fbSummary"></div>
      <section class="content-card">
        <div class="toolbar">
          <input type="search" id="fbSearch" class="table-search grow" placeholder="Search student…" aria-label="Search students">
          <select id="fbClass" aria-label="Filter by class">${opts(CLASSES, "", "All classes")}</select>
          <select id="fbState" aria-label="Filter by balance">${opts([["due", "With balance"], ["clear", "Cleared"]], "", "All students")}</select>
        </div>
        ${tableShell(["Learner's ID", "Name", "Class", "Status", "Fees Payable", "Paid", "Balance", "Action"], "fbBody")}
      </section>`;
    const body = document.getElementById("fbBody");
    const search = document.getElementById("fbSearch");
    const clsSel = document.getElementById("fbClass");
    const stateSel = document.getElementById("fbState");
    let rows = [];

    function draw() {
      const payments = load("payments", []);
      const q = search.value.trim().toLowerCase();
      const base = activeStudents(clsSel.value).map(s => {
        const expected = expectedFee(s);
        const paid = paidThisTerm(s.id, payments);
        return { s, expected, paid, balance: expected - paid };
      });
      rows = base.filter(r => (!q || [r.s.name, r.s.admNo].some(v => String(v || "").toLowerCase().includes(q))) &&
        (!stateSel.value || (stateSel.value === "due" ? r.balance > 0 : r.balance <= 0)));
      const tot = k => base.reduce((sum, r) => sum + r[k], 0);
      document.getElementById("fbSummary").innerHTML = `
        <div class="mini-stat"><span>Fees payable</span><strong>${money(tot("expected"))}</strong></div>
        <div class="mini-stat"><span>Collected</span><strong class="text-green">${money(tot("paid"))}</strong></div>
        <div class="mini-stat"><span>Outstanding</span><strong class="text-red">${money(base.reduce((sum, r) => sum + Math.max(0, r.balance), 0))}</strong></div>
        <div class="mini-stat"><span>Students with balance</span><strong>${base.filter(r => r.balance > 0).length}</strong></div>`;
      body.innerHTML = rows.length ? rows.map(r => `<tr><td>${esc(r.s.admNo)}</td><td><strong>${esc(r.s.name)}</strong></td><td>${esc(r.s.class)}</td>
          <td>${statusLabel(r.s.status)}</td><td>${money(r.expected)}</td><td class="text-green">${money(r.paid)}</td>
          <td>${r.balance > 0 ? `<strong class="text-red">${money(r.balance)}</strong>` : `<span class="badge badge-green">${r.balance < 0 ? `Overpaid ${money(-r.balance)}` : "Cleared"}</span>`}</td>
          <td class="actions-col">${iconBtn("payments", "Record payment", `data-page="school-fees" data-id="${r.s.id}"`)}</td></tr>`).join("")
        : emptyRow(8, activeStudents().length ? "No students match your filters." : "No students yet.");
    }

    [search, clsSel, stateSel].forEach(el => el.addEventListener("input", draw));
    document.getElementById("fbPublish").addEventListener("click", async event => {
      const list = activeStudents();
      if (!list.length) return toast("There are no students to publish.");
      if (!await askConfirm(`Publish ${termTag()} fee balances and payment history for ${list.length} learner(s) to the Parents Portal? Each parent will see only their own child's figures.`)) return;
      const button = event.currentTarget; button.disabled = true;
      const payments = load("payments", []).filter(p => !p.admissionOf);
      const byId = Object.fromEntries(allStudents().map(s => [s.id, s]));
      const t = termInfo();
      const result = await portalPublish({
        action: "fees_sync", currency: settings().currency || "UGX",
        term: { label: termTag(), opens: t.opens, closes: t.closes, nextOpens: t.nextOpens, feesDue: t.feesDue },
        statements: list.map(s => ({ learnerId: s.admNo, payable: expectedFee(s), paid: paidThisTerm(s.id, payments) })),
        payments: payments.filter(p => byId[p.studentId]?.admNo).map(p => ({ id: p.id, learnerId: byId[p.studentId].admNo, receiptNo: p.receiptNo, date: p.date, amount: p.amount, method: p.method, term: p.term }))
      });
      button.disabled = false;
      if (!result.ok) return toast(`Could not publish to the Parents Portal: ${result.error}`, "error");
      toast(`Published ${result.statements} fee statement(s) to the Parents Portal.${result.missing?.length ? ` ${result.missing.length} learner(s) are not in MySQL yet.` : ""}`);
    });
    document.getElementById("fbExport").addEventListener("click", () => {
      if (!rows.length) return toast("Nothing to export.");
      exportCSV("fees-balances.csv", ["Learner's ID", "Name", "Class", "Status", "Guardian Phone", "Fees Payable", "Paid", "Balance"],
        rows.map(r => [r.s.admNo, r.s.name, r.s.class, statusLabel(r.s.status), r.s.guardianPhone, r.expected, r.paid, r.balance]));
    });
    draw();
  };

  /* ---------- EXPENDITURE ---------- */
  pages.expenditure = () => crudPage({
    key: "expenses", title: "Expenditure", sub: "Record and track school spending.",
    formTitle: "Record Expense", listTitle: "Expenses", empty: "No expenses recorded yet.",
    defaults: () => ({ date: todayISO(), method: "Cash" }),
    fields: [
      { name: "date", label: "Date", type: "date", required: true },
      { name: "category", label: "Category", type: "select", options: EXPENSE_CATEGORIES, required: true },
      { name: "amount", label: "Amount", type: "number", required: true, min: 1 },
      { name: "paidTo", label: "Paid to" },
      { name: "method", label: "Payment method", type: "select", options: PAY_METHODS },
      { name: "description", label: "Description", full: true }
    ],
    columns: [
      { label: "Date", html: r => fmtDate(r.date) },
      { label: "Category", html: r => `<span class="badge badge-grey">${esc(r.category)}</span>` },
      { label: "Description", html: r => esc(r.description || "—") },
      { label: "Paid to", html: r => esc(r.paidTo || "—") },
      { label: "Method", html: r => esc(r.method || "—") },
      { label: "Amount", html: r => `<strong class="text-red">${money(r.amount)}</strong>` }
    ],
    sort: (a, b) => String(b.date).localeCompare(String(a.date)),
    summary: items => {
      const total = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
      const month = todayISO().slice(0, 7);
      const thisMonth = items.filter(i => String(i.date).startsWith(month)).reduce((sum, i) => sum + Number(i.amount || 0), 0);
      const byCat = EXPENSE_CATEGORIES.map(c => [c, items.filter(i => i.category === c).reduce((sum, i) => sum + Number(i.amount || 0), 0)]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
      return `<div class="summary-grid">
        <div class="mini-stat"><span>Total spent</span><strong class="text-red">${money(total)}</strong></div>
        <div class="mini-stat"><span>This month</span><strong>${money(thisMonth)}</strong></div>
        <div class="mini-stat"><span>Biggest category</span><strong>${esc(byCat[0]?.[0] || "—")}</strong></div>
        <div class="mini-stat"><span>Records</span><strong>${items.length}</strong></div></div>`;
    }
  });

  /* ---------- CONTACT MANAGEMENT + PARENT PORTAL ACCOUNTS ---------- */
  pages.contacts = () => {
    let contacts=[], learners=[], editing=null;
    content.innerHTML=`${heading('Contact Management','Manage guardian records and learner links. Parent portal accounts are created automatically for every admitted learner.')}
      <div class="page-stack">
        ${card('Guardian Contact Details',`<form id="guardianContactForm" novalidate><div class="ss-form-grid">
          <label class="field"><span>Full name *</span><input name="full_name" required minlength="3"></label>
          <label class="field"><span>Relationship</span><select name="relationship"><option>Father</option><option>Mother</option><option>Guardian</option><option>Other</option></select></label>
          <label class="field"><span>Phone number</span><input name="phone" type="tel" placeholder="+256…"></label>
          <label class="field"><span>Email address</span><input name="email" type="email"></label>
          <label class="field"><span>Occupation</span><input name="occupation"></label>
          <label class="field"><span>Address</span><input name="address"></label>
          <label class="field field-full"><span>Link learner(s)</span><select name="student_ids" id="guardianLearners" multiple size="5"></select><small class="field-hint">Hold Ctrl (Windows) to select more than one learner.</small></label>
        </div><div class="form-actions"><button type="button" class="btn btn-light" id="guardianCancel" hidden>Cancel edit</button><button class="btn btn-primary" type="submit"><span class="material-symbols-outlined">save</span> Save Contact</button></div></form>`)}
        ${card('Guardian Directory',`<div class="toolbar"><input id="guardianSearch" class="table-search grow" type="search" placeholder="Search name, phone, email or learner"></div>${tableShell(['Guardian','Relationship','Phone / Email','Linked Learners','Portal Account','Actions'],'guardianContactRows')}`)}
      </div>`;
    const form=document.getElementById('guardianContactForm'),body=document.getElementById('guardianContactRows'),learnerSelect=document.getElementById('guardianLearners');
    const reset=()=>{editing=null;form.reset();[...learnerSelect.options].forEach(o=>o.selected=false);document.getElementById('guardianCancel').hidden=true;};
    const draw=()=>{const q=document.getElementById('guardianSearch').value.trim().toLowerCase();const rows=contacts.filter(g=>[g.full_name,g.phone,g.email,g.relationship,...g.learners.map(l=>l.name+' '+l.admission_no)].join(' ').toLowerCase().includes(q));body.innerHTML=rows.length?rows.map(g=>`<tr><td><strong>${esc(g.full_name)}</strong><br><small>${esc(g.occupation||'')}</small></td><td>${esc(g.relationship||'—')}</td><td>${esc(g.phone||'—')}<br><small>${esc(g.email||'')}</small></td><td>${g.learners.map(l=>`${esc(l.name)} <small>(${esc(l.admission_no)})</small>`).join('<br>')||'—'}</td><td>${g.learners.length?g.learners.map(l=>`${esc(l.admission_no)}: ${l.portal_account?'<span class="badge badge-green">Created</span>':'<span class="badge badge-grey">Pending</span>'}`).join('<br>'):'—'}</td><td class="row-actions"><button class="icon-btn" title="Edit" data-gedit="${g.id}"><span class="material-symbols-outlined">edit</span></button><button class="icon-btn danger" title="Delete" data-gdelete="${g.id}"><span class="material-symbols-outlined">delete</span></button></td></tr>`).join(''):emptyRow(6,'No guardian contacts found.');};
    (async()=>{try{[contacts,learners]=await Promise.all([SSDB.listGuardianContacts(),SSDB.listContactLearners()]);learnerSelect.innerHTML=learners.map(l=>`<option value="${l.id}">${esc(l.name)} — ${esc(l.admission_no)} (${esc(l.class_name)} ${esc(l.stream)})</option>`).join('');draw();}catch(e){toast(`Could not load contacts: ${e.message}`,'error');}})();
    form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const fd=new FormData(form);const record={id:editing,full_name:fd.get('full_name').trim(),relationship:fd.get('relationship'),phone:fd.get('phone').trim(),email:fd.get('email').trim(),occupation:fd.get('occupation').trim(),address:fd.get('address').trim(),student_ids:[...learnerSelect.selectedOptions].map(o=>o.value)};try{await SSDB.saveGuardianContact(record);contacts=await SSDB.listGuardianContacts();reset();draw();toast('Guardian contact and linked learner portal accounts saved to Supabase.','success');}catch(err){toast(`Could not save contact: ${err.message}`,'error');}});
    document.getElementById('guardianCancel').addEventListener('click',reset);document.getElementById('guardianSearch').addEventListener('input',draw);
    body.addEventListener('click',async e=>{const edit=e.target.closest('[data-gedit]'),del=e.target.closest('[data-gdelete]');if(edit){const g=contacts.find(x=>String(x.id)===edit.dataset.gedit);if(!g)return;editing=g.id;for(const k of ['full_name','relationship','phone','email','occupation','address'])form.elements[k].value=g[k]||'';const ids=new Set(g.learners.map(l=>String(l.id)));[...learnerSelect.options].forEach(o=>o.selected=ids.has(o.value));document.getElementById('guardianCancel').hidden=false;form.scrollIntoView({behavior:'smooth',block:'start'});}else if(del){const g=contacts.find(x=>String(x.id)===del.dataset.gdelete);if(!g||!confirm(`Delete contact ${g.full_name}? This removes guardian links too.`))return;try{await SSDB.deleteGuardianContact(g.id);contacts=await SSDB.listGuardianContacts();draw();toast('Contact deleted.','success');}catch(err){toast(`Delete failed: ${err.message}`,'error');}}});
  };

  /* ---------- GET SYSTEM SUPPORT ---------- */
  pages.support = () => {
    const faqs = [
      ["Where is my data saved?", "Right now all records are saved in this web browser on this computer. Use General Settings → Export backup regularly, and connect a database before using the system on several computers."],
      ["How do I add the school logo?", "Open the profile menu at the top right and choose Profile Settings, then upload the logo and save."],
      ["How are positions and aggregates calculated?", "O'Level positions rank students by total marks (the average of the chosen examinations in each subject). A'Level positions rank by points, then total marks. Aggregates and points come from the Grading Scale page."],
      ["Why does a student's balance look wrong?", "Check the class fees under School fees, any special Fees Payable amount under Update Student Data, that the student's study status (boarder or day) is correct, and that the current term under Termly Settings is right."]
    ];
    const fields = [
      { name: "subject", label: "Subject", required: true },
      { name: "category", label: "Category", type: "select", options: ["Technical problem", "Question", "Feature request", "Training", "Other"], required: true },
      { name: "priority", label: "Priority", type: "select", options: ["Low", "Normal", "High", "Urgent"], required: true },
      { name: "contact", label: "Your phone or email", required: true },
      { name: "details", label: "Describe the issue", type: "textarea", required: true, full: true }
    ];
    content.innerHTML = `${heading("Get System Support", "Help, answers and ways to reach the Smart Scholar team.")}
      <div class="support-grid">
        <div class="support-card">${icon("call")}<h3>Call us</h3><p>${esc(SUPPORT.phone)}</p><small>${esc(SUPPORT.hours)}</small></div>
        <div class="support-card">${icon("chat")}<h3>WhatsApp</h3><p>${esc(SUPPORT.whatsapp)}</p><small>Send a message any time</small></div>
        <div class="support-card">${icon("mail")}<h3>Email</h3><p><a href="mailto:${esc(SUPPORT.email)}">${esc(SUPPORT.email)}</a></p><small>We reply within one working day</small></div>
      </div>
      <div class="page-stack">
        ${card("Frequently Asked Questions", `<div class="faq">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`)}
        ${card("Open a Support Request", `<form id="spForm" novalidate>${formFields(fields, { category: "Question", priority: "Normal" }, "sp")}
          <div class="form-actions"><button type="submit" class="btn btn-primary">${icon("send")}<span>Submit Request</span></button></div></form>`)}
        ${card("My Requests", tableShell(["Date", "Subject", "Category", "Priority", "Status"], "spList"))}
      </div>`;
    const form = document.getElementById("spForm");
    function drawList() {
      const list = load("tickets", []);
      document.getElementById("spList").innerHTML = list.length ? list.map(t => `<tr><td>${fmtDate(t.date)}</td><td><strong>${esc(t.subject)}</strong></td><td>${esc(t.category)}</td>
        <td><span class="badge ${t.priority === "Urgent" || t.priority === "High" ? "badge-red" : "badge-grey"}">${esc(t.priority)}</span></td><td><span class="badge badge-blue">Open</span></td></tr>`).join("")
        : emptyRow(5, "No support requests yet.");
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const list = load("tickets", []);
      list.unshift({ id: uid(), date: todayISO(), ...readFields(form, fields) });
      if (save("tickets", list)) {
        toast("Support request saved. Please also call or email the support team.");
        fillFields(form, fields, { category: "Question", priority: "Normal" });
        drawList();
      }
    });
    drawList();
  };

  /* =====================================================================
     USERS, ROLES AND SECURITY
  ===================================================================== */
  const ROLES = ["Administrator", "Headteacher", "Deputy Headteacher", "Director of Studies", "Bursar", "Class Teacher", "Subject Teacher", "Secretary / Registrar"];
  const SECURITY_QUESTIONS = ["What is the name of the primary school you attended?", "What is your mother's maiden name?", "In which district (or village) were you born?",
    "What was the name of your first teacher?", "What is the name of your best childhood friend?", "What was the make of the first vehicle or motorbike you rode in?"];
  const SESSION_KEY = "smartScholarSession";
  const users = () => load("users", []);
  const saveUsers = list => save("users", list);
  const emailKey = v => String(v || "").trim().toLowerCase();
  const usedEmails = () => new Set([...load("usedEmails", []), ...users().map(u => emailKey(u.email)).filter(Boolean)]);
  function reserveEmail(email) { const set = usedEmails(); set.add(emailKey(email)); save("usedEmails", [...set]); }
  async function hashText(text) {
    try { if (window.crypto?.subtle) { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); } } catch { /* fall through */ }
    let h = 5381; for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return "f" + h.toString(16);
  }
  const newSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  const hashPassword = (pw, salt) => hashText(`${salt}:${pw}`);
  function tempPassword() {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    return [...crypto.getRandomValues(new Uint32Array(9))].map(n => chars[n % chars.length]).join("") + "7a";
  }
  function passwordProblem(pw) {
    if (pw.length < 8) return "Use at least 8 characters.";
    if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Use both letters and numbers.";
    return "";
  }
  function strengthOf(pw) {
    let n = 0; if (pw.length >= 8) n++; if (pw.length >= 12) n++; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++; if (/\d/.test(pw)) n++; if (/[^A-Za-z0-9]/.test(pw)) n++;
    return n <= 1 ? ["Weak", 1] : n <= 3 ? ["Fair", 2] : ["Strong", 3];
  }
  function ensureAdmin() {
    if (users().length) return;
    saveUsers([{ id: uid(), name: "Administrator", email: "", phone: "", role: "Administrator", active: true, salt: "", passHash: "", mustChange: false, createdOn: todayISO() }]);
  }
  function currentUser() {
    ensureAdmin();
    let id = null; try { id = JSON.parse(getRaw(SESSION_KEY) || "null")?.id; } catch { /* ignore */ }
    const list = users();
    return list.find(u => u.id === id) || list.find(u => u.role === "Administrator" && u.active) || list[0];
  }
  const activeAdmins = () => users().filter(u => u.role === "Administrator" && u.active);
  function imageToDataURL(file, max = 320, type = "image/jpeg") {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type)) return reject(new Error("Please choose an image file (JPG or PNG)."));
      if (file.size > 5000000) return reject(new Error("That image is larger than 5 MB. Choose a smaller one."));
      const fr = new FileReader();
      fr.onerror = () => reject(new Error("Could not read that file."));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("That image could not be opened."));
        img.onload = () => {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL(type, 0.85));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  const avatarHTML = (u, cls = "") => u.photo ? `<img class="user-avatar ${cls}" src="${u.photo}" alt="">` : `<span class="user-avatar ${cls}">${esc((u.name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase())}</span>`;

  /* ---------- USER SETTINGS (Supabase profile + security) ---------- */
  pages["user-settings"] = async () => {
    content.innerHTML = `${heading("User Settings", "Manage your signed-in Supabase profile and password.")}<div class="page-stack"><section class="content-card"><p class="muted">Loading your profile from Supabase…</p></section></div>`;
    try {
      let me = await SSDB.getCurrentProfile();
      let photo = me.avatar_url || "";
      const initials = name => esc(String(name || "?").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase());
      const avatar = () => photo ? `<img class="user-avatar big" src="${photo}" alt="Profile photo">` : `<span class="user-avatar big">${initials(me.full_name)}</span>`;
      content.innerHTML = `${heading("User Settings", "Manage your signed-in Supabase profile and password.")}
        <div class="page-stack">
          <section class="content-card profile-hero"><div id="usAvatar">${avatar()}</div><div class="profile-hero-text"><h2>${esc(me.full_name || "User")}</h2><p>${esc(me.email)}</p><span class="badge badge-blue">${esc(me.role || "User")}</span></div>
            <div class="profile-hero-actions"><label class="btn btn-light" for="usPhoto">${icon("photo_camera")}<span>Change photo</span></label><input type="file" id="usPhoto" accept="image/*" hidden>${btn("Remove", "delete", "btn-light", 'id="usPhotoRemove"')}</div></section>
          ${card("Profile details", `<form id="usForm" novalidate><div class="ss-form-grid">
            <label class="field"><span>Full name *</span><input name="full_name" required value="${esc(me.full_name || "")}"></label>
            <label class="field"><span>Email address *</span><input name="email" type="email" required value="${esc(me.email || "")}"><small class="field-hint">Supabase may send a confirmation email when you change this address.</small></label>
            <label class="field"><span>Phone number</span><input name="phone" type="tel" value="${esc(me.phone || "")}"></label>
            <label class="field"><span>Job title</span><input name="job_title" value="${esc(me.job_title || "")}"></label>
          </div><div class="form-actions"><button class="btn btn-primary" type="submit">${icon("save")}<span>Save Profile</span></button></div></form>`)}
          ${card("Change password", `<form id="usPwForm" autocomplete="off"><div class="ss-form-grid">
            <label class="field"><span>New password *</span><input name="password" type="password" minlength="8" autocomplete="new-password" required></label>
            <label class="field"><span>Confirm new password *</span><input name="confirm" type="password" autocomplete="new-password" required></label>
          </div><p class="muted small pad-t">Use at least 8 characters. Choose a password that is difficult to guess.</p><div class="form-actions"><button class="btn btn-primary" type="submit">${icon("lock_reset")}<span>Update Password</span></button></div></form>`)}
        </div>`;
      const refreshAvatar = () => { document.getElementById("usAvatar").innerHTML = avatar(); };
      document.getElementById("usPhoto").addEventListener("change", async e => {
        const file = e.target.files?.[0]; if (!file) return;
        try { photo = await imageToDataURL(file, 320, "image/jpeg"); me = await SSDB.updateCurrentProfile({ ...me, avatar_url: photo }); refreshAvatar(); toast("Profile photo saved to Supabase."); }
        catch (err) { toast(err.message || "Could not save profile photo.", "error"); }
        e.target.value = "";
      });
      document.getElementById("usPhotoRemove").addEventListener("click", async () => {
        try { photo = ""; me = await SSDB.updateCurrentProfile({ ...me, avatar_url: "" }); refreshAvatar(); toast("Profile photo removed."); }
        catch (err) { toast(err.message || "Could not remove profile photo.", "error"); }
      });
      document.getElementById("usForm").addEventListener("submit", async e => {
        e.preventDefault(); const f=e.currentTarget.elements;
        const full_name=f.full_name.value.trim(), email=f.email.value.trim();
        if(full_name.length<3) return toast("Please enter your full name.","warning");
        if(!validEmail(email)) return toast("Please enter a valid email address.","warning");
        const submit=e.currentTarget.querySelector('[type="submit"]'); submit.disabled=true;
        try { me=await SSDB.updateCurrentProfile({full_name,email,phone:f.phone.value.trim(),job_title:f.job_title.value.trim(),avatar_url:photo}); toast("Profile details saved to Supabase. If you changed your email, check your inbox to confirm it."); pages["user-settings"](); }
        catch(err){toast(err.message||"Could not update profile.","error");submit.disabled=false;}
      });
      document.getElementById("usPwForm").addEventListener("submit", async e => {
        e.preventDefault(); const f=e.currentTarget.elements, password=f.password.value;
        const problem=passwordProblem(password); if(problem) return toast(problem,"warning");
        if(password!==f.confirm.value) return toast("The passwords do not match.","warning");
        const submit=e.currentTarget.querySelector('[type="submit"]');submit.disabled=true;
        try { const r=await window.supabaseClient.auth.updateUser({password}); if(r.error) throw r.error; e.currentTarget.reset(); toast("Your Supabase password has been updated."); }
        catch(err){toast(err.message||"Could not update password.","error");submit.disabled=false;}
      });
    } catch (err) {
      content.innerHTML = `${heading("User Settings", "Manage your signed-in Supabase profile and password.")}${card("Profile unavailable", `<p class="muted">${esc(err.message || "Could not load your profile from Supabase.")}</p><button class="btn btn-primary" id="usRetry">${icon("refresh")}<span>Try again</span></button>`)}`;
      document.getElementById("usRetry")?.addEventListener("click", () => pages["user-settings"]());
    }
  };

  /* ---------- SYSTEM USERS (Supabase Auth + profiles) ---------- */
  pages["system-users"] = async () => {
    const roleCodes = { "Administrator":"administrator", "Headteacher":"head_teacher", "Deputy Headteacher":"deputy_head_teacher", "Director of Studies":"director_of_studies", "Bursar":"bursar", "Class Teacher":"teacher", "Subject Teacher":"teacher", "Secretary / Registrar":"secretary" };
    const roleNames = { administrator:"Administrator", head_teacher:"Headteacher", deputy_head_teacher:"Deputy Headteacher", director_of_studies:"Director of Studies", bursar:"Bursar", teacher:"Teacher", secretary:"Secretary / Registrar" };
    let rows=[]; let editing=null;
    content.innerHTML = `${heading("System Users", "Create and manage real Supabase login accounts and access roles.")}<div class="page-stack"><section class="content-card"><p class="muted">Loading user accounts from Supabase…</p></section></div>`;
    const escapeAttr = v => esc(v ?? "");
    const render = () => {
      content.innerHTML = `${heading("System Users", "Create and manage real Supabase login accounts and access roles.")}
        <div class="page-stack">
          ${card(editing ? "Edit User" : "Add User", `<form id="suForm" autocomplete="off"><div class="ss-form-grid">
            <label class="field"><span>Full name *</span><input name="name" required></label>
            <label class="field"><span>Email address *</span><input name="email" type="email" required></label>
            <label class="field"><span>Phone number</span><input name="phone" type="tel"></label>
            <label class="field"><span>Job title</span><input name="job_title"></label>
            <label class="field"><span>System role *</span><select name="role">${opts(ROLES,"Class Teacher")}</select></label>
          </div><p class="muted small pad-t">A real Supabase Auth account will be created. A temporary password will be displayed once after creation.</p>
          <div class="form-actions">${btn("Cancel", "close", "btn-light", 'id="suCancel"')}
            <button class="btn btn-primary" type="submit" id="suSubmit">${icon(editing?"save":"person_add")}<span>${editing?"Update User":"Create User"}</span></button></div></form>`)}
          ${card("Registered users", `<div class="toolbar"><input type="search" id="suSearch" class="table-search grow" placeholder="Search name, email or role" aria-label="Search users"><button class="btn btn-light btn-sm" id="suRefresh">${icon("refresh")}<span>Refresh</span></button></div>${tableShell(["User","Role","Status","Last login","Actions"],"suBody")}`)}
        </div>`;
      const form=document.getElementById("suForm"), body=document.getElementById("suBody");
      const draw=()=>{
        const q=document.getElementById("suSearch").value.trim().toLowerCase();
        const list=rows.filter(u=>[u.name,u.email,u.role].some(v=>String(v||"").toLowerCase().includes(q)));
        body.innerHTML=list.length?list.map(u=>`<tr${u.active?"":' class="row-muted"'}><td><div class="user-cell"><span class="user-avatar">${escapeAttr(String(u.name||"?").split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase())}</span><div><strong>${escapeAttr(u.name)}</strong><br><small class="muted">${escapeAttr(u.email)}</small></div></div></td><td>${escapeAttr(roleNames[u.role]||u.role)}</td><td><span class="badge ${u.active?"badge-green":"badge-red"}">${u.active?"Active":"Disabled"}</span></td><td>${u.last_login?escapeAttr(fmtDate(u.last_login)):"Never"}</td><td class="row-actions">${iconBtn("edit","Edit user",`data-edit="${escapeAttr(u.id)}"`)}${iconBtn("lock_reset","Reset password",`data-reset="${escapeAttr(u.id)}"`)}${iconBtn(u.active?"block":"check_circle",u.active?"Disable user":"Enable user",`data-toggle="${escapeAttr(u.id)}"`)}</td></tr>`).join(""):emptyRow(5,"No users match your search.");
      };
      form.elements.role.value=editing?.role? (Object.keys(roleCodes).find(k=>roleCodes[k]===editing.role)||"Class Teacher"):"Class Teacher";
      if(editing){form.elements.name.value=editing.name||"";form.elements.email.value=editing.email||"";form.elements.phone.value=editing.phone||"";form.elements.job_title.value=editing.job_title||"";}
      form.addEventListener("submit",async e=>{
        e.preventDefault();const f=form.elements,name=f.name.value.trim(),email=f.email.value.trim(),role=roleCodes[f.role.value];
        if(name.length<3)return toast("Please enter the user's full name.","warning");if(!validEmail(email))return toast("Please enter a valid email address.","warning");
        const submit=document.getElementById("suSubmit");submit.disabled=true;
        try{
          const payload={action:editing?"update":"create",name,email,phone:f.phone.value.trim(),job_title:f.job_title.value.trim(),role};
          if(editing)payload.user_id=editing.id;
          const result=await SSDB.manageSystemUsers(payload);
          if(!editing){const account=result.user||result;const temp=account.temporary_password||account.temporaryPassword||account.temp_password||account.tempPassword||account.password||result.temporary_password||result.temporaryPassword||result.temp_password||result.tempPassword||result.password;
            if(temp)await openDialog({title:`${name} account created`,icon:"person_add",single:true,confirmText:"Done",copyText:String(temp),message:`Login email: ${email}\nTemporary password: ${temp}\n\nShare these details privately.`});
            else toast("Account created. Check the function response for its temporary password.","success");
          } else toast("User account updated.");
          editing=null;await loadRows();render();
        }catch(err){toast(err.message||"Could not save user account.","error");submit.disabled=false;}
      });
      document.getElementById("suCancel").addEventListener("click",()=>{editing=null;render();});
      document.getElementById("suSearch").addEventListener("input",draw);
      document.getElementById("suRefresh").addEventListener("click",async()=>{try{await loadRows();draw();toast("User list refreshed.");}catch(err){toast(err.message,"error");}});
      body.addEventListener("click",async e=>{
        const b=e.target.closest("button");if(!b)return;const id=b.dataset.edit||b.dataset.reset||b.dataset.toggle;const u=rows.find(x=>String(x.id)===String(id));if(!u)return;
        if(b.dataset.edit){editing=u;render();form.scrollIntoView({behavior:"smooth",block:"start"});return;}
        if(b.dataset.reset){if(!await askConfirm({title:`Reset password for ${u.name}?`,icon:"lock_reset",confirmText:"Reset password",message:"The existing password will stop working and a new temporary password will be generated."}))return;
          try{const r=await SSDB.manageSystemUsers({action:"reset",user_id:u.id});const temp=r.temporary_password||r.temporaryPassword||r.temp_password||r.tempPassword||r.password||r.user?.temporary_password||r.user?.temporaryPassword||r.user?.temp_password||r.user?.tempPassword||r.user?.password;if(!temp)throw new Error("Password reset completed but no temporary password was returned. Check your Edge Function response format.");await openDialog({title:"Password reset",icon:"key",single:true,confirmText:"Done",copyText:String(temp),message:`New temporary password for ${u.name}:\n${temp}\n\nShare privately.`});}catch(err){toast(err.message,"error");}return;}
        if(b.dataset.toggle){const active=!u.active;if(!active&&!await askConfirm({title:`Disable ${u.name}?`,tone:"danger",icon:"block",confirmText:"Disable account",message:"This prevents the user from signing in until the account is enabled again."}))return;
          try{await SSDB.manageSystemUsers({action:"set-active",user_id:u.id,active});toast(`${u.name} ${active?"enabled":"disabled"}.`);await loadRows();draw();}catch(err){toast(err.message||"Could not update account status.","error");}}
      });
      draw();
    };
    const loadRows=async()=>{const r=await SSDB.manageSystemUsers({action:"list"});rows=r.users||[];};
    try{await loadRows();render();}catch(err){content.innerHTML=`${heading("System Users","Manage real Supabase login accounts.")}${card("Unable to load users",`<p class="muted">${esc(err.message||"The request failed.")}</p><p class="muted small">Only an active Administrator can manage system users. Check that your signed-in profile has role <code>administrator</code>.</p><button class="btn btn-primary" id="suRetry">${icon("refresh")}<span>Try again</span></button>`)}`;document.getElementById("suRetry")?.addEventListener("click",()=>pages["system-users"]());}
  };

  /* ---------- SCHOOL SETTINGS ---------- */
  pages.settings = async () => {
    content.innerHTML = `${heading("School Settings", "Loading school profile from Supabase…")}`;
    let schoolRow = null;
    try { schoolRow = await SSDB.getSchoolProfile(); }
    catch (err) { content.innerHTML = `${heading("School Settings", "School profile")}${card("Could not load school profile", `<p class="muted">${esc(err.message || "Check the school_profile table and its Row Level Security policies.")}</p><button class="btn btn-primary" id="gsRetry">${icon("refresh")}<span>Try again</span></button>`)}`; document.getElementById("gsRetry")?.addEventListener("click", () => pages.settings()); return; }
    const st = { ...settings(), schoolName: schoolRow?.school_name || schoolName(), abbr: schoolRow?.school_abbreviation || settings().abbr || "", motto: schoolRow?.motto || settings().motto || "", address: schoolRow?.address || settings().address || "", phone: schoolRow?.phone || settings().phone || "", phone2: schoolRow?.phone2 || settings().phone2 || "", email: schoolRow?.email || settings().email || "", website: schoolRow?.website || settings().website || "", currency: schoolRow?.currency || settings().currency || "UGX", houses: schoolRow?.houses || settings().houses || "" };
    const idFields = [
      { name: "schoolName", label: "School name", required: true },
      { name: "abbr", label: "School abbreviation / code", required: true, hint: "2–6 letters or numbers, e.g. RCT. Used in every Learner's ID: RCT/103/0001" },
      { name: "motto", label: "School motto" }
    ];
    const contactFields = [
      { name: "address", label: "P.O. Box and location", hint: "e.g. P.O. Box 128 Seeta, Mukono", full: true },
      { name: "phone", label: "Phone number 1", type: "tel", hint: "e.g. +256 772 123456" },
      { name: "phone2", label: "Phone number 2", type: "tel" },
      { name: "email", label: "School email", type: "email" },
      { name: "website", label: "Website", hint: "e.g. www.myschool.ac.ug" }
    ];
    const prefFields = [
      { name: "currency", label: "Currency code", hint: "e.g. UGX", required: true },
      { name: "houses", label: "Houses (comma separated)", hint: "e.g. Red, Blue, Green, Yellow" }
    ];
    const all = [...idFields, ...contactFields, ...prefFields];
    content.innerHTML = `${heading("School Settings", "These details appear on report cards, receipts and Learner's IDs.")}
      <form id="gsForm" novalidate><div class="page-stack">
        ${card("School Identity", `${formFields(idFields, st, "gs")}
          <div class="logo-row"><div class="logo-box"><img id="gsLogoPreview" alt="School logo" hidden><span id="gsLogoEmpty" class="material-symbols-outlined">image</span></div>
            <div class="photo-actions"><strong>School logo</strong><small>Shown on report cards, receipts and the sidebar. PNG or JPG, square works best.</small>
              <div><label class="btn btn-light btn-sm" for="gsLogo">${icon("upload")}<span>Upload logo</span></label><input type="file" id="gsLogo" accept="image/*" hidden>
              ${btn("Remove", "delete", "btn-light btn-sm", 'id="gsLogoRemove"')}</div></div></div>`)}
        ${card("Contact Details (shown in the report and receipt header)", formFields(contactFields, st, "gs"))}
        ${card("Report & Receipt Header Preview", `<div class="header-preview" id="gsPreview"></div>`)}
        ${card("Preferences", formFields(prefFields, st, "gs"))}
        <div class="form-actions left">${btn("Save School Settings", "save", "btn-primary", 'type="submit"').replace('type="button"', "")}</div>
      </div></form>
      <div class="page-stack pad-t">
        ${card("Data Management", `<p class="muted pad-b">All records are stored in the school's database. Export a backup regularly as an extra safety copy.</p>
          <div class="quick-actions">
            ${btn("Export backup", "download", "btn-light", 'id="gsExport"')}
            ${btn("Re-number Learner's IDs", "tag", "btn-light", 'id="gsRenumber"')}
            <label class="btn btn-light file-btn">${icon("upload")}<span>Import backup</span><input type="file" id="gsImport" accept="application/json,.json" hidden></label>
            ${btn("Delete all data", "delete_forever", "btn-danger", 'id="gsReset"')}
          </div>`)}
      </div>`;
    const form = document.getElementById("gsForm");
    let logo = schoolRow?.logo_url || getRaw(logoKey) || "", logoChanged = false;
    const prevImg = document.getElementById("gsLogoPreview"), prevEmpty = document.getElementById("gsLogoEmpty");
    const showLogo = () => { prevImg.hidden = !logo; prevEmpty.hidden = !!logo; if (logo) prevImg.src = logo; drawPreview(); };
    function drawPreview() {
      const v = k => (form.elements[k]?.value || "").trim();
      document.getElementById("gsPreview").innerHTML = `${logo ? `<img src="${logo}" alt="">` : ""}<div><h3>${esc(v("schoolName") || "SCHOOL NAME")}</h3>
        ${v("address") ? `<p>${esc(v("address"))}</p>` : ""}${[v("phone"), v("phone2")].filter(Boolean).length ? `<p>${esc([v("phone"), v("phone2")].filter(Boolean).join(" / "))}</p>` : ""}
        ${v("email") ? `<p class="link">${esc(v("email"))}</p>` : ""}${v("website") ? `<p class="link">${esc(v("website"))}</p>` : ""}
        ${v("motto") ? `<p class="motto">“${esc(v("motto"))}”</p>` : ""}<strong>O'LEVEL TERMLY REPORT</strong></div>`;
    }
    form.addEventListener("input", drawPreview);
    document.getElementById("gsLogo").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { logo = await imageToDataURL(f, 400, "image/jpeg"); logoChanged = true; showLogo(); toast("Logo selected. Click Save School Settings to keep it.", "info"); }
      catch (err) { toast(err.message, "error"); }
      e.target.value = "";
    });
    document.getElementById("gsLogoRemove").addEventListener("click", () => { logo = ""; logoChanged = true; showLogo(); });
    showLogo();

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const d = readFields(form, all);
      if (d.schoolName.length < 3) return toast("Please enter the school name.", "warning");
      d.abbr = d.abbr.toUpperCase();
      if (!/^[A-Z0-9]{2,6}$/.test(d.abbr)) return toast("The school code must be 2–6 letters or numbers with no spaces, e.g. RCT.", "warning");
      if (d.email && !validEmail(d.email)) return toast("Please enter a valid school email address.", "warning");
      d.currency = d.currency.toUpperCase();
      if (!/^[A-Z]{3}$/.test(d.currency)) return toast("The currency code must be 3 letters, e.g. UGX.", "warning");
      const codeChanged = d.abbr !== (settings().abbr || schoolAbbr()) && allStudents().length > 0;
      const name = d.schoolName;
      try {
        const savedRow = await SSDB.saveSchoolProfile({ school_name: name, school_abbreviation: d.abbr, motto: d.motto, address: d.address, phone: d.phone, phone2: d.phone2, email: d.email, website: d.website, currency: d.currency, houses: d.houses, logo_url: logo, country: schoolRow?.country || "Uganda", district: schoolRow?.district || null, registration_number: schoolRow?.registration_number || null, timezone: schoolRow?.timezone || "Africa/Kampala" });
        if (logo) setRaw(logoKey, logo); else { try { SSDB.removeItem(logoKey); } catch { /* ignore */ } }
        setRaw(schoolKey, name); document.getElementById("headerSchoolName").textContent = name;
        delete d.schoolName;
        if (!save("settings", d)) throw new Error("The local settings cache could not be updated.");
        schoolRow = savedRow; applyLogo();
        toast(codeChanged ? "School profile saved to Supabase. Existing Learner IDs remain unchanged; new admissions use the new code." : "School profile saved to Supabase.");
      } catch (err) { toast(`School settings were not saved: ${err.message || err}`, "error"); }
    });

    document.getElementById("gsRenumber").addEventListener("click", renumberLearnerIds);
    document.getElementById("gsExport").addEventListener("click", () => {
      const backup = { app: "SMART SCHOLAR", exportedOn: new Date().toISOString(), data: {} };
      try {
        for (let i = 0; i < SSDB.length; i++) {
          const k = SSDB.key(i);
          if (k.startsWith(PREFIX) || k === schoolKey || k === logoKey) backup.data[k] = SSDB.getItem(k);
        }
      } catch { return toast("The data could not be read, so there is nothing to export."); }
      downloadFile(`smart-scholar-backup-${todayISO()}.json`, JSON.stringify(backup, null, 2), "application/json");
    });

    document.getElementById("gsImport").addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const backup = JSON.parse(reader.result);
          if (!backup || backup.app !== "SMART SCHOLAR" || typeof backup.data !== "object") throw new Error("bad file");
          if (!await askConfirm("Importing replaces the current school data in the database. Continue?")) return;
          Object.entries(backup.data).forEach(([k, v]) => {
            if (k.startsWith(PREFIX) || k === schoolKey || k === logoKey) setRaw(k, v);
          });
          toast("Backup imported.");
          setTimeout(() => location.reload(), 700);
        } catch {
          toast("That file is not a valid Smart Scholar backup.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("gsReset").addEventListener("click", async () => {
      const wipe = await openDialog({ title: "Delete ALL data?", icon: "delete_forever", tone: "danger", confirmText: "Delete everything",
        message: "This permanently deletes all students, staff, marks, payments and settings stored in the database. Export a backup first if unsure.\n\nType DELETE to continue.",
        input: { placeholder: "Type DELETE", expect: "DELETE" } });
      if (!wipe.ok) return toast("Nothing was deleted.", "info");
      try {
        SSDB.keys().filter(k => k.startsWith(PREFIX)).forEach(k => SSDB.removeItem(k));
      } catch { /* ignore */ }
      toast("All data deleted.");
      setTimeout(() => location.reload(), 700);
    });
  };

  /* =====================================================================
     NAVIGATION
  ===================================================================== */
  const TOAST_ICONS = { success: "check_circle", error: "error", warning: "warning", info: "info" };
  function toast(message, type) {
    const region = document.getElementById("toastRegion");
    if (!region) return;
    const m = String(message).toLowerCase();
    if (!type) type = /(cannot|could not|couldn't|failed|error|invalid|too large|blocked)/.test(m) ? "error"
      : /(please|select|choose|nothing|no matching|not |must|already|only|at least)/.test(m) ? "warning" : "success";
    const el = document.createElement("div");
    el.className = `toast-message toast-${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">${TOAST_ICONS[type]}</span><p>${escapeHTML(message)}</p><button type="button" class="toast-close" aria-label="Dismiss">&times;</button><i class="toast-bar"></i>`;
    const remove = () => { el.classList.add("leaving"); setTimeout(() => el.remove(), 250); };
    el.querySelector(".toast-close").addEventListener("click", remove);
    region.appendChild(el);
    while (region.children.length > 4) region.firstChild.remove();
    setTimeout(remove, type === "error" ? 5200 : 3600);
  }

  /* Professional pop-up dialog. Replaces the browser's confirm(), alert() and prompt() boxes.
     openDialog() resolves to { ok, value }. */
  function openDialog(o) {
    if (typeof o === "string") o = { message: o, title: "Please confirm", tone: /delete|remove|replace|permanent|disable/i.test(o) ? "danger" : "primary" };
    return new Promise(resolve => {
      document.querySelector(".dialog-backdrop")?.remove();
      const tone = o.tone || "primary";
      const back = document.createElement("div");
      back.className = "dialog-backdrop";
      back.innerHTML = `<div class="dialog-box dialog-${tone}" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitle" aria-describedby="dlgMsg">
        <div class="dialog-icon"><span class="material-symbols-outlined" aria-hidden="true">${o.icon || (tone === "danger" ? "warning" : "help")}</span></div>
        <h3 id="dlgTitle">${escapeHTML(o.title || "Please confirm")}</h3>
        <p id="dlgMsg">${escapeHTML(o.message || "")}</p>
        ${o.input ? `<input class="dialog-input" id="dlgInput" type="${o.input.type || "text"}" placeholder="${escapeHTML(o.input.placeholder || "")}" autocomplete="off">` : ""}
        <div class="dialog-actions">
          ${o.single ? "" : `<button type="button" class="btn btn-light" data-dlg="cancel">${escapeHTML(o.cancelText || "Cancel")}</button>`}
          ${o.copyText ? `<button type="button" class="btn btn-light" data-dlg="copy">${icon("content_copy")}<span>Copy</span></button>` : ""}
          <button type="button" class="btn ${tone === "danger" ? "btn-danger" : "btn-primary"}" data-dlg="ok"${o.input?.expect ? " disabled" : ""}>${escapeHTML(o.confirmText || (o.single ? "OK" : "Confirm"))}</button>
        </div></div>`;
      const inputEl = () => back.querySelector("#dlgInput");
      const okBtn = back.querySelector('[data-dlg="ok"]');
      const finish = ok => { document.removeEventListener("keydown", onKey); back.remove(); resolve({ ok, value: inputEl() ? inputEl().value.trim() : "" }); };
      const valid = () => { const i = inputEl(); if (!i) return true; return o.input.expect ? i.value.trim() === o.input.expect : i.value.trim() !== ""; };
      const onKey = e => { if (e.key === "Escape") finish(false); if (e.key === "Enter" && inputEl() && valid()) finish(true); };
      back.addEventListener("click", e => {
        if (e.target === back) return finish(false);
        const act = e.target.closest("[data-dlg]")?.dataset.dlg;
        if (act === "cancel") finish(false);
        if (act === "ok" && valid()) finish(true);
        if (act === "copy") { navigator.clipboard?.writeText(o.copyText).then(() => toast("Copied to clipboard.", "info"), () => toast("Could not copy. Select and copy it manually.", "warning")); }
      });
      inputEl()?.addEventListener("input", () => { okBtn.disabled = !valid(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(back);
      (inputEl() || okBtn).focus();
    });
  }
  const askConfirm = o => openDialog(o).then(r => r.ok);
  const notify = (title, message, icon = "info") => openDialog({ title, message, icon, single: true });

  function setActive(link) {
    document.querySelectorAll(".menu-item,.submenu-item").forEach(item => item.classList.remove("active"));
    if (link) link.classList.add("active");
    const group = link?.closest(".menu-group");
    if (group) {
      group.classList.add("open");
      group.querySelector(".menu-group-toggle")?.setAttribute("aria-expanded", "true");
    }
  }

  function navigate(section, params = {}) {
    renderSection(section, document.querySelector(`.sidebar [data-page="${section}"]`), params);
  }

  let unsavedCheck = null;   // set by a page that holds unsaved work
  let currentSection = "";
  function renderSection(section, clickedLink, params = {}, { push = true } = {}) {
    if (section === "profile-settings") section = "user-settings";
    if (!pages[section]) section = "dashboard";
    if (unsavedCheck?.()) {
      // Keep the address bar on the current page while asking.
      if (!push && currentSection) history.pushState({ section: currentSection }, "", `#${currentSection}`);
      askConfirm({ title: "Leave without saving?", icon: "warning", tone: "danger", confirmText: "Leave page", cancelText: "Keep editing", message: "You have marks that are not saved yet." })
        .then(ok => { if (ok) { unsavedCheck = null; renderSection(section, clickedLink, params); } });
      return;
    }
    unsavedCheck = null;
    currentSection = section;

    try {
      pages[section](params);
    } catch (error) {
      console.error(error);
      content.innerHTML = heading(pageTitles[section] || "SMART SCHOLAR", "This section could not be loaded.") +
        `<section class="content-card"><p class="muted pad">Something went wrong: ${esc(error.message)}</p></section>`;
    }

    setActive(clickedLink || document.querySelector(`.sidebar [data-page="${section}"]`));
    if (window.innerWidth <= 900) sidebar?.classList.remove("open");
    if (push && location.hash !== `#${section}`) history.pushState({ section }, "", `#${section}`);
    window.scrollTo({ top: 0 });
    // The browser title deliberately stays SMART SCHOLAR on every section.
    document.title = "SMART SCHOLAR";
  }

  // Back / forward buttons
  window.addEventListener("popstate", () => {
    const section = location.hash.slice(1);
    if (pages[section]) renderSection(section, null, {}, { push: false });
  });

  document.addEventListener("click", event => {
    const routeLink = event.target.closest("[data-page]");
    if (routeLink) {
      event.preventDefault();
      const params = routeLink.dataset.id ? { id: routeLink.dataset.id } : {};
      renderSection(routeLink.dataset.page, routeLink.closest(".sidebar") ? routeLink : null, params);
      return;
    }

    const groupToggle = event.target.closest(".menu-group-toggle");
    if (groupToggle) {
      const group = groupToggle.closest(".menu-group");
      const isOpen = group.classList.toggle("open");
      groupToggle.setAttribute("aria-expanded", String(isOpen));
      return;
    }

    if (event.target.closest("[data-open-settings]")) {
      profileDropdown?.classList.remove("show", "open");
      profileTrigger?.setAttribute("aria-expanded", "false");
      navigate("user-settings");
    }
  });

  document.getElementById("menuToggle")?.addEventListener("click", () => sidebar?.classList.toggle("open"));

  document.getElementById("collapseBtn")?.addEventListener("click", () => {
    const collapsed = sidebar?.classList.toggle("collapsed");
    const collapseIcon = document.getElementById("collapseIcon");
    if (collapseIcon) collapseIcon.textContent = collapsed ? "left_panel_open" : "left_panel_close";
  });

  profileTrigger?.addEventListener("click", event => {
    event.stopPropagation();
    const open = profileDropdown.classList.toggle("show");
    profileTrigger.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", event => {
    if (!event.target.closest(".profile-container")) {
      profileDropdown?.classList.remove("show", "open");
      profileTrigger?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      profileDropdown?.classList.remove("show", "open");
      profileTrigger?.setAttribute("aria-expanded", "false");
    }
  });

  window.addEventListener("beforeunload", event => { if (unsavedCheck?.()) { event.preventDefault(); event.returnValue = ""; } });

  const logout = async () => {
    const r = await openDialog({ title: "Log out of Smart Scholar?", icon: "logout", tone: "danger", confirmText: "Yes, log out", cancelText: "Stay signed in",
      message: "You will return to the login page. Anything you have not saved on this page will be lost." });
    if (!r.ok) return;
    toast("Logging you out…", "info");
    unsavedCheck = null;
    try {
      const { error } = await window.supabaseClient.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error("SMART SCHOLAR logout error:", error);
      return toast("Could not complete sign out. Please try again.", "error");
    }
    window.location.replace(LOGIN_PAGE);
  };
  document.getElementById("logoutButton")?.addEventListener("click", logout);
  document.getElementById("headerLogout")?.addEventListener("click", logout);
  document.getElementById("helpButton")?.addEventListener("click", () => navigate("support"));
  document.getElementById("searchButton")?.addEventListener("click", searchMenu);

  // Search sections by name, then students by name or admission number.
  async function searchMenu() {
    const found = await openDialog({ title: "Search", icon: "search", confirmText: "Search", message: "Type a section name, or a learner's name or Learner's ID.", input: { placeholder: "e.g. Receipts, Namutebi, RCT/103/0004" } });
    const query = (found.ok ? found.value : "").trim().toLowerCase();
    if (!query) return;
    const links = [...document.querySelectorAll(".sidebar [data-page]")];
    const match = links.find(link => link.textContent.trim().toLowerCase().includes(query));
    if (match) return renderSection(match.dataset.page, match);
    const student = allStudents().find(s => [s.name, s.admNo].some(v => String(v || "").toLowerCase().includes(query)));
    if (student) return navigate(student.state === "alumni" ? "alumni" : "students", { q: query });
    toast("No matching section or student found.");
  }

  /* =====================================================================
     PROFILE SETTINGS (logo + school name)
  ===================================================================== */
  function renderProfileSettings() {
    const savedName = schoolName();
    content.innerHTML = `
      <div class="settings-panel">
        <h1>Profile Settings</h1>
        <p>Update the school name and upload the school logo. The logo appears in the square brand area in the sidebar.</p>
        <div class="settings-grid">
          <label>School name<input id="settingsSchoolName" type="text" value="${escapeHTML(savedName)}"></label>
          <label>School logo<input id="settingsLogoInput" type="file" accept="image/*"></label>
          <div><span class="settings-label">Logo preview</span><div class="logo-preview">
            <img id="settingsLogoPreview" alt="Logo preview" hidden>
            <span id="logoPreviewIcon" class="material-symbols-outlined">image</span>
          </div></div>
          <label>School contact<input id="settingsContact" type="text" placeholder="Phone number or email" value="${escapeHTML(settings().phone || settings().email || "")}"></label>
        </div>
        <div class="settings-actions">
          <button class="primary-action" id="saveProfileSettings" type="button">Save Profile Settings</button>
          <button class="secondary-action" id="cancelProfileSettings" type="button">Cancel</button>
        </div>
      </div>`;

    const preview = document.getElementById("settingsLogoPreview");
    const previewIcon = document.getElementById("logoPreviewIcon");
    const storedLogo = getRaw(logoKey);
    if (storedLogo) {
      preview.src = storedLogo;
      preview.hidden = false;
      previewIcon.hidden = true;
    }

    document.getElementById("settingsLogoInput").addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return toast("Please choose an image file.");
      if (file.size > 1500000) return toast("Choose a logo smaller than 1.5 MB.");
      const reader = new FileReader();
      reader.onload = () => {
        preview.src = reader.result;
        preview.hidden = false;
        previewIcon.hidden = true;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("saveProfileSettings").addEventListener("click", () => {
      const name = document.getElementById("settingsSchoolName").value.trim();
      if (name) {
        setRaw(schoolKey, name);
        document.getElementById("headerSchoolName").textContent = name;
      }
      const contact = document.getElementById("settingsContact").value.trim();
      if (contact) {
        const s = load("settings", {});
        if (contact.includes("@")) s.email = contact; else s.phone = contact;
        save("settings", s);
      }
      if (preview && !preview.hidden && preview.src.startsWith("data:")) {
        if (!setRaw(logoKey, preview.src)) {
          toast("The logo could not be saved. Please choose a smaller image.");
          return;
        }
      }
      applyLogo();
      toast("Profile saved.");
    });

    document.getElementById("cancelProfileSettings").addEventListener("click", () => navigate("dashboard"));
  }

  function applyLogo() {
    const img = document.getElementById("sidebarSchoolLogo");
    const placeholder = document.querySelector("#schoolLogoBox .material-symbols-outlined");
    const data = getRaw(logoKey);
    if (data && img) {
      img.src = data;
      img.hidden = false;
      if (placeholder) placeholder.hidden = true;
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[character]));
  }

  /* =====================================================================
     START
  ===================================================================== */
  const savedSchool = getRaw(schoolKey);
  if (savedSchool) document.getElementById("headerSchoolName").textContent = savedSchool;
  applyLogo();
  ensureAdmin();
  renderSection(location.hash.slice(1) || "dashboard", null, {}, { push: false });
  if (currentUser()?.mustChange) { navigate("user-settings"); notify("Choose a new password", "You are using a temporary password. Please set your own password below before continuing.", "lock_reset"); }
})();
