/* SMART SCHOLAR — Teacher's Portal (Dashboard, Enter Marks, User Profile)
   Reads and writes the same browser storage as the admin dashboard (main.js), so marks entered here
   appear in Results and Report Cards immediately. */
(() => {
  "use strict";

  const LOGIN_PAGE = "indexi.html";
  const PREFIX = "smartScholar:";
  const SESSION_KEY = "smartScholarSession";
  const logoKey = "smartScholarSchoolLogo";
  const schoolKey = "smartScholarSchoolName";
  const content = document.getElementById("content");
  const sidebar = document.getElementById("sidebar");

  /* ===================================================================
     STORAGE & SMALL HELPERS
  =================================================================== */
  const clone = v => JSON.parse(JSON.stringify(v));
  function load(key, fallback) {
    try { const raw = SSDB.getItem(PREFIX + key); if (raw !== null) return JSON.parse(raw); } catch { /* use default */ }
    return typeof fallback === "function" ? fallback() : clone(fallback ?? null);
  }
  function save(key, value) {
    try { SSDB.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch { toast("Could not save. Browser storage is full or blocked.", "error"); return false; }
  }
  const getRaw = k => { try { return SSDB.getItem(k); } catch { return null; } };
  const escapeHTML = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  const esc = escapeHTML;
  const icon = n => `<span class="material-symbols-outlined" aria-hidden="true">${n}</span>`;
  const keyOf = v => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const emailKey = v => String(v || "").trim().toLowerCase();
  const btn = (label, ic, cls = "btn-primary", attrs = "") => `<button type="button" class="btn ${cls}" ${attrs}>${ic ? icon(ic) : ""}<span>${esc(label)}</span></button>`;
  const emptyRow = (cols, msg) => `<tr><td colspan="${cols}" class="empty-cell">${esc(msg)}</td></tr>`;
  const opts = (list, selected = "", placeholder) =>
    (placeholder != null ? `<option value="">${esc(placeholder)}</option>` : "") +
    list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(selected) ? " selected" : ""}>${esc(l)}</option>`; }).join("");
  const heading = (title, sub) => `<div class="dashboard-heading"><div class="heading-text"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></div>`;
  const card = (title, body, tools = "") => `<section class="content-card"><div class="card-head"><h2>${esc(title)}</h2>${tools ? `<div class="card-tools">${tools}</div>` : ""}</div>${body}</section>`;
  const emptyState = (ic, title, text) => `<section class="content-card"><div class="empty-state"><div class="placeholder-icon">${icon(ic)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></section>`;
  const mean = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""));

  function todayISO() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(String(iso).length === 10 ? iso + "T00:00:00" : iso);
    return isNaN(d) ? String(iso) : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  /* ---------- pop-ups (same look as the admin dashboard) ---------- */
  const TOAST_ICONS = { success: "check_circle", error: "error", warning: "warning", info: "info" };
  function toast(message, type = "success") {
    const region = document.getElementById("toastRegion"); if (!region) return;
    const el = document.createElement("div");
    el.className = `toast-message toast-${type}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">${TOAST_ICONS[type] || "info"}</span><p>${esc(message)}</p><button type="button" class="toast-close" aria-label="Dismiss">&times;</button><i class="toast-bar"></i>`;
    const remove = () => { el.classList.add("leaving"); setTimeout(() => el.remove(), 250); };
    el.querySelector(".toast-close").addEventListener("click", remove);
    region.appendChild(el);
    while (region.children.length > 4) region.firstChild.remove();
    setTimeout(remove, type === "error" ? 5200 : 3600);
  }
  function openDialog(o) {
    return new Promise(resolve => {
      document.querySelector(".dialog-backdrop")?.remove();
      const tone = o.tone || "primary";
      const back = document.createElement("div");
      back.className = "dialog-backdrop";
      back.innerHTML = `<div class="dialog-box dialog-${tone}" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitle">
        <div class="dialog-icon">${icon(o.icon || (tone === "danger" ? "warning" : "help"))}</div>
        <h3 id="dlgTitle">${esc(o.title || "Please confirm")}</h3><p>${esc(o.message || "")}</p>
        <div class="dialog-actions">${o.single ? "" : `<button type="button" class="btn btn-light" data-dlg="cancel">${esc(o.cancelText || "Cancel")}</button>`}
        <button type="button" class="btn ${tone === "danger" ? "btn-danger" : "btn-primary"}" data-dlg="ok">${esc(o.confirmText || (o.single ? "OK" : "Confirm"))}</button></div></div>`;
      const finish = ok => { document.removeEventListener("keydown", onKey); back.remove(); resolve(ok); };
      const onKey = e => { if (e.key === "Escape") finish(false); };
      back.addEventListener("click", e => {
        if (e.target === back) return finish(false);
        const act = e.target.closest("[data-dlg]")?.dataset.dlg;
        if (act) finish(act === "ok");
      });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(back);
      back.querySelector('[data-dlg="ok"]').focus();
    });
  }

  /* Authentication is verified by portal-guard.js; profile data is loaded from Supabase below. */
  let signedInProfile = null;
  const currentUser = () => signedInProfile ? ({ id: signedInProfile.id, name: signedInProfile.full_name || "Teacher", email: signedInProfile.email || "", role: signedInProfile.role || "teacher", phone: signedInProfile.phone || "", title: signedInProfile.job_title || "", photo: signedInProfile.avatar_url || "" }) : null;

  const CLASSES = ["S.1", "S.2", "S.3", "S.4", "S.5", "S.6"];
  const A_LEVEL_CLASSES = ["S.5", "S.6"];
  const A_LEVEL_SUBSIDIARY = ["General Paper", "Subsidiary Mathematics", "Subsidiary ICT"];
  const DEFAULT_EXAMS = ["B.O.T", "M.O.T", "E.O.T"];
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const O_LOWER = ["English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History", "Kiswahili", "Physical Education", "Entrepreneurship", "CRE"];
  const O_UPPER = ["English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History", "CRE", "Entrepreneurship", "ICT", "Agriculture"];
  const A_LEVEL = ["Physics", "Chemistry", "Biology", "Mathematics", "Economics", "Geography", "History", "Literature in English", "Divinity", "Entrepreneurship", "Agriculture", "Fine Art", "Luganda", "Kiswahili", "IRE"];
  const DEFAULT_GRADES = [
    { min: 80, max: 100, grade: "D1", points: 1 }, { min: 70, max: 79, grade: "D2", points: 2 }, { min: 60, max: 69, grade: "C3", points: 3 },
    { min: 55, max: 59, grade: "C4", points: 4 }, { min: 50, max: 54, grade: "C5", points: 5 }, { min: 45, max: 49, grade: "C6", points: 6 },
    { min: 40, max: 44, grade: "P7", points: 7 }, { min: 35, max: 39, grade: "P8", points: 8 }, { min: 0, max: 34, grade: "F9", points: 9 }];
  const DEFAULT_COMPETENCY = [
    { min: 90, max: 100, grade: "A", level: "Exceptional" }, { min: 80, max: 89, grade: "B", level: "Outstanding" },
    { min: 60, max: 79, grade: "C", level: "Satisfactory" }, { min: 50, max: 59, grade: "D", level: "Basic" }, { min: 0, max: 49, grade: "E", level: "Elementary" }];

  const isALevel = c => A_LEVEL_CLASSES.includes(c);
  const defaultClassSubjects = () => Object.fromEntries(CLASSES.map(c => [c, isALevel(c) ? [...A_LEVEL, ...A_LEVEL_SUBSIDIARY] : ["S.1", "S.2"].includes(c) ? [...O_LOWER] : [...O_UPPER]]));
  const classSubjects = cls => load("classSubjects", defaultClassSubjects)[cls] || [];
  const termInfo = () => ({ year: String(new Date().getFullYear()), term: "Term 1", opens: "", closes: "", nextOpens: "", ...load("term", {}) });
  const termTag = () => { const t = termInfo(); return `${t.term} ${t.year}`; };
  const schoolName = () => getRaw(schoolKey) || "SMART SCHOLAR COLLEGE";
  const allStudents = () => load("students", []);
  const activeStudents = cls => allStudents().filter(s => s.state !== "alumni" && (!cls || s.class === cls)).sort(byName);
  const classStreams = cls => (load("streams", {})[cls]) || [];
  const scaleRow = (scale, mark) => {
    if (mark === null || mark === undefined || mark === "" || isNaN(mark)) return null;
    const m = Math.round(Number(mark));
    return scale.find(g => m >= Number(g.min) && m <= Number(g.max)) || null;
  };
  const gradeFor = mark => scaleRow(load("grades", DEFAULT_GRADES), mark);
  const competencyFor = mark => scaleRow(load("competency", DEFAULT_COMPETENCY), mark);

  // Examinations are created by the school administrator; teachers only enter marks for them.
  function examList() {
    const map = load("exams", {});
    return [...(map.terms?.[termTag()] || map.latest || DEFAULT_EXAMS)];
  }
  const markKey = (exam, cls, subjectKey) => `${termTag()}|${exam}|${cls}|${subjectKey}`;
  const paperKey = (subject, paper) => (paper > 1 ? `${subject}#P${paper}` : subject);
  const initialsKey = (cls, stream, subjectKey) => `${termTag()}|${cls}|${stream || ""}|${subjectKey}`;
  function paperCount(cls, subject) {
    if (!isALevel(cls)) return 1;
    const map = load("papers", {});
    return Number(map[`${termTag()}|${cls}|${subject}`] || map[`${cls}|${subject}`] || 1);
  }
  const markText = v => (v === undefined || v === null ? "" : String(v));
  const parseMark = text => {
    const t = String(text).trim();
    if (t === "") return null;
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(t) || Number(t) > 100) return NaN;
    return Number(t);
  };

  /* ---------- who is this teacher, and what may they teach? ---------- */
  const ALIASES = { maths: "mathematics", math: "mathematics", eng: "english", bio: "biology", chem: "chemistry", phy: "physics", phys: "physics",
    geog: "geography", geo: "geography", hist: "history", ent: "entrepreneurship", agric: "agriculture", lit: "literature", re: "cre", econ: "economics", pe: "physicaleducation" };
  function sameSubject(mine, subject) {
    let m = keyOf(mine); m = keyOf(ALIASES[m] || m);
    const s = keyOf(subject), bare = s.replace(/^subsidiary/, "");
    return !!m && (s === m || bare === m || (m.length >= 3 && (s.startsWith(m) || bare.startsWith(m))));
  }
  // The staff record is linked to the login by email address.
  const teacherRecord = () => { const me = currentUser(); return load("teachers", []).find(t => emailKey(t.email) === emailKey(me?.email)) || null; };
  function scope() {
    const t = teacherRecord();
    if (!t) return { teacher: null, classes: [], subjectsFor: () => [], pairs: [] };
    const classes = CLASSES.filter(c => (t.classesTaught || []).includes(c) || t.classAssigned === c);
    const mine = String(t.subjects || "").split(/[,;/]+/).map(s => s.trim()).filter(Boolean);
    // A class teacher (or a teacher with no subjects listed) may enter marks for every subject of the class.
    const subjectsFor = cls => {
      const all = classSubjects(cls);
      return t.classAssigned === cls || !mine.length ? all : all.filter(s => mine.some(m => sameSubject(m, s)));
    };
    return { teacher: t, classes, subjectsFor, pairs: classes.flatMap(c => subjectsFor(c).map(s => ({ cls: c, subject: s }))) };
  }

  /* ---------- profile pictures ---------- */
  const avatarHTML = (u, cls = "") => u.photo ? `<img class="user-avatar ${cls}" src="${u.photo}" alt="">`
    : `<span class="user-avatar ${cls}">${esc((u.name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase())}</span>`;
  function imageToDataURL(file, max = 320) {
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
          resolve(c.toDataURL("image/jpeg", 0.85));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- passwords (must match the login page) ---------- */
  async function hashText(text) {
    try { if (window.crypto?.subtle) { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); } } catch { /* fall through */ }
    let h = 5381; for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return "f" + h.toString(16);
  }
  const hashPassword = (pw, salt) => hashText(`${salt}:${pw}`);
  const newSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  const passwordProblem = pw => pw.length < 8 ? "Use at least 8 characters." : (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) ? "Use both letters and numbers." : "";
  function strengthOf(pw) {
    let n = 0; if (pw.length >= 8) n++; if (pw.length >= 12) n++; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++; if (/\d/.test(pw)) n++; if (/[^A-Za-z0-9]/.test(pw)) n++;
    return n <= 1 ? ["Weak", 1] : n <= 3 ? ["Fair", 2] : ["Strong", 3];
  }
  const SECURITY_QUESTIONS = ["What is the name of the primary school you attended?", "What is your mother's maiden name?", "In which district (or village) were you born?",
    "What was the name of your first teacher?", "What is the name of your best childhood friend?", "What was the make of the first vehicle or motorbike you rode in?"];
  const usedEmails = () => new Set([...load("usedEmails", []), ...users().map(u => emailKey(u.email)).filter(Boolean)]);
  const reserveEmail = email => { const s = usedEmails(); s.add(emailKey(email)); save("usedEmails", [...s]); };

  /* ===================================================================
     PAGES
  =================================================================== */
  const pages = {};
  let unsavedCheck = null;

  /* ---------- DASHBOARD ---------- */
  function marksProgress(cls, subject, students, exams) {
    if (!students.length || !exams.length) return { entered: 0, expected: 0, pct: 0 };
    const all = load("marks", {});
    const papers = paperCount(cls, subject);
    let entered = 0;
    for (let p = 1; p <= papers; p++) exams.forEach(e => {
      const rec = all[markKey(e, cls, paperKey(subject, p))] || {};
      entered += students.filter(s => rec[s.id] !== undefined && rec[s.id] !== null && rec[s.id] !== "").length;
    });
    const expected = students.length * exams.length * papers;
    return { entered, expected, pct: Math.round((entered / expected) * 100) };
  }

  function todaysLessons(name) {
    const day = (new Date().getDay() + 6) % 7;      // Monday = 0 … Sunday = 6
    if (day > 5) return { day: "Sunday", lessons: [] };
    const out = [];
    const tables = load("timetables", {});
    CLASSES.forEach(cls => {
      const raw = tables[cls]; if (!raw || !raw.periods) return;
      raw.periods.forEach((p, pi) => {
        const cell = (raw.cells || {})[`${pi}-${day}`];
        if (!p.label && cell && typeof cell === "object" && cell.teacher === name) out.push({ time: p.time, cls, subject: cell.subject || "Lesson" });
      });
    });
    return { day: DAYS[day], lessons: out.sort((a, b) => String(a.time).localeCompare(String(b.time), undefined, { numeric: true })) };
  }

  pages.dashboard = () => {
    const me = currentUser(), sc = scope(), t = termInfo(), exams = examList();
    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const first = String(me.name || "Teacher").trim().split(/\s+/)[0];

    if (!sc.teacher) {
      content.innerHTML = `<div class="welcome-banner"><div><h1>${greet}, ${esc(first)}</h1><p>Welcome to the Teacher's Portal for ${esc(termTag())}.</p></div></div>` +
        emptyState("badge", "Your staff record was not found", `The school has not yet added a staff record with the email ${me.email || "(none)"}. Ask the administrator to add you under Teachers → Add Teacher using this same email address, with the classes and subjects you teach.`);
      return;
    }

    const learnerIds = new Set(); sc.classes.forEach(c => activeStudents(c).forEach(s => learnerIds.add(s.id)));
    const rows = sc.pairs.map(p => {
      const students = activeStudents(p.cls).filter(s => !(s.subjects || []).length || s.subjects.includes(p.subject));
      return { ...p, count: students.length, ...marksProgress(p.cls, p.subject, students, exams) };
    });
    const entered = rows.reduce((n, r) => n + r.entered, 0), expected = rows.reduce((n, r) => n + r.expected, 0);
    const overall = expected ? Math.round(entered / expected * 100) : 0;
    const { day, lessons } = todaysLessons(sc.teacher.name);
    const notes = load("announcements", []).filter(a => ["Everyone", "Staff"].includes(a.audience)).slice(0, 4);
    const stat = (label, value, note, ic) => `<article class="stat-card"><div class="stat-card-copy"><span>${label}</span><strong>${value}</strong><small>${note}</small></div><span class="material-symbols-outlined stat-icon" aria-hidden="true">${ic}</span></article>`;
    const barClass = p => (p < 40 ? "low" : p < 80 ? "mid" : "");

    content.innerHTML = `
      <div class="welcome-banner">
        <div><h1>${greet}, ${esc(first)}</h1><p>${esc(schoolName())} · Teacher's Portal</p></div>
        <div class="welcome-meta"><span>${esc(termTag())}</span>${sc.teacher.classAssigned ? `<span>Class teacher: ${esc(sc.teacher.classAssigned)}</span>` : ""}<span>Term closes: ${fmtDate(t.closes)}</span></div>
      </div>
      <div class="dashboard-stats-grid">
        ${stat("My Classes", sc.classes.length, sc.classes.join(", ") || "None assigned", "co_present")}
        ${stat("My Learners", learnerIds.size, "Active learners in my classes", "groups")}
        ${stat("Subjects Taught", rows.length, "Class and subject combinations", "menu_book")}
        ${stat("Marks Entered", `${overall}%`, `${entered} of ${expected} marks (${exams.length} exam${exams.length === 1 ? "" : "s"})`, "task_alt")}
      </div>
      <div class="dashboard-charts-grid">
        ${card("Marks Entry Progress", rows.length ? rows.map(r => `<div class="prog-row"><div><strong>${esc(r.cls)} · ${esc(r.subject)}</strong><small>${r.count} learner${r.count === 1 ? "" : "s"}</small></div>
            <div class="progress" role="img" aria-label="${r.pct}% entered"><div class="progress-fill ${barClass(r.pct)}" style="width:${r.pct}%"></div></div><b>${r.pct}%</b></div>`).join("")
          : `<p class="muted pad">No classes or subjects have been assigned to you yet.</p>`,
          btn("Enter Marks", "edit_note", "btn-primary btn-sm", 'data-page="enter-marks"'))}
        ${card(`Today's Lessons (${day})`, lessons.length ? `<ul class="simple-list">${lessons.map(l => `<li><div><span class="lesson-time">${esc(l.time)}</span></div><div style="flex:1"><strong>${esc(l.subject)}</strong></div><span class="badge badge-blue">${esc(l.cls)}</span></li>`).join("")}</ul>`
          : `<p class="muted pad">${day === "Sunday" ? "No lessons on Sunday." : "No lessons are assigned to you today in the timetables."}</p>`)}
      </div>
      <div class="dashboard-charts-grid">
        ${card("My Classes", `<div class="table-wrap"><table class="data-table"><thead><tr><th>Class</th><th>Learners</th><th>Role</th><th>Subjects I teach</th></tr></thead><tbody>
          ${sc.classes.length ? sc.classes.map(c => `<tr><td><strong>${esc(c)}</strong></td><td>${activeStudents(c).length}</td>
            <td>${sc.teacher.classAssigned === c ? '<span class="badge badge-green">Class teacher</span>' : '<span class="badge badge-grey">Subject teacher</span>'}</td>
            <td class="wrap-cell">${esc(sc.subjectsFor(c).join(", ") || "—")}</td></tr>`).join("") : emptyRow(4, "No classes assigned yet.")}</tbody></table></div>`)}
        ${card("Notices", notes.length ? `<ul class="simple-list">${notes.map(a => `<li><div><strong>${esc(a.title)}</strong><small>${esc(a.message).slice(0, 140)}${a.message.length > 140 ? "…" : ""}</small><small>${fmtDate(a.date)}</small></div></li>`).join("")}</ul>`
          : `<p class="muted pad">No announcements for staff right now.</p>`)}
      </div>`;
  };

  /* ---------- ENTER MARKS ---------- */
  pages["enter-marks"] = () => {
    const sc = scope(), exams = examList();
    if (!sc.teacher) return void (content.innerHTML = heading("Enter Marks", "Marks out of 100.") + emptyState("badge", "Your staff record was not found", "Ask the administrator to add you under Teachers → Add Teacher using your login email address."));
    if (!sc.pairs.length) return void (content.innerHTML = heading("Enter Marks", "Marks out of 100.") + emptyState("co_present", "No classes or subjects assigned", "The administrator has not assigned any classes to you yet. Ask them to update your staff record."));

    content.innerHTML = `${heading("Enter Marks", `Marks out of 100 for ${termTag()}. You can only enter marks for the classes and subjects assigned to you.`)}
      <div class="page-stack">
        ${exams.length ? "" : `<p class="notice">${icon("info")}<span>No examinations have been created for ${esc(termTag())} yet. The administrator creates them under Assessments → Enter Marks.</span></p>`}
        ${card("Mark Sheet", `<div class="toolbar">
            <label class="inline-field"><span>Class</span><select id="mkClass">${opts(sc.classes, "", "Select class")}</select></label>
            <label class="inline-field" id="mkStreamWrap" hidden><span>Stream</span><select id="mkStream"></select></label>
            <label class="inline-field"><span>Subject</span><select id="mkSubject">${opts([], "", "Select subject")}</select></label>
            <label class="inline-field" id="mkPaperWrap" hidden><span>Paper</span><select id="mkPaper"></select></label>
            <label class="inline-field"><span>Examination</span><select id="mkExam">${opts(exams, "", "All examinations")}</select></label>
            <label class="inline-field"><span>Teacher's initials *</span><input type="text" id="mkInitials" maxlength="6" placeholder="e.g. KPK" autocomplete="off"></label>
          </div><div id="mkArea"></div>`)}
      </div>`;

    const $ = id => document.getElementById(id);
    const clsSel = $("mkClass"), streamSel = $("mkStream"), subSel = $("mkSubject"), paperSel = $("mkPaper"), examSel = $("mkExam"), initials = $("mkInitials"), area = $("mkArea");
    const selectors = [clsSel, streamSel, subSel, paperSel, examSel];
    let sheet = null, dirty = false, initialsTouched = false, previous = selectors.map(s => s.value);
    unsavedCheck = () => dirty;

    function fillClass() {
      const cls = clsSel.value, streams = classStreams(cls);
      streamSel.innerHTML = opts(streams, "", "All streams");
      $("mkStreamWrap").hidden = !streams.length;
      subSel.innerHTML = opts(cls ? sc.subjectsFor(cls) : [], "", "Select subject");
      fillPaper();
    }
    function fillPaper() {
      const show = isALevel(clsSel.value) && !!subSel.value;
      const n = show ? paperCount(clsSel.value, subSel.value) : 1;
      $("mkPaperWrap").hidden = !show;
      paperSel.innerHTML = opts(Array.from({ length: n }, (_, i) => [i + 1, `Paper ${i + 1}`]), 1);
    }
    const validInitials = () => /^[A-Za-z][A-Za-z.\-/]{0,5}$/.test(initials.value.trim());
    const message = text => { area.innerHTML = `<p class="muted pad">${text}</p>`; };

    function draw() {
      sheet = null; dirty = false;
      const cls = clsSel.value, subject = subSel.value;
      if (!exams.length) return message("Marks can be entered once the administrator creates an examination.");
      if (!cls || !subject) return message("Choose a class and subject, then enter your initials to start.");
      if (!sc.subjectsFor(cls).includes(subject)) return message("That subject is not assigned to you.");
      const students = activeStudents(cls).filter(s => (!streamSel.value || s.stream === streamSel.value) && (!(s.subjects || []).length || s.subjects.includes(subject)));
      if (!students.length) return message(`No active learners in ${esc(cls)}${streamSel.value ? " " + esc(streamSel.value) : ""} take ${esc(subject)}.`);
      const alevel = isALevel(cls), paper = alevel ? Number(paperSel.value || 1) : 1, key = paperKey(subject, paper);
      const all = load("marks", {}), values = {};
      students.forEach(s => { values[s.id] = Object.fromEntries(exams.map(e => [e, markText(all[markKey(e, cls, key)]?.[s.id])])); });
      const map = load("initials", {});
      const saved = students.map(s => map[initialsKey(cls, s.stream, key)]).find(Boolean) || "";
      if (!initialsTouched) initials.value = saved;
      sheet = { cls, subject, key, paper, alevel, students, values, original: clone(values), editable: examSel.value ? [examSel.value] : exams };
      render();
    }

    function render() {
      const { students, values, editable, alevel, cls, subject, paper } = sheet;
      const head = ["#", "Learner", ...exams, "Total", "AVG", ...(alevel ? ["Paper grade"] : ["GRD", "Level"])];
      area.innerHTML = `<div class="sheet-title"><strong>${esc(cls)}${streamSel.value ? " " + esc(streamSel.value) : ""} · ${esc(subject)}${alevel ? ` · Paper ${paper}` : ""}</strong>
          <span class="badge ${alevel ? "badge-blue" : "badge-green"}">${alevel ? "A'Level" : "O'Level"}</span></div>
        <p class="sheet-warning" id="mkNeedInitials" role="status">Enter your initials above to start entering marks.</p>
        <div class="table-wrap"><table class="data-table mark-sheet"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>
        ${students.map((s, row) => `<tr data-id="${s.id}"><td>${row + 1}</td>
          <td class="learner-cell"><strong>${esc(s.name)}</strong><small>${esc(s.admNo)}${s.stream ? " · " + esc(s.stream) : ""}</small></td>
          ${exams.map((e, col) => editable.includes(e)
            ? `<td><input type="text" inputmode="decimal" maxlength="6" class="cell-input mark-input" data-exam="${esc(e)}" data-row="${row}" data-col="${col}" value="${esc(values[s.id][e])}" aria-label="${esc(e)} mark for ${esc(s.name)}"></td>`
            : `<td class="mark-locked">${values[s.id][e] === "" ? "—" : esc(values[s.id][e])}</td>`).join("")}
          <td data-out="total"></td><td data-out="avg"></td>${alevel ? '<td data-out="grade"></td>' : '<td data-out="grade"></td><td data-out="level" class="level-cell"></td>'}</tr>`).join("")}
        </tbody><tfoot><tr><td></td><td><strong>Class average</strong></td>${exams.map(e => `<td data-foot="${esc(e)}"></td>`).join("")}<td colspan="${head.length - exams.length - 2}"></td></tr></tfoot></table></div>
        <div class="form-actions"><span class="muted small grow" id="mkStatus">Leave a box empty if the learner did not sit. Press Enter to move down.</span>${btn("Save Marks", "save", "btn-primary", 'id="mkSave"')}</div>`;
      students.forEach(s => updateRow(s.id)); updateFoot(); updateLock();
    }

    function updateRow(id) {
      const row = area.querySelector(`tr[data-id="${id}"]`); if (!row) return;
      const got = exams.map(e => parseMark(sheet.values[id][e])).filter(v => v !== null && !isNaN(v));
      const avg = got.length ? Math.round(mean(got)) : null;
      const put = (n, v) => { const el = row.querySelector(`[data-out="${n}"]`); if (el) el.textContent = v ?? "—"; };
      put("total", got.length ? Math.round(got.reduce((a, b) => a + b, 0) * 100) / 100 : null);
      put("avg", avg);
      if (sheet.alevel) put("grade", gradeFor(avg)?.grade);
      else { put("grade", gradeFor(avg)?.grade); const c = competencyFor(avg); put("level", c ? `${c.grade} · ${c.level}` : null); }
    }
    function updateFoot() {
      exams.forEach(e => {
        const got = sheet.students.map(s => parseMark(sheet.values[s.id][e])).filter(v => v !== null && !isNaN(v));
        const cell = area.querySelector(`[data-foot="${CSS.escape(e)}"]`); if (cell) cell.textContent = got.length ? mean(got).toFixed(1) : "—";
      });
    }
    function updateLock() {
      if (!sheet) return;
      const ok = validInitials();
      area.querySelectorAll(".mark-input").forEach(i => { i.disabled = !ok; });
      $("mkSave").disabled = !ok; $("mkNeedInitials").hidden = ok;
    }

    function saveMarks() {
      if (!sheet) return;
      if (!validInitials()) { initials.focus(); return toast("Enter your initials (letters only, up to 6).", "warning"); }
      const bad = [...area.querySelectorAll(".mark-input")].find(i => Number.isNaN(parseMark(i.value)));
      if (bad) { bad.focus(); return toast("Marks must be numbers from 0 to 100.", "warning"); }
      if (!sc.subjectsFor(sheet.cls).includes(sheet.subject)) return toast("That subject is not assigned to you.", "error");
      const all = load("marks", {}); let count = 0;
      sheet.editable.forEach(exam => {
        const k = markKey(exam, sheet.cls, sheet.key);
        const record = { ...(all[k] || {}) };            // keeps learners that are not on this sheet
        sheet.students.forEach(s => { const v = parseMark(sheet.values[s.id][exam]); if (v === null) delete record[s.id]; else { record[s.id] = v; count++; } });
        all[k] = record;
      });
      const typed = initials.value.trim().toUpperCase(), map = load("initials", {});
      sheet.students.forEach(s => { map[initialsKey(sheet.cls, s.stream, sheet.key)] = typed; });
      // Pin this term's examination list so later changes in another term cannot hide these marks.
      const ex = load("exams", {}); if (!ex.terms?.[termTag()]) { ex.terms = { ...(ex.terms || {}), [termTag()]: exams }; ex.latest = ex.latest || exams; save("exams", ex); }
      if (!save("marks", all) || !save("initials", map)) return;
      initials.value = typed; initialsTouched = false; dirty = false; sheet.original = clone(sheet.values);
      $("mkStatus").textContent = `Saved ${count} mark(s).`;
      toast(`${count} mark(s) saved for ${sheet.subject}.`);
    }

    const confirmDiscard = () => openDialog({ title: "Discard unsaved marks?", icon: "warning", tone: "danger", confirmText: "Discard", cancelText: "Keep editing", message: "You have marks on this sheet that are not saved yet." });
    async function changed(select) {
      if (dirty && !await confirmDiscard()) { selectors.forEach((s, i) => { s.value = previous[i]; }); return; }
      dirty = false;
      if (select === clsSel) fillClass();
      if (select === subSel) fillPaper();
      if (select !== examSel) { initials.value = ""; initialsTouched = false; }
      previous = selectors.map(s => s.value);
      draw();
    }
    selectors.forEach(s => s.addEventListener("change", () => changed(s)));
    initials.addEventListener("input", () => { initialsTouched = true; updateLock(); });
    area.addEventListener("input", e => {
      const el = e.target; if (!el.classList.contains("mark-input") || !sheet) return;
      const id = el.closest("tr").dataset.id;
      sheet.values[id][el.dataset.exam] = el.value.trim();
      el.classList.toggle("invalid", Number.isNaN(parseMark(el.value)));
      dirty = JSON.stringify(sheet.values) !== JSON.stringify(sheet.original);
      $("mkStatus").textContent = dirty ? "Unsaved changes." : "No changes.";
      updateRow(id); updateFoot();
    });
    area.addEventListener("keydown", e => {
      const el = e.target; if (!el.classList.contains("mark-input") || !["Enter", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const step = e.key === "ArrowUp" || (e.key === "Enter" && e.shiftKey) ? -1 : 1;
      const next = area.querySelector(`.mark-input[data-col="${el.dataset.col}"][data-row="${Number(el.dataset.row) + step}"]`);
      if (next) { next.focus(); next.select(); }
    });
    area.addEventListener("click", e => { if (e.target.closest("#mkSave")) saveMarks(); });
    draw();
  };

  /* ---------- USER PROFILE ---------- */
  pages["user-profile"] = () => {
    const me = currentUser(), t = teacherRecord(), sc = scope();
    if (!me) throw new Error("Your profile is not available. Please sign in again.");
    const row = (k, v) => `<div class="sp-row"><span>${esc(k)}</span><strong>${esc(v || "—")}</strong></div>`;
    const input = (name, label, v = "", type = "text") => `<label class="field"><span>${label}</span><input type="${type}" name="${name}" value="${esc(v)}"></label>`;
    content.innerHTML = `${heading("User Profile", "Manage your personal details and password.")}
      <div class="page-stack">
        <section class="content-card profile-hero">
          <div id="upAvatar">${avatarHTML(me, "big")}</div>
          <div class="profile-hero-text"><h2>${esc(me.name)}</h2><p>${esc(me.email || "No email set")}</p><span class="badge badge-blue">${esc(me.role)}</span></div>
          <div class="profile-hero-actions"><label class="btn btn-light" for="upPhoto">${icon("photo_camera")}<span>Change photo</span></label><input type="file" id="upPhoto" accept="image/*" hidden><button type="button" class="btn btn-light" id="upPhotoRemove">${icon("delete")}<span>Remove</span></button></div>
        </section>
        ${card("My Teaching Assignment", t ? `<div class="read-only-grid"><div>${row("Staff No.", t.staffNo)}${row("Role", t.role)}${row("Class teacher of", t.classAssigned || "Not a class teacher")}${row("Qualification", t.qualification)}</div><div>${row("Classes", (sc.classes || []).join(", "))}${row("Subjects", t.subjects)}${row("Date joined", t.dateJoined ? fmtDate(t.dateJoined) : "")}${row("Phone", t.phone)}</div></div><p class="muted small pad-t">These details are managed by the school administrator.</p>` : `<p class="muted">No staff record is linked to ${esc(me.email)} yet. Ask the administrator to add you under Teachers → Add Teacher using this email address.</p>`)}
        ${card("Profile", `<form id="upForm" novalidate><div class="ss-form-grid">${input("name", "Full name *", me.name)}${input("email", "Email address (used to log in) *", me.email, "email")}${input("phone", "Phone number", me.phone, "tel")}${input("title", "Job title", me.title)}</div><div class="form-actions"><button type="submit" class="btn btn-primary">${icon("save")}<span>Save Profile</span></button></div></form>`)}
        ${card("Change Password", `<form id="pwForm" novalidate autocomplete="off"><div class="ss-form-grid"><label class="field"><span>New password</span><input type="password" name="next" id="pwNext" autocomplete="new-password"></label><label class="field"><span>Confirm new password</span><input type="password" name="confirm" autocomplete="new-password"></label></div><p class="muted small pad-t">Use at least 8 characters, including letters and numbers.</p><div class="form-actions"><button type="submit" class="btn btn-primary">${icon("lock_reset")}<span>Update Password</span></button></div></form>`)}
      </div>`;

    const refresh = async () => {
      signedInProfile = await SSDB.getCurrentProfile();
      drawHeaderUser();
      const avatar = document.getElementById("upAvatar");
      if (avatar) avatar.innerHTML = avatarHTML(currentUser(), "big");
    };
    document.getElementById("upPhoto").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const photo = await imageToDataURL(f); signedInProfile = await SSDB.updateCurrentProfile({ full_name: me.name, email: me.email, phone: me.phone, job_title: me.title, avatar_url: photo }); await refresh(); toast("Profile photo updated."); }
      catch (err) { toast(err.message || "Could not update profile photo.", "error"); }
      e.target.value = "";
    });
    document.getElementById("upPhotoRemove").addEventListener("click", async () => {
      try { signedInProfile = await SSDB.updateCurrentProfile({ full_name: me.name, email: me.email, phone: me.phone, job_title: me.title, avatar_url: "" }); await refresh(); toast("Photo removed.", "info"); }
      catch (err) { toast(err.message || "Could not remove photo.", "error"); }
    });
    document.getElementById("upForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.currentTarget.elements, name = f.name.value.trim().replace(/\s+/g, " "), email = f.email.value.trim();
      if (name.length < 3) return toast("Please enter your full name.", "warning");
      if (!validEmail(email)) return toast("Please enter a valid email address.", "warning");
      try {
        signedInProfile = await SSDB.updateCurrentProfile({ full_name: name, email, phone: f.phone.value.trim(), job_title: f.title.value.trim(), avatar_url: me.photo });
        toast("Profile saved. If you changed your email, check your inbox to confirm it.");
        await refresh();
        pages["user-profile"]();
      } catch (err) { toast(err.message || "Could not save profile.", "error"); }
    });
    document.getElementById("pwForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.currentTarget.elements, next = f.next.value;
      const problem = passwordProblem(next); if (problem) return toast(problem, "warning");
      if (next !== f.confirm.value) return toast("The new passwords do not match.", "warning");
      try {
        const { error } = await window.supabaseClient.auth.updateUser({ password: next });
        if (error) throw error;
        toast("Password updated successfully.");
        e.currentTarget.reset();
      } catch (err) { toast(err.message || "Could not update password.", "error"); }
    });
  };

  /* ===================================================================
     SHELL: header, sidebar, navigation, logout
  =================================================================== */
  function drawHeaderUser() {
    const me = currentUser(); if (!me) return;
    document.getElementById("headerUserName").textContent = me.name || "Teacher";
    document.getElementById("headerAvatar").innerHTML = me.photo ? `<img src="${me.photo}" alt="">` : `<span class="material-symbols-outlined">person</span>`;
  }
  function applyLogo() {
    const img = document.getElementById("sidebarSchoolLogo"), ph = document.querySelector("#schoolLogoBox .material-symbols-outlined"), data = getRaw(logoKey);
    if (data && img) { img.src = data; img.hidden = false; if (ph) ph.hidden = true; }
  }
  function setActive(section) {
    document.querySelectorAll(".sidebar .menu-item").forEach(i => i.classList.toggle("active", i.dataset.page === section));
  }
  let currentSection = "";
  function renderSection(section, { push = true } = {}) {
    if (!pages[section]) section = "dashboard";
    if (unsavedCheck?.()) {
      if (!push && currentSection) history.pushState({ section: currentSection }, "", `#${currentSection}`);
      openDialog({ title: "Leave without saving?", icon: "warning", tone: "danger", confirmText: "Leave page", cancelText: "Keep editing", message: "You have marks that are not saved yet." })
        .then(ok => { if (ok) { unsavedCheck = null; renderSection(section); } });
      return;
    }
    unsavedCheck = null; currentSection = section;
    try { pages[section](); }
    catch (err) { console.error(err); content.innerHTML = heading("Teacher's Portal", "This section could not be loaded.") + `<section class="content-card"><p class="muted pad">Something went wrong: ${esc(err.message)}</p></section>`; }
    setActive(section);
    if (window.innerWidth <= 900) sidebar.classList.remove("open");
    if (push && location.hash !== `#${section}`) history.pushState({ section }, "", `#${section}`);
    window.scrollTo({ top: 0 });
  }
  const navigate = s => renderSection(s);

  window.addEventListener("popstate", () => { const s = location.hash.slice(1); if (pages[s]) renderSection(s, { push: false }); });
  document.addEventListener("click", e => {
    const link = e.target.closest("[data-page]");
    if (link) {
      e.preventDefault();
      document.getElementById("profileDropdown").classList.remove("show");
      renderSection(link.dataset.page);
    }
    if (!e.target.closest(".profile-container")) {
      document.getElementById("profileDropdown").classList.remove("show");
      document.getElementById("profileTrigger").setAttribute("aria-expanded", "false");
    }
  });
  document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.toggle("open"));
  document.getElementById("collapseBtn").addEventListener("click", () => {
    const collapsed = sidebar.classList.toggle("collapsed");
    document.getElementById("collapseIcon").textContent = collapsed ? "left_panel_open" : "left_panel_close";
  });
  document.getElementById("profileTrigger").addEventListener("click", e => {
    e.stopPropagation();
    const open = document.getElementById("profileDropdown").classList.toggle("show");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });
  window.addEventListener("beforeunload", e => { if (unsavedCheck?.()) { e.preventDefault(); e.returnValue = ""; } });

  async function logout() {
    const ok = await openDialog({ title: "Log out of Smart Scholar?", icon: "logout", tone: "danger", confirmText: "Yes, log out", cancelText: "Stay signed in", message: "You will return to the login page. Anything you have not saved on this page will be lost." });
    if (!ok) return;
    try {
      const { error } = await window.supabaseClient.auth.signOut();
      if (error) throw error;
      location.replace(LOGIN_PAGE);
    } catch (error) {
      console.error("SMART SCHOLAR teacher logout error:", error);
      toast("Could not complete sign out. Please try again.", "error");
    }
  }
  document.getElementById("logoutButton").addEventListener("click", logout);
  document.getElementById("headerLogout").addEventListener("click", logout);

  /* ===================================================================
     START
  =================================================================== */
  async function startTeacherPortal() {
    try {
      signedInProfile = await SSDB.getCurrentProfile();
      if (signedInProfile.role !== "teacher" || signedInProfile.active !== true) {
        await window.supabaseClient.auth.signOut();
        location.replace(LOGIN_PAGE);
        return;
      }
      applyLogo();
      drawHeaderUser();
      const s = location.hash.slice(1);
      renderSection(pages[s] ? s : "dashboard", { push: false });
    } catch (error) {
      console.error("SMART SCHOLAR teacher portal startup failed:", error);
      content.innerHTML = heading("Teacher's Portal", "We could not load your account.") + `<section class="content-card"><p class="muted pad">${esc(error.message || "Please sign in again.")}</p><button class="btn btn-primary" id="teacherRetryLogin" type="button">Return to login</button></section>`;
      document.getElementById("teacherRetryLogin")?.addEventListener("click", () => location.replace(LOGIN_PAGE));
    }
  }
  startTeacherPortal();
})();
