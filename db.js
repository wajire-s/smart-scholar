/* SMART SCHOLAR Supabase student-data bridge.
   Student records are loaded before main.js starts and saved to Supabase.
   Other modules retain their existing local-storage compatibility for now. */
(() => {
  const current = document.currentScript;
  const app = current?.dataset?.app;
  const PREFIX = "smartScholar:";
  const client = () => window.supabaseClient;
  const bridge = window.SSDB || {
    getItem: key => localStorage.getItem(key),
    setItem: (key, value) => localStorage.setItem(key, value),
    removeItem: key => localStorage.removeItem(key),
    clear: () => localStorage.clear(),
    key: index => localStorage.key(index),
    get length() { return localStorage.length; },
    keys: () => Object.keys(localStorage)
  };

  let classRows = [];
  let pendingStaffSync = Promise.resolve({ ok: true });
  let pendingSync = Promise.resolve({ ok: true });
  let pendingTimetableSync = Promise.resolve({ ok: true });
  const normClass = value => String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const localClass = value => {
    const v = normClass(value);
    const m = v.match(/^(?:S|SENIOR)([1-6])$/);
    return m ? `S.${m[1]}` : String(value || "");
  };
  const fullName = row => [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" ").trim();

  async function loadStudentsFromSupabase() {
    const sb = client();
    if (!sb) throw new Error("Supabase client is not initialized. Check supabase-config.js.");
    const [classesRes, studentsRes, linksRes, guardiansRes] = await Promise.all([
      sb.from("classes").select("id,class_name,stream").order("class_name"),
      sb.from("students").select("id,admission_no,first_name,middle_name,last_name,sex,date_of_birth,class_id,admission_date,status,lin,study_status,house,previous_school,fee_payable,subjects,combination").order("created_at", { ascending: true }),
      sb.from("student_guardians").select("student_id,guardian_id,is_primary"),
      sb.from("guardians").select("id,full_name,phone,email,relationship,occupation,address")
    ]);
    for (const r of [classesRes, studentsRes, linksRes, guardiansRes]) if (r.error) throw r.error;
    classRows = classesRes.data || [];
    // Populate the existing admission stream selector from the Supabase Classes table.
    let configuredStreams = {};
    try { configuredStreams = JSON.parse(localStorage.getItem(PREFIX + "streams") || "{}"); } catch {}
    for (const row of classRows) {
      const key = localClass(row.class_name);
      if (row.stream) {
        configuredStreams[key] = [...new Set([...(configuredStreams[key] || []), row.stream])];
      }
    }
    localStorage.setItem(PREFIX + "streams", JSON.stringify(configuredStreams));
    const guardianById = new Map((guardiansRes.data || []).map(g => [String(g.id), g]));
    const primaryByStudent = new Map();
    (linksRes.data || []).forEach(link => {
      const old = primaryByStudent.get(String(link.student_id));
      if (!old || link.is_primary) primaryByStudent.set(String(link.student_id), guardianById.get(String(link.guardian_id)) || null);
    });
    const rows = (studentsRes.data || []).map(row => {
      const cls = classRows.find(c => String(c.id) === String(row.class_id));
      const guardian = primaryByStudent.get(String(row.id)) || {};
      return {
        id: `db-${row.id}`, dbId: row.id, admNo: row.admission_no || "",
        name: fullName(row), lin: row.lin || "", gender: row.sex || "",
        class: localClass(cls?.class_name), stream: cls?.stream || "",
        state: String(row.status || "active").toLowerCase() === "alumni" ? "alumni" : "active",
        status: row.study_status || "day-scholar", admittedOn: row.admission_date || "",
        dateOfBirth: row.date_of_birth || "", house: row.house || "", previousSchool: row.previous_school || "",
        feePayable: row.fee_payable == null ? null : Number(row.fee_payable),
        subjects: Array.isArray(row.subjects) ? row.subjects : [], combination: row.combination || "",
        guardianName: guardian.full_name || "", guardianPhone: guardian.phone || "",
        guardianEmail: guardian.email || "", relationship: guardian.relationship || "",
        occupation: guardian.occupation || "", address: guardian.address || ""
      };
    });
    // Supabase is authoritative for database-backed students. Keep any legacy local-only
    // learners too, so an earlier browser-only admission is not silently discarded.
    let previous = [];
    try { previous = JSON.parse(localStorage.getItem(PREFIX + "students") || "[]"); } catch {}
    const known = new Set(rows.map(s => String(s.admNo).toLowerCase()).filter(Boolean));
    const legacy = previous.filter(s => s?.admNo && !known.has(String(s.admNo).toLowerCase()));
    localStorage.setItem(PREFIX + "students", JSON.stringify([...rows, ...legacy]));
  }

  async function saveOneStudent(sb, student) {
    const parts = String(student.name || "").trim().split(/\s+/);
    const first_name = parts.shift() || "";
    const last_name = parts.length ? parts.pop() : "";
    const middle_name = parts.join(" ") || null;
    const classRow = classRows.find(c => normClass(c.class_name) === normClass(student.class) && String(c.stream || "") === String(student.stream || ""))
      || classRows.find(c => normClass(c.class_name) === normClass(student.class));
    if (!classRow) throw new Error(`No Supabase class matches ${student.class || "the selected class"}${student.stream ? ` (${student.stream})` : ""}. Check the Classes table.`);
    const payload = {
      admission_no: student.admNo,
      first_name, middle_name, last_name,
      sex: student.gender || null,
      class_id: classRow.id,
      admission_date: student.admittedOn || new Date().toISOString().slice(0, 10),
      status: student.state === "alumni" ? "alumni" : "active",
      lin: student.lin || null,
      study_status: student.status || null,
      house: student.house || null,
      previous_school: student.previousSchool || null,
      fee_payable: student.feePayable == null || student.feePayable === "" ? null : Number(student.feePayable),
      subjects: Array.isArray(student.subjects) ? student.subjects : [],
      combination: student.combination || null
    };
    const existing = await sb.from("students").select("id").eq("admission_no", student.admNo).maybeSingle();
    if (existing.error) throw existing.error;
    const isNewStudent = !existing.data;
    let saved;
    if (existing.data) {
      saved = await sb.from("students").update(payload).eq("id", existing.data.id).select("id").single();
    } else {
      saved = await sb.from("students").insert(payload).select("id").single();
    }
    if (saved.error) throw saved.error;
    const studentId = saved.data.id;

    if (student.guardianName || student.guardianPhone) {
      let guardian = null;
      if (student.guardianPhone) {
        const found = await sb.from("guardians").select("id").eq("phone", student.guardianPhone).limit(1).maybeSingle();
        if (found.error) throw found.error;
        guardian = found.data;
      }
      const guardianPayload = {
        full_name: student.guardianName || "Guardian",
        phone: student.guardianPhone || null,
        email: student.guardianEmail || null,
        relationship: student.relationship || null,
        occupation: student.occupation || null,
        address: student.address || null
      };
      if (guardian) {
        const updated = await sb.from("guardians").update(guardianPayload).eq("id", guardian.id);
        if (updated.error) throw updated.error;
      } else {
        const inserted = await sb.from("guardians").insert(guardianPayload).select("id").single();
        if (inserted.error) throw inserted.error;
        guardian = inserted.data;
      }
      const linkCheck = await sb.from("student_guardians").select("id").eq("student_id", studentId).eq("guardian_id", guardian.id).limit(1).maybeSingle();
      if (linkCheck.error) throw linkCheck.error;
      if (!linkCheck.data) {
        const linked = await sb.from("student_guardians").insert({ student_id: studentId, guardian_id: guardian.id, is_primary: true });
        if (linked.error) throw linked.error;
      }
      // Every admitted learner gets an individual parent login: Learner ID = username and password.
      await provisionParentPortalAccount(studentId);
    } else if (isNewStudent) {
      throw new Error(`Parent portal account not created for ${student.admNo}: enter the guardian's name and phone number in the admission form.`);
    } else {
      const existingLink = await sb.from('student_guardians').select('guardian_id').eq('student_id', studentId).limit(1).maybeSingle();
      if (existingLink.error) throw existingLink.error;
      if (existingLink.data) await provisionParentPortalAccount(studentId);
    }
  }

  async function provisionParentPortalAccount(studentId) {
    const sb = client();
    const result = await sb.functions.invoke('create-parent-account', { body: { student_id: Number(studentId) } });
    if (result.error) throw result.error;
    if (!result.data?.ok) throw new Error(result.data?.error || 'Automatic parent portal account creation failed.');
    return result.data;
  }


  const normStaffClass = value => String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const staffFullName = row => [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" ").trim();

  async function loadStaffFromSupabase() {
    const sb = client();
    if (!sb) throw new Error("Supabase client is not initialized.");
    const [staffRes, classRes] = await Promise.all([
      sb.from("staff").select("id,user_id,staff_number,first_name,middle_name,last_name,sex,phone,email,job_title,department,employment_status,hired_on,qualification,classes_taught,subjects_taught").order("created_at", { ascending: true }),
      sb.from("classes").select("id,class_name,stream,class_teacher_staff_id")
    ]);
    if (staffRes.error) throw staffRes.error;
    if (classRes.error) throw classRes.error;
    classRows = classRes.data || classRows;
    const teachers = (staffRes.data || []).map(row => {
      const assigned = (classRows || []).find(c => String(c.class_teacher_staff_id || "") === String(row.id));
      return {
        id: `dbstaff-${row.id}`, dbId: row.id,
        staffNo: row.staff_number || `DB-${row.id}`, name: staffFullName(row),
        gender: row.sex || "", phone: row.phone || "", email: row.email || "",
        role: row.job_title || "Staff", classAssigned: assigned ? localClass(assigned.class_name) : "",
        classesTaught: Array.isArray(row.classes_taught) ? row.classes_taught.map(localClass) : [],
        subjects: Array.isArray(row.subjects_taught) ? row.subjects_taught.join(", ") : "",
        qualification: row.qualification || "", dateJoined: row.hired_on || ""
      };
    });
    localStorage.setItem(PREFIX + "teachers", JSON.stringify(teachers));
    window.__staffBeforeSave = teachers.map(t => ({ staffNo: t.staffNo }));
  }

  async function saveOneStaff(sb, teacher) {
    const parts = String(teacher.name || "").trim().split(/\s+/);
    const first_name = parts.shift() || "";
    const last_name = parts.length ? parts.pop() : "";
    const middle_name = parts.join(" ") || null;
    const staffNo = teacher.staffNo || `ST-${Date.now()}`;
    const payload = {
      staff_number: staffNo, first_name, middle_name, last_name,
      sex: teacher.gender || null, phone: teacher.phone || null,
      email: teacher.email || null, job_title: teacher.role || "Staff",
      employment_status: "active", hired_on: teacher.dateJoined || null,
      qualification: teacher.qualification || null,
      classes_taught: Array.isArray(teacher.classesTaught) ? teacher.classesTaught : [],
      subjects_taught: String(teacher.subjects || "").split(",").map(x => x.trim()).filter(Boolean)
    };
    const found = await sb.from("staff").select("id").eq("staff_number", staffNo).maybeSingle();
    if (found.error) throw found.error;
    let saved;
    if (found.data) saved = await sb.from("staff").update(payload).eq("id", found.data.id).select("id").single();
    else saved = await sb.from("staff").insert(payload).select("id").single();
    if (saved.error) throw saved.error;
    const staffId = saved.data.id;
    // Clear only this staff member's old class-teacher link, then apply the current selection.
    const clearOld = await sb.from("classes").update({ class_teacher_staff_id: null }).eq("class_teacher_staff_id", staffId);
    if (clearOld.error) throw clearOld.error;
    if (teacher.classAssigned) {
      const matching = (classRows || []).filter(c => normStaffClass(c.class_name) === normStaffClass(teacher.classAssigned));
      if (!matching.length) throw new Error(`No database class matches ${teacher.classAssigned}.`);
      const assigned = await sb.from("classes").update({ class_teacher_staff_id: staffId }).in("id", matching.map(c => c.id));
      if (assigned.error) throw assigned.error;
    }
  }

  bridge.syncStaff = (teachers, removedStaffNos = []) => {
    pendingStaffSync = (async () => {
      const sb = client();
      if (!sb) throw new Error("Supabase client is not initialized.");
      const cr = await sb.from("classes").select("id,class_name,stream,class_teacher_staff_id");
      if (cr.error) throw cr.error;
      classRows = cr.data || [];
      for (const teacher of (teachers || [])) {
        if (!teacher?.name || !teacher?.staffNo) continue;
        await saveOneStaff(sb, teacher);
      }
      for (const staffNo of (removedStaffNos || [])) {
        const found = await sb.from("staff").select("id").eq("staff_number", staffNo).maybeSingle();
        if (found.error) throw found.error;
        if (found.data) {
          const cleared = await sb.from("classes").update({ class_teacher_staff_id: null }).eq("class_teacher_staff_id", found.data.id);
          if (cleared.error) throw cleared.error;
          const removed = await sb.from("staff").delete().eq("id", found.data.id);
          if (removed.error) throw removed.error;
        }
      }
      return { ok: true };
    })().catch(error => ({ ok: false, error: error.message || String(error) }));
    return pendingStaffSync;
  };
  bridge.flushStaff = async () => await pendingStaffSync;

  const timeToDb = value => {
    const m = String(value || "").match(/(\d{1,2}:\d{2})\s*(?:–|-|to)\s*(\d{1,2}:\d{2})/i);
    return m ? { start: m[1].padStart(5, "0"), end: m[2].padStart(5, "0") } : { start: null, end: null };
  };
  const dbTime = value => String(value || "").slice(0, 5);
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const classLabel = value => localClass(value);

  async function loadTimetablesFromSupabase() {
    const sb = client();
    const [entriesRes, subjectsRes, classesRes, staffRes] = await Promise.all([
      sb.from("timetable_entries").select("id,class_id,subject_id,teacher_staff_id,day_of_week,start_time,end_time,room,period_label,period_order"),
      sb.from("subjects").select("id,subject_name"),
      sb.from("classes").select("id,class_name,stream"),
      sb.from("staff").select("id,first_name,middle_name,last_name")
    ]);
    for (const r of [entriesRes, subjectsRes, classesRes, staffRes]) if (r.error) throw r.error;
    const subjects = new Map((subjectsRes.data || []).map(x => [String(x.id), x.subject_name]));
    const staff = new Map((staffRes.data || []).map(x => [String(x.id), staffFullName(x)]));
    const classes = classesRes.data || [];
    const byClass = {};
    for (const entry of entriesRes.data || []) {
      const clsRow = classes.find(c => String(c.id) === String(entry.class_id));
      if (!clsRow) continue;
      const label = classLabel(clsRow.class_name);
      const model = byClass[label] || (byClass[label] = { periods: [], cells: {} });
      const order = Number.isInteger(entry.period_order) ? entry.period_order : model.periods.length;
      while (model.periods.length <= order) model.periods.push({ time: "" });
      if (entry.period_label) {
        model.periods[order] = { time: dbTime(entry.start_time), label: entry.period_label };
      } else {
        const start = dbTime(entry.start_time), end = dbTime(entry.end_time);
        const time = start && end ? `${start} – ${end}` : start;
        model.periods[order] = { time };
        const dayIndex = dayNames.indexOf(entry.day_of_week);
        if (dayIndex >= 0) model.cells[`${order}-${dayIndex}`] = {
          subject: subjects.get(String(entry.subject_id)) || "",
          teacher: staff.get(String(entry.teacher_staff_id)) || ""
        };
      }
    }
    for (const [label, model] of Object.entries(byClass)) {
      localStorage.setItem(PREFIX + "timetables:" + label, JSON.stringify(model));
    }
    // Preserve browser-only timetables that have not yet been entered into Supabase.
    let legacy = {};
    try { legacy = JSON.parse(localStorage.getItem(PREFIX + "timetables") || "{}"); } catch {}
    for (const [label, model] of Object.entries(legacy || {})) {
      if (!Object.prototype.hasOwnProperty.call(byClass, label)) byClass[label] = model;
    }
    // Keep a single aggregate key for the existing main.js timetable screen.
    localStorage.setItem(PREFIX + "timetables", JSON.stringify(byClass));
  }

  bridge.syncTimetables = allTimetables => {
    pendingTimetableSync = (async () => {
      const sb = client();
      if (!sb) throw new Error("Supabase client is not initialized.");
      const [classesRes, subjectsRes, staffRes] = await Promise.all([
        sb.from("classes").select("id,class_name,stream"),
        sb.from("subjects").select("id,subject_name"),
        sb.from("staff").select("id,first_name,middle_name,last_name")
      ]);
      for (const r of [classesRes, subjectsRes, staffRes]) if (r.error) throw r.error;
      const classRows = classesRes.data || [];
      const subjectRows = subjectsRes.data || [];
      const staffRows = staffRes.data || [];
      for (const [cls, model] of Object.entries(allTimetables || {})) {
        const matchingClasses = classRows.filter(c => normClass(c.class_name) === normClass(cls));
        if (!matchingClasses.length) throw new Error(`No database class matches ${cls}.`);
        const ids = matchingClasses.map(c => c.id);
        const removed = await sb.from("timetable_entries").delete().in("class_id", ids);
        if (removed.error) throw removed.error;
        const periods = model?.periods || [];
        const cells = model?.cells || {};
        const payload = [];
        for (let pi = 0; pi < periods.length; pi++) {
          const period = periods[pi] || {};
          const range = timeToDb(period.time);
          if (period.label) {
            for (const classId of ids) payload.push({ class_id: classId, day_of_week: null, start_time: range.start, end_time: null, room: null, period_label: period.label, period_order: pi });
            continue;
          }
          for (let di = 0; di < dayNames.length; di++) {
            const cell = cells[`${pi}-${di}`] || {};
            if (!cell.subject && !cell.teacher) continue;
            const subject = subjectRows.find(x => String(x.subject_name).toLowerCase() === String(cell.subject || "").toLowerCase());
            if (!subject) throw new Error(`Subject “${cell.subject}” is missing from the Subjects table. Add it first in Subject Selection.`);
            const teacherName = String(cell.teacher || "").trim();
            const teacher = staffRows.find(x => staffFullName(x).toLowerCase() === teacherName.toLowerCase());
            if (teacherName && !teacher) throw new Error(`Teacher “${teacherName}” was not found in the Staff table.`);
            for (const classId of ids) payload.push({ class_id: classId, subject_id: subject.id, teacher_staff_id: teacher?.id || null, day_of_week: dayNames[di], start_time: range.start, end_time: range.end, room: null, period_label: null, period_order: pi });
          }
        }
        if (payload.length) {
          const inserted = await sb.from("timetable_entries").insert(payload);
          if (inserted.error) throw inserted.error;
        }
      }
      return { ok: true };
    })().catch(error => ({ ok: false, error: error.message || String(error) }));
    return pendingTimetableSync;
  };
  bridge.flushTimetables = async () => await pendingTimetableSync;


  let subjectJob = Promise.resolve({ok:true}), announcementJob = Promise.resolve({ok:true}), marksJob = Promise.resolve({ok:true}), academicJob = Promise.resolve({ok:true});
  const low = v => String(v ?? '').trim().toLowerCase();
  const uiClass2 = v => localClass(v);
  bridge.syncClassSubjects = map => {
    subjectJob = (async () => {
      const sb=client();
      const [cr,sr]=await Promise.all([sb.from('classes').select('id,class_name,stream'),sb.from('subjects').select('id,subject_name')]);
      if(cr.error) throw cr.error; if(sr.error) throw sr.error;
      const classes=cr.data||[], catalog=new Map((sr.data||[]).map(x=>[low(x.subject_name),x]));
      for(const [label,names] of Object.entries(map||{})) {
        const rows=classes.filter(c=>low(uiClass2(c.class_name))===low(label));
        if(!rows.length) throw new Error(`No database class matches ${label}.`);
        const ids=rows.map(x=>x.id), wanted=[];
        for(const name of names||[]) {
          let sub=catalog.get(low(name));
          if(!sub) { const r=await sb.from('subjects').insert({subject_name:name}).select('id,subject_name').single(); if(r.error) throw r.error; sub=r.data; catalog.set(low(name),sub); }
          wanted.push(sub.id);
        }
        const d=await sb.from('class_subjects').delete().in('class_id',ids); if(d.error) throw d.error;
        if(wanted.length) { const r=await sb.from('class_subjects').insert(ids.flatMap(class_id=>wanted.map(subject_id=>({class_id,subject_id})))); if(r.error) throw r.error; }
      }
      return {ok:true};
    })().catch(e=>({ok:false,error:e.message||String(e)})); return subjectJob;
  };
  async function loadClassSubjects2(){
    const sb=client(); const [cr,sr,lr]=await Promise.all([sb.from('classes').select('id,class_name'),sb.from('subjects').select('id,subject_name'),sb.from('class_subjects').select('class_id,subject_id')]);
    for(const r of [cr,sr,lr]) if(r.error) throw r.error;
    const map={}, cm=new Map((cr.data||[]).map(x=>[String(x.id),x.class_name])), sm=new Map((sr.data||[]).map(x=>[String(x.id),x.subject_name]));
    for(const c of cr.data||[]){const label=uiClass2(c.class_name); if(label) map[label] ||= [];}
    for(const l of lr.data||[]){const cls=uiClass2(cm.get(String(l.class_id))), sub=sm.get(String(l.subject_id)); if(cls&&sub){(map[cls] ||= []); if(!map[cls].includes(sub)) map[cls].push(sub);}}
    if(Object.keys(map).length) localStorage.setItem(PREFIX+'classSubjects',JSON.stringify(map));
  }
  bridge.syncAnnouncements = (items, removed=[]) => {
    announcementJob=(async()=>{const sb=client();
      for(const a of items||[]) if(!String(a.id).startsWith('dbann-')) {const r=await sb.from('announcements').insert({title:a.title,message:a.message,audience:a.audience||'Everyone',created_at:a.date?new Date(a.date+'T12:00:00').toISOString():new Date().toISOString()}).select('id').single(); if(r.error) throw r.error; a.id='dbann-'+r.data.id;}
      for(const id of removed){const m=String(id).match(/^dbann-(\d+)$/); if(m){const r=await sb.from('announcements').delete().eq('id',Number(m[1])); if(r.error) throw r.error;}}
      window.__announcementBaseline=(items||[]).map(a=>a.id); return {ok:true};
    })().catch(e=>({ok:false,error:e.message||String(e)})); return announcementJob;
  };
  async function loadAnnouncements2(){const sb=client();const r=await sb.from('announcements').select('id,title,message,audience,created_at').order('created_at',{ascending:false});if(r.error)throw r.error;const list=(r.data||[]).map(a=>({id:'dbann-'+a.id,title:a.title,message:a.message,audience:a.audience||'Everyone',date:String(a.created_at||'').slice(0,10),sentTo:0}));localStorage.setItem(PREFIX+'announcements',JSON.stringify(list));window.__announcementBaseline=list.map(a=>a.id);}
  async function ensureTerm2(sb, tag){const m=String(tag||'').match(/^(Term\s*\d+)\s+(.+)$/i),tn=m?m[1]:'Term 1',yn=m?m[2]:String(new Date().getFullYear());let y=await sb.from('academic_years').select('id').eq('year_name',yn).maybeSingle();if(y.error)throw y.error;if(!y.data){y=await sb.from('academic_years').insert({year_name:yn,is_current:true}).select('id').single();if(y.error)throw y.error;}let t=await sb.from('terms').select('id').eq('academic_year_id',y.data.id).eq('term_name',tn).maybeSingle();if(t.error)throw t.error;if(!t.data){t=await sb.from('terms').insert({academic_year_id:y.data.id,term_name:tn,is_current:true}).select('id').single();if(t.error)throw t.error;}return t.data.id;}
  bridge.syncMarks = markMap => {
    marksJob=(async()=>{const sb=client();const [cr,sr,st]=await Promise.all([sb.from('classes').select('id,class_name,stream'),sb.from('subjects').select('id,subject_name'),sb.from('students').select('id,class_id')]);for(const r of [cr,sr,st])if(r.error)throw r.error;const classes=cr.data||[],subs=sr.data||[],students=st.data||[],localStudent=new Map(students.map(x=>['db-'+x.id,x]));
      for(const [key,record] of Object.entries(markMap||{})){const b=key.split('|');if(b.length<4)continue;const [tag,exam,cls,...rest]=b,subjectKey=rest.join('|'),base=subjectKey.replace(/#P\d+$/,'');const subject=subs.find(x=>low(x.subject_name)===low(base));if(!subject)continue;const termId=await ensureTerm2(sb,tag);const classRowsForName=classes.filter(c=>low(uiClass2(c.class_name))===low(cls));const grouped=new Map();for(const c of classRowsForName){const roster=students.filter(st=>String(st.class_id)===String(c.id));grouped.set(String(c.id),roster.map(st=>({ ...st, sid:'db-'+st.id, score:(record||{})['db-'+st.id] })));}
        for(const [classId,group] of grouped){const c=classes.find(x=>String(x.id)===classId&&low(uiClass2(x.class_name))===low(cls));if(!c)continue;const assessmentName=`${exam} [SUBJECT:${subjectKey}]`;let a=await sb.from('assessments').select('id').eq('class_id',c.id).eq('subject_id',subject.id).eq('term_id',termId).eq('assessment_name',assessmentName).maybeSingle();if(a.error)throw a.error;if(!a.data){a=await sb.from('assessments').insert({assessment_name:assessmentName,class_id:c.id,subject_id:subject.id,term_id:termId,max_score:100}).select('id').single();if(a.error)throw a.error;}
          const ex=await sb.from('marks').select('id,student_id').eq('assessment_id',a.data.id);if(ex.error)throw ex.error;const roster=students.filter(x=>String(x.class_id)===String(c.id)), valmap=new Map(group.map(x=>[String(x.id),x.score]));for(const old of ex.data||[])if(roster.some(x=>String(x.id)===String(old.student_id))&&!valmap.has(String(old.student_id))){const d=await sb.from('marks').delete().eq('id',old.id);if(d.error)throw d.error;}
          for(const v of group){const old=(ex.data||[]).find(x=>String(x.student_id)===String(v.id));if(v.score===null||v.score===undefined||v.score===''){if(old){const d=await sb.from('marks').delete().eq('id',old.id);if(d.error)throw d.error;}}else if(old){const u=await sb.from('marks').update({score:Number(v.score)}).eq('id',old.id);if(u.error)throw u.error;}else{const i=await sb.from('marks').insert({assessment_id:a.data.id,student_id:v.id,score:Number(v.score)});if(i.error)throw i.error;}}
        }
      }return {ok:true};
    })().catch(e=>({ok:false,error:e.message||String(e)}));return marksJob;
  };
  async function loadMarks2(){const sb=client();const [ar,mr,cr,sr,str,tr,yr]=await Promise.all([sb.from('assessments').select('id,assessment_name,class_id,subject_id,term_id'),sb.from('marks').select('assessment_id,student_id,score'),sb.from('classes').select('id,class_name'),sb.from('subjects').select('id,subject_name'),sb.from('students').select('id'),sb.from('terms').select('id,term_name,academic_year_id'),sb.from('academic_years').select('id,year_name')]);for(const r of [ar,mr,cr,sr,str,tr,yr])if(r.error)throw r.error;const cm=new Map((cr.data||[]).map(x=>[String(x.id),x.class_name])),sm=new Map((sr.data||[]).map(x=>[String(x.id),x.subject_name])),st=new Set((str.data||[]).map(x=>String(x.id))),ym=new Map((yr.data||[]).map(x=>[String(x.id),x.year_name])),tm=new Map((tr.data||[]).map(x=>[String(x.id),`${x.term_name} ${ym.get(String(x.academic_year_id))||''}`.trim()])),out={};for(const a of ar.data||[]){const cls=cm.get(String(a.class_id)),sub=sm.get(String(a.subject_id));if(!cls||!sub)continue;const parsed=String(a.assessment_name).match(/^(.*?) \[SUBJECT:(.*?)\]$/),exam=parsed?parsed[1]:a.assessment_name,subkey=parsed?parsed[2]:sub,k=`${tm.get(String(a.term_id))||'Term 1'}|${exam}|${uiClass2(cls)}|${subkey}`;out[k]||={};for(const m of mr.data||[])if(String(m.assessment_id)===String(a.id)&&st.has(String(m.student_id)))out[k]['db-'+m.student_id]=Number(m.score);}if(Object.keys(out).length)localStorage.setItem(PREFIX+'marks',JSON.stringify(out));}


  // Academic years, terms, grading scales and report remarks
  let academicYearRows = [];
  const parseYear = v => String(v || '').trim();
  async function loadAcademicSetup2(){
    const sb=client();
    const [yr,tr,gr,rr]=await Promise.all([
      sb.from('academic_years').select('id,year_name,is_current').order('year_name',{ascending:false}),
      sb.from('terms').select('id,academic_year_id,term_name,is_current,next_term_start,fees_due,report_theme,term_open_date,term_close_date'),
      sb.from('grading_scales').select('id,scale_key,min_score,max_score,grade,points,comment,level,descriptor,meaning,sort_order'),
      sb.from('report_remarks').select('id,min_average,max_average,teacher_comment,head_comment,sort_order')
    ]);
    for(const r of [yr,tr,gr,rr]) if(r.error) throw r.error;
    academicYearRows=yr.data||[];
    localStorage.setItem(PREFIX+'academicYears',JSON.stringify(academicYearRows.map(y=>({id:String(y.id),year:y.year_name,isCurrent:!!y.is_current}))));
    const years=new Map(academicYearRows.map(y=>[String(y.id),y.year_name]));
    const termRows=(tr.data||[]).map(t=>({id:String(t.id),year:years.get(String(t.academic_year_id))||'',term:t.term_name,isCurrent:!!t.is_current,opens:t.term_open_date||'',closes:t.term_close_date||'',nextOpens:t.next_term_start||'',feesDue:t.fees_due||'',theme:t.report_theme||''}));
    localStorage.setItem(PREFIX+'academicTerms',JSON.stringify(termRows));
    if(termRows.length){const cur=termRows.find(t=>t.isCurrent)||termRows[0];localStorage.setItem(PREFIX+'term',JSON.stringify({year:cur.year,term:cur.term,opens:cur.opens,closes:cur.closes,nextOpens:cur.nextOpens,feesDue:cur.feesDue,theme:cur.theme}));}
    const scales={grades:[],competency:[],alevelGrades:[]};
    for(const g of gr.data||[]){const k=({numeric:'grades',competency:'competency',alevel:'alevelGrades'})[g.scale_key];if(!k)continue;const row={min:Number(g.min_score),max:Number(g.max_score),grade:g.grade||''};if(g.points!=null)row.points=Number(g.points);if(g.comment)row.comment=g.comment;if(g.level)row.level=g.level;if(g.descriptor)row.descriptor=g.descriptor;if(g.meaning)row.meaning=g.meaning;scales[k].push(row);}
    for(const [k,v] of Object.entries(scales)) if(v.length)localStorage.setItem(PREFIX+k,JSON.stringify(v.sort((a,b)=>b.min-a.min)));
    if((rr.data||[]).length)localStorage.setItem(PREFIX+'remarks',JSON.stringify(rr.data.map(r=>({min:Number(r.min_average),max:Number(r.max_average),teacher:r.teacher_comment||'',head:r.head_comment||''}))));
  }
  bridge.syncAcademicYears = rows => academicJob=(async()=>{const sb=client();const incoming=rows||[];for(const y of incoming){const name=parseYear(y.year);if(!name)continue;let q=await sb.from('academic_years').select('id').eq('year_name',name).maybeSingle();if(q.error)throw q.error;if(q.data){const u=await sb.from('academic_years').update({is_current:!!y.isCurrent}).eq('id',q.data.id);if(u.error)throw u.error;}else{const i=await sb.from('academic_years').insert({year_name:name,is_current:!!y.isCurrent});if(i.error)throw i.error;}}if(incoming.some(y=>y.isCurrent)){const current=incoming.find(y=>y.isCurrent);const q=await sb.from('academic_years').update({is_current:false}).neq('year_name',parseYear(current.year));if(q.error)throw q.error;}return {ok:true};})().catch(e=>({ok:false,error:e.message||String(e)}));
  bridge.syncTermSettings = data => academicJob=(async()=>{const sb=client();const year=parseYear(data.year);let y=await sb.from('academic_years').select('id').eq('year_name',year).maybeSingle();if(y.error)throw y.error;if(!y.data){y=await sb.from('academic_years').insert({year_name:year,is_current:true}).select('id').single();if(y.error)throw y.error;}const yr=await sb.from('academic_years').update({is_current:true}).eq('id',y.data.id);if(yr.error)throw yr.error;const other=await sb.from('academic_years').update({is_current:false}).neq('id',y.data.id);if(other.error)throw other.error;let t=await sb.from('terms').select('id').eq('academic_year_id',y.data.id).eq('term_name',data.term).maybeSingle();if(t.error)throw t.error;const resetTerms=await sb.from('terms').update({is_current:false}).eq('is_current',true);if(resetTerms.error)throw resetTerms.error;const payload={academic_year_id:y.data.id,term_name:data.term,is_current:true,term_open_date:data.opens||null,term_close_date:data.closes||null,next_term_start:data.nextOpens||null,fees_due:data.feesDue||null,report_theme:data.theme||null};if(t.data){const u=await sb.from('terms').update(payload).eq('id',t.data.id);if(u.error)throw u.error;}else{const i=await sb.from('terms').insert(payload);if(i.error)throw i.error;}const clear=await sb.from('terms').update({is_current:false}).eq('is_current',true).neq('academic_year_id',y.data.id);if(clear.error)throw clear.error;return {ok:true};})().catch(e=>({ok:false,error:e.message||String(e)}));
  bridge.syncGradingScale = (key,rows) => academicJob=(async()=>{const sb=client();const scaleKey=({grades:'numeric',competency:'competency',alevelGrades:'alevel'})[key];if(!scaleKey)throw new Error('Unknown grading scale.');const del=await sb.from('grading_scales').delete().eq('scale_key',scaleKey);if(del.error)throw del.error;const payload=(rows||[]).map((r,i)=>({scale_key:scaleKey,min_score:Number(r.min),max_score:Number(r.max),grade:r.grade||null,points:r.points===''||r.points==null?null:Number(r.points),comment:r.comment||null,level:r.level||null,descriptor:r.descriptor||null,meaning:r.meaning||null,sort_order:i}));if(payload.length){const ins=await sb.from('grading_scales').insert(payload);if(ins.error)throw ins.error;}return {ok:true};})().catch(e=>({ok:false,error:e.message||String(e)}));
  bridge.syncReportRemarks = rows => academicJob=(async()=>{const sb=client();const del=await sb.from('report_remarks').delete().neq('id',0);if(del.error)throw del.error;const payload=(rows||[]).map((r,i)=>({min_average:Number(r.min),max_average:Number(r.max),teacher_comment:r.teacher||null,head_comment:r.head||null,sort_order:i}));if(payload.length){const ins=await sb.from('report_remarks').insert(payload);if(ins.error)throw ins.error;}return {ok:true};})().catch(e=>({ok:false,error:e.message||String(e)}));


  // Financial Services: fee structures, invoices, payments/receipts and expenses.
  let financeJob = Promise.resolve({ok:true});
  let paymentJob = Promise.resolve({ok:true});
  let expenseJob = Promise.resolve({ok:true});
  let financeClassRows = [];
  let financeStudentRows = [];
  const financeTag = () => {
    let t={}; try { t=JSON.parse(localStorage.getItem(PREFIX+'term')||'{}'); } catch {}
    return `${t.term||'Term 1'} ${t.year||new Date().getFullYear()}`.trim();
  };
  const financeStudentId = id => { const m=String(id||'').match(/^db-(\d+)$/); return m?Number(m[1]):null; };
  const financeClassKey = v => uiClass2(v);
  async function resolveFinanceTerm(sb, tag=financeTag()) { return await ensureTerm2(sb,tag); }
  async function ensureFinanceInvoice(sb, studentId, termId, amountDue) {
    let q=await sb.from('student_invoices').select('id,amount_due').eq('student_id',studentId).eq('term_id',termId).limit(1).maybeSingle();
    if(q.error) throw q.error;
    const payload={amount_due:Number(amountDue)||0,description:'School fees'};
    if(q.data){ const u=await sb.from('student_invoices').update(payload).eq('id',q.data.id).select('id').single(); if(u.error)throw u.error; return u.data.id; }
    const year=financeTag().match(/(\d{4})/)?.[1]||String(new Date().getFullYear());
    const ins=await sb.from('student_invoices').insert({student_id:studentId,term_id:termId,invoice_number:`INV-${year}-${studentId}-${termId}`,status:'unpaid',...payload}).select('id').single();
    if(ins.error) throw ins.error;
    return ins.data.id;
  }
  async function refreshInvoiceStatus(sb, invoiceId) {
    const [inv,pay]=await Promise.all([
      sb.from('student_invoices').select('amount_due').eq('id',invoiceId).single(),
      sb.from('payments').select('amount_paid').eq('invoice_id',invoiceId)
    ]);
    if(inv.error)throw inv.error; if(pay.error)throw pay.error;
    const paid=(pay.data||[]).reduce((n,x)=>n+Number(x.amount_paid||0),0), due=Number(inv.data.amount_due||0);
    const status=paid>=due&&due>0?'paid':paid>0?'partial':'unpaid';
    const u=await sb.from('student_invoices').update({status}).eq('id',invoiceId); if(u.error)throw u.error;
  }
  async function loadFinancial2(){
    const sb=client();
    const [cl,st,feesRes,invRes,payRes,expRes,yrRes,termRes]=await Promise.all([
      sb.from('classes').select('id,class_name,stream'),
      sb.from('students').select('id,admission_no,first_name,middle_name,last_name,class_id,fee_payable,study_status,status'),
      sb.from('class_fee_structures').select('id,class_id,term_id,day_fee,boarding_fee'),
      sb.from('student_invoices').select('id,student_id,term_id,invoice_number,amount_due,due_date,status,description'),
      sb.from('payments').select('id,invoice_id,student_id,amount_paid,payment_method,reference_number,payment_date,receipt_no,note,local_payment_id').order('payment_date',{ascending:false}),
      sb.from('expenses').select('id,expense_date,category,amount,paid_to,payment_method,description,local_expense_id').order('expense_date',{ascending:false}),
      sb.from('academic_years').select('id,year_name'),
      sb.from('terms').select('id,term_name,academic_year_id')
    ]);
    for(const r of [cl,st,feesRes,invRes,payRes,expRes,yrRes,termRes]) if(r.error)throw r.error;
    financeClassRows=cl.data||[]; financeStudentRows=st.data||[];
    const yearMap=new Map((yrRes.data||[]).map(x=>[String(x.id),x.year_name]));
    const termMap=new Map((termRes.data||[]).map(x=>[String(x.id),`${x.term_name} ${yearMap.get(String(x.academic_year_id))||''}`.trim()]));
    const activeTerm=financeTag();
    const feeRows=(feesRes.data||[]).filter(x=>(termMap.get(String(x.term_id))||'')===activeTerm);
    if(feeRows.length){
      const fees={};
      for(const row of feeRows){const c=financeClassRows.find(x=>String(x.id)===String(row.class_id));if(!c)continue;const key=financeClassKey(c.class_name);fees[key]||={day:0,boarder:0};fees[key].day=Number(row.day_fee||0);fees[key].boarder=Number(row.boarding_fee||0);}
      localStorage.setItem(PREFIX+'fees',JSON.stringify(fees));
    }
    const studentMap=new Map((st.data||[]).map(x=>[String(x.id),x]));
    const invoices=new Map((invRes.data||[]).map(x=>[String(x.id),x]));
    const paymentRows=(payRes.data||[]).map(x=>{
      const inv=invoices.get(String(x.invoice_id));
      const localId=x.local_payment_id||`dbpay-${x.id}`;
      return {id:String(localId),dbPaymentId:x.id,invoiceId:x.invoice_id,studentId:`db-${x.student_id}`,amount:Number(x.amount_paid||0),method:x.payment_method||'Cash',date:String(x.payment_date||'').slice(0,10),term:termMap.get(String(inv?.term_id))||activeTerm,receiptNo:x.receipt_no||`RCT-${x.id}`,note:x.note||x.reference_number||''};
    });
    localStorage.setItem(PREFIX+'payments',JSON.stringify(paymentRows));
    window.__financePaymentBaseline=paymentRows.map(x=>x.id);
    const expenses=(expRes.data||[]).map(x=>({id:x.local_expense_id||`dbexp-${x.id}`,dbExpenseId:x.id,date:x.expense_date,category:x.category,amount:Number(x.amount||0),paidTo:x.paid_to||'',method:x.payment_method||'Cash',description:x.description||''}));
    localStorage.setItem(PREFIX+'expenses',JSON.stringify(expenses));
    window.__financeExpenseBaseline=expenses.map(x=>x.id);
  }
  bridge.syncFeeStructure = rows => financeJob=(async()=>{
    const sb=client(), termId=await resolveFinanceTerm(sb);
    const [cl,st]=await Promise.all([sb.from('classes').select('id,class_name,stream'),sb.from('students').select('id,class_id,fee_payable,study_status,status')]);
    if(cl.error)throw cl.error;if(st.error)throw st.error;
    financeClassRows=cl.data||[];financeStudentRows=st.data||[];
    for(const c of financeClassRows){const key=financeClassKey(c.class_name),f=(rows||{})[key]||{day:0,boarder:0};
      let old=await sb.from('class_fee_structures').select('id').eq('class_id',c.id).eq('term_id',termId).limit(1).maybeSingle();if(old.error)throw old.error;
      const payload={class_id:c.id,term_id:termId,day_fee:Number(f.day)||0,boarding_fee:Number(f.boarder)||0};
      const r=old.data?await sb.from('class_fee_structures').update(payload).eq('id',old.data.id):await sb.from('class_fee_structures').insert(payload);if(r.error)throw r.error;
    }
    const feeByClass=new Map();for(const c of financeClassRows){const key=financeClassKey(c.class_name),f=(rows||{})[key]||{day:0,boarder:0};feeByClass.set(String(c.id),f);}
    for(const st of financeStudentRows){if(String(st.status||'active').toLowerCase()==='alumni')continue;const f=feeByClass.get(String(st.class_id))||{day:0,boarder:0};const isBoarder=['boarder','boarding'].includes(String(st.study_status||'').toLowerCase());const due=st.fee_payable==null?(isBoarder?f.boarder:f.day):Number(st.fee_payable);const invoiceId=await ensureFinanceInvoice(sb,st.id,termId,due);await refreshInvoiceStatus(sb,invoiceId);}
    return {ok:true};
  })().catch(e=>({ok:false,error:e.message||String(e)}));
  bridge.flushFinance = async()=>await financeJob;
  bridge.syncPayments = items => paymentJob=(async()=>{
    const sb=client(), baseline=window.__financePaymentBaseline||[], current=(items||[]).map(x=>String(x.id));
    for(const p of items||[]){
      const sid=financeStudentId(p.studentId);if(!sid)throw new Error(`Payment ${p.receiptNo||''} belongs to a student not yet saved in Supabase.`);
      const termId=await resolveFinanceTerm(sb,p.term||financeTag());
      const student=financeStudentRows.find(x=>String(x.id)===String(sid))||null;
      let due=0;const inv=await sb.from('student_invoices').select('id,amount_due').eq('student_id',sid).eq('term_id',termId).limit(1).maybeSingle();if(inv.error)throw inv.error;
      if(inv.data)due=Number(inv.data.amount_due||0);else if(student){const c=financeClassRows.find(x=>String(x.id)===String(student.class_id));const key=financeClassKey(c?.class_name);let f=loadLocalFee(key);const isB=['boarder','boarding'].includes(String(student.study_status||'').toLowerCase());due=student.fee_payable==null?(isB?f.boarder:f.day):Number(student.fee_payable);}
      const invoiceId=await ensureFinanceInvoice(sb,sid,termId,due);
      const localId=String(p.id).startsWith('dbpay-')?null:String(p.id);
      if(localId){let existing=await sb.from('payments').select('id').eq('local_payment_id',localId).limit(1).maybeSingle();if(existing.error)throw existing.error;
        const payload={invoice_id:invoiceId,student_id:sid,amount_paid:Number(p.amount)||0,payment_method:p.method||'Cash',reference_number:p.note||null,payment_date:p.date||new Date().toISOString().slice(0,10),receipt_no:p.receiptNo||null,note:p.note||null,local_payment_id:localId};
        if(existing.data){const u=await sb.from('payments').update(payload).eq('id',existing.data.id);if(u.error)throw u.error;}else{const i=await sb.from('payments').insert(payload);if(i.error)throw i.error;}
      }
      await refreshInvoiceStatus(sb,invoiceId);
    }
    for(const id of baseline.filter(x=>!current.includes(String(x)))){
      let old;
      if(String(id).startsWith('dbpay-')) old=await sb.from('payments').select('id,invoice_id').eq('id',Number(String(id).slice(6))).maybeSingle();
      else old=await sb.from('payments').select('id,invoice_id').eq('local_payment_id',String(id)).limit(1).maybeSingle();
      if(old?.error)throw old.error;
      let del;
      if(String(id).startsWith('dbpay-'))del=await sb.from('payments').delete().eq('id',Number(String(id).slice(6)));
      else del=await sb.from('payments').delete().eq('local_payment_id',String(id));
      if(del.error)throw del.error;
      if(old?.data?.invoice_id) await refreshInvoiceStatus(sb,old.data.invoice_id);
    }
    window.__financePaymentBaseline=current;
    return {ok:true};
  })().catch(e=>({ok:false,error:e.message||String(e)}));
  function loadLocalFee(cls){let f={day:0,boarder:0};try{const all=JSON.parse(localStorage.getItem(PREFIX+'fees')||'{}');f={...f,...(all[cls]||{})};}catch{}return f;}
  bridge.flushPayments=async()=>await paymentJob;
  bridge.syncExpenses = items => expenseJob=(async()=>{
    const sb=client(),baseline=window.__financeExpenseBaseline||[],current=(items||[]).map(x=>String(x.id));
    for(const x of items||[]){const localId=String(x.id).startsWith('dbexp-')?null:String(x.id);const payload={expense_date:x.date||new Date().toISOString().slice(0,10),category:x.category,amount:Number(x.amount)||0,paid_to:x.paidTo||null,payment_method:x.method||null,description:x.description||null,recorded_by:(await sb.auth.getUser()).data?.user?.id||null};
      if(String(x.id).startsWith('dbexp-')){const u=await sb.from('expenses').update(payload).eq('id',Number(String(x.id).slice(6)));if(u.error)throw u.error;}
      else {let q=await sb.from('expenses').select('id').eq('local_expense_id',localId).limit(1).maybeSingle();if(q.error)throw q.error;if(q.data){const u=await sb.from('expenses').update(payload).eq('id',q.data.id);if(u.error)throw u.error;}else{const i=await sb.from('expenses').insert({...payload,local_expense_id:localId});if(i.error)throw i.error;}}
    }
    for(const id of baseline.filter(x=>!current.includes(String(x)))){let d;if(String(id).startsWith('dbexp-'))d=await sb.from('expenses').delete().eq('id',Number(String(id).slice(6)));else d=await sb.from('expenses').delete().eq('local_expense_id',String(id));if(d.error)throw d.error;}
    window.__financeExpenseBaseline=current;return {ok:true};
  })().catch(e=>({ok:false,error:e.message||String(e)}));
  bridge.flushExpenses=async()=>await expenseJob;

  bridge.syncStudents = (students, removedLearnerIds = []) => {
    pendingSync = (async () => {
      const sb = client();
      if (!sb) throw new Error("Supabase client is not initialized.");
      // Refresh class IDs before each batch in case classes were edited.
      const cr = await sb.from("classes").select("id,class_name,stream");
      if (cr.error) throw cr.error;
      classRows = cr.data || [];
      for (const student of (students || [])) {
        if (!student?.admNo) continue;
        await saveOneStudent(sb, student);
      }
      for (const admissionNo of (removedLearnerIds || [])) {
        const found = await sb.from("students").select("id").eq("admission_no", admissionNo).maybeSingle();
        if (found.error) throw found.error;
        if (found.data) {
          const links = await sb.from("student_guardians").delete().eq("student_id", found.data.id);
          if (links.error) throw links.error;
          const removed = await sb.from("students").delete().eq("id", found.data.id);
          if (removed.error) throw removed.error;
        }
      }
      return { ok: true };
    })().catch(error => ({ ok: false, error: error.message || String(error) }));
    return pendingSync;
  };
  bridge.flushStudents = async () => await pendingSync;

  // Contact management and automatic per-learner parent accounts.
  bridge.listGuardianContacts = async () => {
    const sb = client();
    const [g, links, students, classes, accounts] = await Promise.all([
      sb.from('guardians').select('id,full_name,phone,email,relationship,occupation,address').order('full_name'),
      sb.from('student_guardians').select('id,student_id,guardian_id,is_primary'),
      sb.from('students').select('id,admission_no,first_name,middle_name,last_name,class_id'),
      sb.from('classes').select('id,class_name,stream'),
      sb.from('parent_portal_accounts').select('student_id,user_id')
    ]);
    for (const r of [g, links, students, classes, accounts]) if (r.error) throw r.error;
    const sm = new Map((students.data||[]).map(x=>[String(x.id),x]));
    const cm = new Map((classes.data||[]).map(x=>[String(x.id),x]));
    const accountIds = new Set((accounts.data||[]).map(x=>String(x.student_id)));
    return (g.data||[]).map(x=>({ ...x, learners:(links.data||[]).filter(l=>String(l.guardian_id)===String(x.id)).map(l=>{const st=sm.get(String(l.student_id));const cl=cm.get(String(st?.class_id));return st?{id:st.id,admission_no:st.admission_no,name:[st.first_name,st.middle_name,st.last_name].filter(Boolean).join(' '),class_name:cl?.class_name||'',stream:cl?.stream||'',is_primary:l.is_primary,portal_account:accountIds.has(String(st.id))}:null;}).filter(Boolean) }));
  };
  bridge.listContactLearners = async () => {
    const sb=client(); const [s,c]=await Promise.all([sb.from('students').select('id,admission_no,first_name,middle_name,last_name,class_id').order('admission_no'),sb.from('classes').select('id,class_name,stream')]);
    if(s.error)throw s.error;if(c.error)throw c.error;const cm=new Map((c.data||[]).map(x=>[String(x.id),x]));
    return (s.data||[]).map(x=>{const cl=cm.get(String(x.class_id));return{id:x.id,admission_no:x.admission_no,name:[x.first_name,x.middle_name,x.last_name].filter(Boolean).join(' '),class_name:cl?.class_name||'',stream:cl?.stream||''};});
  };
  bridge.saveGuardianContact = async (record) => {
    const sb=client(); const payload={full_name:record.full_name,phone:record.phone||null,email:record.email||null,relationship:record.relationship||null,occupation:record.occupation||null,address:record.address||null};
    let id=record.id;
    if(id){const r=await sb.from('guardians').update(payload).eq('id',id);if(r.error)throw r.error;}
    else{const r=await sb.from('guardians').insert(payload).select('id').single();if(r.error)throw r.error;id=r.data.id;}
    const old=await sb.from('student_guardians').select('id,student_id').eq('guardian_id',id);if(old.error)throw old.error;
    const wanted=(record.student_ids||[]).map(String);const remove=(old.data||[]).filter(x=>!wanted.includes(String(x.student_id))).map(x=>x.id);
    if(remove.length){const r=await sb.from('student_guardians').delete().in('id',remove);if(r.error)throw r.error;}
    const have=new Set((old.data||[]).map(x=>String(x.student_id)));
    for(const sid of wanted){if(!have.has(sid)){const r=await sb.from('student_guardians').insert({guardian_id:id,student_id:Number(sid),is_primary:(old.data||[]).length===0});if(r.error)throw r.error;}}
    for(const sid of wanted) await provisionParentPortalAccount(Number(sid));
    return id;
  };
  bridge.deleteGuardianContact = async id => {const sb=client();const r=await sb.from('guardians').delete().eq('id',id);if(r.error)throw r.error;return true;};
  bridge.createParentPortalAccount = async studentId => await provisionParentPortalAccount(studentId);


  // General Settings: school profile, signed-in profile and privileged user administration.
  bridge.getSchoolProfile = async () => {
    const sb = client();
    const r = await sb.from("school_profile").select("*").order("id", { ascending: true }).limit(1).maybeSingle();
    if (r.error) throw r.error;
    return r.data || null;
  };
  bridge.saveSchoolProfile = async record => {
    const sb = client();
    const payload = {
      school_name: String(record.school_name || "SMART SCHOLAR COLLEGE").trim(),
      school_abbreviation: record.school_abbreviation || null,
      motto: record.motto || null, address: record.address || null,
      district: record.district || null, country: record.country || "Uganda",
      registration_number: record.registration_number || null,
      phone: record.phone || null, phone2: record.phone2 || null,
      email: record.email || null, website: record.website || null,
      currency: record.currency || "UGX", timezone: record.timezone || "Africa/Kampala",
      houses: record.houses || null, logo_url: record.logo_url || null,
      updated_at: new Date().toISOString()
    };
    const existing = await sb.from("school_profile").select("id").order("id", { ascending: true }).limit(1).maybeSingle();
    if (existing.error) throw existing.error;
    let r;
    if (existing.data?.id != null) r = await sb.from("school_profile").update(payload).eq("id", existing.data.id).select("*").single();
    else r = await sb.from("school_profile").insert(payload).select("*").single();
    if (r.error) throw r.error;
    return r.data;
  };
  bridge.getCurrentProfile = async () => {
    const sb = client();
    const auth = await sb.auth.getUser();
    if (auth.error) throw auth.error;
    if (!auth.data?.user) throw new Error("Your session has expired. Please log in again.");
    const user = auth.data.user;
    const r = await sb.from("profiles").select("id,full_name,role,active,phone,job_title,avatar_url").eq("id", user.id).single();
    if (r.error) throw r.error;
    return { ...r.data, email: user.email || "" };
  };
  bridge.updateCurrentProfile = async record => {
    const sb = client();
    const auth = await sb.auth.getUser();
    if (auth.error) throw auth.error;
    const user = auth.data?.user;
    if (!user) throw new Error("Your session has expired. Please log in again.");
    const email = String(record.email || "").trim();
    if (!email) throw new Error("Email address is required.");
    if (email.toLowerCase() !== String(user.email || "").toLowerCase()) {
      const changed = await sb.auth.updateUser({ email });
      if (changed.error) throw changed.error;
    }
    // Use a narrowly scoped SECURITY DEFINER RPC so staff can edit only
    // their own permitted profile fields without receiving UPDATE access to role/active.
    const r = await sb.rpc("update_my_profile", {
      p_full_name: String(record.full_name || "").trim(),
      p_phone: record.phone || null,
      p_job_title: record.job_title || null,
      p_avatar_url: record.avatar_url || null
    });
    if (r.error) throw r.error;
    const profile = Array.isArray(r.data) ? r.data[0] : r.data;
    if (!profile) throw new Error("The profile update did not return a saved profile.");
    return { ...profile, email };
  };
  bridge.manageSystemUsers = async payload => {
    const sb = client();
    const r = await sb.functions.invoke("manage-system-users", { body: payload });
    if (r.error) throw r.error;
    if (!r.data?.ok) throw new Error(r.data?.error || "The user-management request failed.");
    return r.data;
  };


  window.SSDB = bridge;

  if (!app) return;
  const loadApp = async () => {
    try {
      await loadStudentsFromSupabase();
      await loadStaffFromSupabase();
      await loadTimetablesFromSupabase();
      await loadClassSubjects2();
      await loadAnnouncements2();
      await loadMarks2();
      await loadAcademicSetup2();
      await loadFinancial2();
    } catch (error) {
      console.error("SMART SCHOLAR could not load student records from Supabase:", error);
      window.__studentDatabaseLoadError = error.message || String(error);
      // Still start the app so the administrator can see the page and its error message.
    }
    const script = document.createElement("script");
    script.src = app;
    script.defer = false;
    script.onerror = () => console.error(`SMART SCHOLAR could not load ${app}.`);
    document.body.appendChild(script);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadApp, { once: true });
  else loadApp();
})();
