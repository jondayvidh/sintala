(function () {
'use strict';
const store = window.SintalaStore;
const model = store.get();
model.availability = model.availability || { teacherId: 'TCH-0001', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', slotMinutes: 30 };
const scale = window.SintalaData.gradingScale;
const PROGRAM_UNITS = window.SintalaData.programUnits;
const app = document.getElementById('content');
const toastEl = document.getElementById('toast');
const params = { page: 'Dashboard', search: '', classId: model.settings.classId, selectedStudentId: null, semesterId: null, alertFilter: 'all', gradeFilter: 'all', gradeSearch: '', gradeSort: 'name', profileEditing: false, passwordMessage: '' };
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
let toastTimer;
let pendingImport = null;
function safeSession(key) {
  try { const value = sessionStorage.getItem(key); if (value) return value; } catch (_) {}
  try {
    const fallback = JSON.parse(localStorage.getItem('sintala-fallback-session') || '{}');
    return fallback[key] || null;
  } catch (_) { return null; }
}
let role = safeSession('sintalaRole') || 'student';
if (!['student', 'teacher'].includes(role)) role = 'student';
if (!safeSession('sintalaRole')) window.location.replace('login.html');
const userId = safeSession('sintalaUser') || (role === 'teacher' ? 'TCH-0001' : 'STU-2023-00123');
const ICON_PATHS = {
  'dashboard': '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  'evaluation': '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  'curriculum': '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  'records': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'classes': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'gradebook': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  'students': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'advising': '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  'appointments': '<path d="M8 2v4"/><path d="M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/>',
  'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'profile': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'logout': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'trash': '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  'alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};
function ic(name) { return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ''}</svg>`; }
const icons = {
  Dashboard: 'dashboard', Evaluation: 'evaluation', Curriculum: 'curriculum', Records: 'records', Classes: 'classes', Gradebook: 'gradebook', Students: 'students', Advising: 'advising', Appointments: 'appointments', Alerts: 'bell', Profile: 'profile'
};
const studentPages = [
  ['Dashboard', 'Overview', 'WORKSPACE'], ['Evaluation', 'Academic evaluation'], ['Curriculum', 'Curriculum progress'], ['Records', 'Academic records'], ['Appointments', 'Advising appointments', 'SUPPORT'], ['Alerts', 'Notifications'], ['Profile', 'Profile & settings', 'ACCOUNT']
];
const teacherPages = [
  ['Dashboard', 'Overview', 'WORKSPACE'], ['Classes', 'Classes & subjects'], ['Gradebook', 'Gradebook / class record'], ['Students', 'Student monitoring', 'STUDENT SUPPORT'], ['Advising', 'Advising & interventions'], ['Appointments', 'Appointments'], ['Alerts', 'Notifications'], ['Profile', 'Profile & settings', 'ACCOUNT']
];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const fmtDate = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const fmtDateTime = value => value ? new Date(value).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
const toMinutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
function isFutureDateTime(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIME_PATTERN.test(time)) return false;
  const value = new Date(`${date}T${time}:00`);
  return Number.isFinite(value.getTime()) && localDateString(value) === date && value > new Date();
}
const initials = name => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const currentUser = () => role === 'teacher' ? model.profiles.teacher : model.students.find(s => s.id === userId) || model.profiles.student;
const fullName = person => [person?.first, person?.middle, person?.last].filter(Boolean).join(' ') || person?.name || 'Unknown';
const currentStudent = () => model.students.find(s => s.id === (role === 'student' ? userId : 'STU-2023-00123')) || model.students[0];
const activeClass = () => model.classes.find(c => c.id === params.classId) || model.classes[0];
const studentById = id => model.students.find(s => s.id === id);
const classById = id => model.classes.find(c => c.id === id);
const isStudent = () => role === 'student';
const isTeacher = () => role === 'teacher';
const studentName = id => fullName(studentById(id));
const assessmentLabel = item => item.name || item.category || 'Assessment';
function toast(message, kind) {
  toastEl.textContent = message;
  toastEl.className = `toast show${kind ? ` ${kind}` : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}
function persist(successMessage) {
  const ok = store.save();
  if (successMessage) toast(successMessage, ok ? 'success' : 'warning');
  return ok;
}
function addActivity(text) {
  model.activity.unshift({ id: makeId('ACT'), text, createdAt: new Date().toISOString() });
  model.activity = model.activity.slice(0, 60);
}
function makeId(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
function addNotification(recipientId, title, message, category, level, related) {
  model.notifications.unshift({ id: makeId('NT'), recipientId, title, message, category, level: level || 'info', related: related || '', createdAt: new Date().toISOString(), read: false });
  model.notifications = model.notifications.slice(0, 120);
}
function myNotifications() { return model.notifications.filter(n => n.recipientId === userId); }
function unreadCount() { return myNotifications().filter(n => !n.read).length; }
function myAppointments() { return model.appointments.filter(a => isStudent() ? a.studentId === userId : a.teacherId === userId); }
function notifyAppointment(appointment, title, message) {
  addNotification(appointment.studentId, title, message, 'appointment', 'info', appointment.course);
  addNotification(appointment.teacherId, title, message, 'appointment', 'info', appointment.course);
}
function percentForParts(parts) {
  if (!Array.isArray(parts) || !parts.length) return null;
  let weightTotal = 0;
  let weightedScore = 0;
  for (const part of parts) {
    if (!Array.isArray(part) || part.length < 3 || part[2] === null || part[2] === undefined || part[2] === '') return null;
    const weight = Number(part[1]);
    const score = Number(part[2]);
    if (!Number.isFinite(weight) || weight < 0 || !Number.isFinite(score) || score < 0 || score > 100) return null;
    weightTotal += weight;
    weightedScore += weight * score / 100;
  }
  if (Math.round(weightTotal * 10) / 10 !== 100) return null;
  return Math.round(weightedScore * 10) / 10;
}
function percentFor(classRecord, studentId) {
  const grades = classRecord.grades?.[studentId] || [];
  if (!Array.isArray(classRecord.assessments) || !classRecord.assessments.length) return null;
  const parts = classRecord.assessments.map((assessment, index) => [assessmentLabel(assessment), assessment.weight, grades[index]]);
  return percentForParts(parts);
}
function gradeOfPercent(percent) {
  if (percent === null || !Number.isFinite(percent)) return null;
  const row = scale.find(entry => percent >= entry[0]);
  return { percent, roundedPercent: Math.round(percent), gradePoint: row ? row[1] : 5, description: row ? row[2] : 'Failure' };
}
function standingFor(percent) {
  if (percent === null) return 'incomplete';
  if (percent < Number(model.thresholds.failingPercent ?? 75)) return 'failed';
  const result = gradeOfPercent(percent);
  if (result.gradePoint >= Number(model.thresholds.atRiskGradePoint || 3)) return 'risk';
  return 'satisfactory';
}
function statusMeta(status) {
  return ({ satisfactory: ['Satisfactory', 'success'], passed: ['Passed', 'success'], risk: ['At risk', 'warning'], failed: ['Failing', 'error'], incomplete: ['Incomplete', 'neutral'], missing: ['Missing', 'neutral'], pending: ['Pending', 'warning'], confirmed: ['Confirmed', 'success'], declined: ['Declined', 'error'], completed: ['Completed', 'success'], cancelled: ['Cancelled', 'neutral'], 'in-progress': ['In progress', 'warning'] })[status] || [status, 'neutral'];
}
function pill(status, extraClass) {
  const [label, color] = statusMeta(status);
  return `<span class="pill ${color} ${extraClass || ''}">${esc(label)}</span>`;
}
function syncStudentRecord(classRecord, studentId) {
  const student = studentById(studentId);
  if (!student || studentId !== currentStudent().id) return;
  const currentSemester = student.semesters?.find(s => s.current) || student.semesters?.[0];
  if (!currentSemester) return;
  let subject = currentSemester.subjects.find(s => s.code === classRecord.code);
  if (!subject) {
    subject = { code: classRecord.code, title: classRecord.title, units: classRecord.units, instructor: classRecord.teacherName, abs: 0, parts: [] };
    currentSemester.subjects.push(subject);
  }
  subject.title = classRecord.title;
  subject.instructor = classRecord.teacherName;
  subject.parts = classRecord.assessments.map((assessment, index) => [assessmentLabel(assessment), Number(assessment.weight), classRecord.grades[studentId]?.[index] ?? null]);
  subject.remarks = 'Grade details are synchronized with the faculty class record.';
}
function checkGradeTransition(classRecord, studentId, oldStanding, shouldPersist = true) {
  const student = studentById(studentId);
  const percent = percentFor(classRecord, studentId);
  const nextStanding = standingFor(percent);
  const key = `${studentId}|${classRecord.code}`;
  const previous = oldStanding ?? model.gradeStates[key] ?? 'incomplete';
  model.gradeStates[key] = nextStanding;
  if (nextStanding !== previous && (nextStanding === 'risk' || nextStanding === 'failed')) {
    const label = nextStanding === 'failed' ? 'failing' : 'at-risk';
    const detail = `${student ? fullName(student) : 'A student'} has a ${percent?.toFixed(1)}% standing (${gradeOfPercent(percent)?.gradePoint.toFixed(2)}) in ${classRecord.code}. Review the assessment breakdown and consider an advising session.`;
    addNotification(studentId, `Academic ${label} alert · ${classRecord.code}`, `Your current standing is ${percent?.toFixed(1)}%. ${nextStanding === 'failed' ? 'Your grade is below the passing threshold.' : 'Your standing is at the lowest passing grade.'} You may request an advising appointment.`, 'academic', nextStanding === 'failed' ? 'error' : 'warning', classRecord.code);
    addNotification(classRecord.teacherId, `Student requires attention · ${classRecord.code}`, detail, 'academic', nextStanding === 'failed' ? 'error' : 'warning', classRecord.code);
    addActivity(`${student ? fullName(student) : 'A student'} moved to ${label} standing in ${classRecord.code}`);
  } else if ((previous === 'risk' || previous === 'failed') && nextStanding === 'satisfactory') {
    addNotification(studentId, `Academic standing updated · ${classRecord.code}`, `Your updated grade in ${classRecord.code} is ${percent?.toFixed(1)}%. Your current standing is satisfactory.`, 'academic', 'success', classRecord.code);
    addNotification(classRecord.teacherId, `Student standing improved · ${classRecord.code}`, `${student ? fullName(student) : 'A student'} now has a satisfactory standing in ${classRecord.code}.`, 'academic', 'success', classRecord.code);
    addActivity(`${student ? fullName(student) : 'A student'} returned to satisfactory standing in ${classRecord.code}`);
  }
  syncStudentRecord(classRecord, studentId);
  if (shouldPersist) persist();
}
function classRows(classRecord) {
  return model.students.filter(student => Object.prototype.hasOwnProperty.call(classRecord.grades, student.id)).map(student => {
    const percent = percentFor(classRecord, student.id);
    const grade = gradeOfPercent(percent);
    return { student, percent, grade, standing: standingFor(percent) };
  });
}
function averagePercent(rows) {
  const graded = rows.filter(row => row.percent !== null);
  return graded.length ? graded.reduce((sum, row) => sum + row.percent, 0) / graded.length : null;
}
function standingsByStudent(classRecord) {
  return Object.keys(classRecord.grades).reduce((acc, id) => { acc[id] = standingFor(percentFor(classRecord, id)); return acc; }, {});
}
function myStudentSemesters() { return currentStudent().semesters || []; }
function semesterStats(semester) {
  const rows = (semester?.subjects || []).map(subject => {
    const percent = percentForParts(subject.parts);
    return { ...subject, ...gradeOfPercent(percent) };
  });
  const completed = rows.filter(row => row.gradePoint !== undefined);
  const units = completed.reduce((sum, row) => sum + Number(row.units), 0);
  const points = completed.reduce((sum, row) => sum + Number(row.units) * Number(row.gradePoint), 0);
  return { rows, units, gpa: units ? points / units : 0, passed: completed.filter(row => row.gradePoint <= 3).length, risk: completed.filter(row => row.gradePoint >= 3).length, earned: completed.filter(row => row.gradePoint <= 3).reduce((sum, row) => sum + Number(row.units), 0) };
}
function cumulativeStats() {
  let units = 0, points = 0, earned = 0;
  myStudentSemesters().forEach(semester => { const stats = semesterStats(semester); units += stats.units; points += stats.gpa * stats.units; earned += stats.earned; });
  return { units, earned, gpa: units ? points / units : 0 };
}
function currentSemester() { return myStudentSemesters().find(s => s.current) || myStudentSemesters()[0]; }
function subjectStatus(row) {
  if (row.gradePoint === undefined) return 'incomplete';
  if (row.gradePoint > 3) return 'failed';
  if (row.gradePoint === 3) return 'risk';
  return 'passed';
}
function upcomingAppointments() {
  return myAppointments().filter(a => ['pending', 'confirmed'].includes(a.status) && isFutureDateTime(a.date, a.time)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}
function availabilityText() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hours = model.availability || { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' };
  return `${hours.days.map(day => days[day]).join(', ')} · ${hours.start}–${hours.end}`;
}
function checkSlot(date, time, teacherId, excludeId) {
  const availability = model.availability || { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', slotMinutes: 30 };
  const dateValue = new Date(`${date}T00:00:00`);
  if (!date || Number.isNaN(dateValue.getTime())) throw new Error('Choose a valid appointment date.');
  const day = dateValue.getDay();
  if (!availability.days.includes(day)) throw new Error(`The instructor is not available on ${dateValue.toLocaleDateString('en-PH', { weekday: 'long' })}. Available hours: ${availabilityText()}.`);
  if (!TIME_PATTERN.test(time)) throw new Error('Choose a valid appointment time.');
  const slot = Math.max(1, Number(availability.slotMinutes) || 30);
  const proposed = toMinutes(time);
  const start = toMinutes(availability.start), end = toMinutes(availability.end);
  if (proposed < start || proposed + slot > end) throw new Error(`Choose a ${slot}-minute slot within the instructor's available hours: ${availability.start}–${availability.end}.`);
  if (proposed % slot !== start % slot) throw new Error(`Consultations begin in ${slot}-minute increments, starting at ${availability.start}.`);
  const overlaps = model.appointments.some(a => {
    if (a.id === excludeId || a.teacherId !== teacherId || a.date !== date || !['pending', 'confirmed'].includes(a.status)) return false;
    const existing = toMinutes(a.time);
    return proposed < existing + slot && existing < proposed + slot;
  });
  if (overlaps) throw new Error('That time overlaps another appointment or pending request. Choose another available slot.');
}
function appointmentStatusActions(appointment) {
  const proposal = appointment.proposedSchedule;
  if (appointment.status === 'confirmed' && proposal?.status === 'pending') {
    if (proposal.initiatedBy === role) return `<button class="btn btn-small btn-quiet" data-action="reschedule-response" data-id="${appointment.id}" data-response="withdraw">Withdraw proposal</button>`;
    return `<button class="btn btn-small" data-action="reschedule-response" data-id="${appointment.id}" data-response="accept">Accept proposed time</button><button class="btn btn-small btn-quiet" data-action="reschedule-response" data-id="${appointment.id}" data-response="decline">Decline proposal</button>`;
  }
  if (appointment.status === 'pending') {
    if (isTeacher() && appointment.initiatedBy === 'student') return `<button class="btn btn-small" data-action="appointment-status" data-id="${appointment.id}" data-status="confirmed">Confirm</button><button class="btn btn-small btn-quiet" data-action="appointment-status" data-id="${appointment.id}" data-status="declined">Decline</button>`;
    if (isStudent() && appointment.initiatedBy === 'teacher') return `<button class="btn btn-small" data-action="appointment-status" data-id="${appointment.id}" data-status="confirmed">Accept</button><button class="btn btn-small btn-quiet" data-action="appointment-status" data-id="${appointment.id}" data-status="declined">Decline</button>`;
    return `<button class="btn btn-small btn-quiet" data-action="appointment-status" data-id="${appointment.id}" data-status="cancelled">Cancel request</button>`;
  }
  if (appointment.status === 'confirmed') {
    if (isTeacher()) return `<button class="btn btn-small" data-action="appointment-status" data-id="${appointment.id}" data-status="completed">Complete</button><button class="btn btn-small btn-quiet" data-action="appointment-status" data-id="${appointment.id}" data-status="cancelled">Cancel</button>`;
    return `<button class="btn btn-small btn-quiet" data-action="appointment-status" data-id="${appointment.id}" data-status="cancelled">Cancel</button>`;
  }
  return '';
}
function appointmentCard(appointment) {
  const other = isStudent() ? appointment.teacherId : appointment.studentId;
  const otherName = isStudent() ? 'Prof. Maria Reyes' : studentName(other);
  const status = pill(appointment.status);
  const teacherNotes = isTeacher() && appointment.status === 'confirmed' ? `<form class="consultation-form" data-form="consultation" data-id="${appointment.id}"><label>Consultation notes<textarea name="notes" rows="2" placeholder="Record key discussion points"></textarea></label><label>Recommended follow-up<textarea name="recommendation" rows="2" placeholder="Suggested academic support or next steps"></textarea></label><button class="btn btn-small" type="submit">Save notes & complete session</button></form>` : '';
  const savedNotes = appointment.status === 'completed' && (appointment.notes || appointment.recommendation) ? `<div class="consultation-summary"><b>Consultation record</b><p>${esc(appointment.notes || 'No notes recorded.')}</p>${appointment.recommendation ? `<small>Follow-up: ${esc(appointment.recommendation)}</small>` : ''}</div>` : '';
  const proposal = appointment.proposedSchedule?.status === 'pending' ? `<div class="reschedule-proposal"><b>Proposed schedule change</b><p>${fmtDate(appointment.proposedSchedule.date)} · ${esc(appointment.proposedSchedule.time)}</p><small>The original confirmed appointment remains ${fmtDate(appointment.date)} at ${esc(appointment.time)} until this proposal is accepted.</small></div>` : '';
  const canPropose = appointment.status === 'confirmed' && !appointment.proposedSchedule;
  const dateValue = new Date(`${appointment.date}T00:00:00`);
  return `<article class="appointment-row"><div class="date-block"><strong>${dateValue.getDate()}</strong><span>${dateValue.toLocaleDateString('en-PH', { month: 'short' })}</span></div><div class="appointment-main"><div class="row-between"><div><strong>Consultation with ${esc(otherName)}</strong><span class="table-sub">${esc(appointment.course)} · ${appointment.mode === 'Online' ? 'Online' : esc(appointment.location || 'On campus')}</span></div>${status}</div><p>${fmtDate(appointment.date)} · ${esc(appointment.time)} · ${esc(appointment.mode)}</p><p class="appointment-reason">${esc(appointment.reason)}</p>${proposal}${savedNotes}${teacherNotes}${canPropose ? `<details class="reschedule-box"><summary>Propose a new schedule</summary><form class="reschedule-form" data-form="reschedule" data-id="${appointment.id}"><div class="form-grid"><label>New date<input type="date" name="date" min="${localDateString()}" value="${appointment.date}" required></label><label>New time<input type="time" name="time" min="${model.availability.start}" step="1800" value="${appointment.time}" required></label></div><button class="btn btn-small btn-quiet" type="submit">Send schedule change request</button></form></details>` : ''}<div class="row-actions">${appointmentStatusActions(appointment)}</div></div></article>`;
}
function sectionHead(title, subtitle, actions) {
  return `<div class="section-heading"><div><span class="eyebrow">${isStudent() ? 'STUDENT WORKSPACE' : 'FACULTY WORKSPACE'}</span><h1 id="pageHeading">${title}</h1><p>${subtitle}</p></div>${actions || ''}</div>`;
}
function statBlock(label, value, note, icon, color) {
  return `<article class="stat-block ${color || ''}"><div class="stat-top"><span>${label}</span></div><strong>${value}</strong><small>${note || ''}</small></article>`;
}
function emptyState(title, body, action) {
  return `<div class="empty-state"><strong>${title}</strong><p>${body}</p>${action || ''}</div>`;
}
function pageNav() {
  const pages = isStudent() ? studentPages : teacherPages;
  let lastGroup = '';
  const markup = pages.map(([key, label, group]) => {
    const heading = group && group !== lastGroup ? `<div class="nav-group-label">${group}</div>` : '';
    if (group) lastGroup = group;
    return `${heading}<button type="button" class="nav-item ${params.page === key ? 'active' : ''}" data-action="navigate" data-page="${key}" aria-label="${esc(label)}" title="${esc(label)}" ${params.page === key ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${ic(icons[key])}</span><span>${label}</span>${key === 'Alerts' && unreadCount() ? `<em>${unreadCount()}</em>` : ''}</button>`;
  }).join('');
  document.getElementById('nav').innerHTML = markup;
  document.getElementById('sideRole').textContent = isStudent() ? 'Student workspace' : 'Faculty workspace';
  const person = currentUser();
  const name = isStudent() ? fullName(person) : `${person.first} ${person.last}`;
  document.getElementById('whoName').textContent = name;
  document.getElementById('whoRole').textContent = isStudent() ? 'Student' : 'Teacher / Faculty';
  document.getElementById('avatar').textContent = initials(name);
  const unread = document.getElementById('bellCount');
  unread.textContent = unreadCount();
  unread.hidden = unreadCount() === 0;
}
function setPage(page) {
  const allowed = isStudent() ? studentPages.map(p => p[0]) : teacherPages.map(p => p[0]);
  params.page = allowed.includes(page) ? page : 'Dashboard';
  if (params.page !== 'Gradebook') pendingImport = null;
  params.search = '';
  const search = document.getElementById('globalSearch');
  if (search) search.value = '';
  params.selectedStudentId = null;
  render();
  app.scrollTop = 0;
  const heading = app.querySelector('h1');
  if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
}
function studentDashboard() {
  const student = currentStudent();
  const stats = cumulativeStats();
  const semester = currentSemester();
  const currentStats = semesterStats(semester);
  const atRisk = currentStats.rows.filter(row => row.gradePoint >= 3);
  const appointments = upcomingAppointments().slice(0, 2);
  const unread = unreadCount();
  const nextStep = atRisk.length ? `Your ${atRisk.length} subject${atRisk.length > 1 ? 's need' : ' needs'} attention. Review the details and connect with your adviser.` : 'Your current subjects are in good standing. Keep reviewing your progress throughout the semester.';
  const records = currentStats.rows.map(row => `<tr><td><button class="table-link" data-action="open-evaluation" data-code="${esc(row.code)}">${esc(row.code)}</button><span class="table-sub">${esc(row.title)}</span></td><td>${row.gradePoint === undefined ? '—' : row.gradePoint.toFixed(2)}</td><td>${row.roundedPercent ?? '—'}%</td><td>${pill(subjectStatus(row))}</td></tr>`).join('');
  const notification = myNotifications().slice(0, 2).map(n => `<div class="activity-line"><span class="activity-dot ${n.level}"></span><div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p><small>${fmtDateTime(n.createdAt)}</small></div></div>`).join('') || emptyState('You are all caught up', 'New academic and appointment updates will appear here.');
  const appointmentContent = appointments.map(appointment => appointmentCard(appointment)).join('') || emptyState('No upcoming consultations', 'Request a consultation when you need academic guidance.', `<button class="btn btn-small" data-action="navigate" data-page="Appointments">Request an appointment</button>`);
  return `${sectionHead('Your academic journey', 'A connected view of your performance, curriculum, and academic support.')}<section class="welcome-band"><div><span class="overline">GOOD DAY, ISKOLAR</span><h2>${esc(student.first)} ${esc(student.last)}</h2><p>${nextStep}</p><div class="welcome-meta"><span>${esc(student.studentNo)}</span><span>${esc(student.course)}</span><span>${esc(student.section)}</span></div></div><div class="welcome-grade"><small>Cumulative GPA</small><strong>${stats.gpa.toFixed(2)}</strong><span>Lower is better · 1.00 highest</span></div><div class="welcome-orbit" aria-hidden="true"></div></section>
      <div class="stats-grid">${statBlock('Current subjects', currentStats.rows.length, semester?.label || 'No active semester', '')}${statBlock('Units earned', `${stats.earned} / ${PROGRAM_UNITS}`, `${Math.round(stats.earned / PROGRAM_UNITS * 100)}% of program units`, '')}${statBlock('Subjects to review', atRisk.length, atRisk.length ? 'Advising may help' : 'No flagged subjects', '', atRisk.length ? 'warning' : '')}${statBlock('Unread updates', unread, 'Academic & appointment notices', '')}</div>
      <div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC OVERVIEW</span><h3>Current semester</h3></div><button class="text-button" data-action="navigate" data-page="Evaluation">Full evaluation ${ic('arrow-right')}</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Grade</th><th>Current %</th><th>Standing</th></tr></thead><tbody>${records}</tbody></table></div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">STAY CONNECTED</span><h3>Recent updates</h3></div><button class="text-button" data-action="navigate" data-page="Alerts">View all ${ic('arrow-right')}</button></div><div class="activity-list">${notification}</div></section></div>
      <div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC SUPPORT</span><h3>Upcoming consultations</h3></div><button class="text-button" data-action="navigate" data-page="Appointments">Appointments ${ic('arrow-right')}</button></div><div class="appointment-list compact">${appointmentContent}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">NEXT STEPS</span><h3>Stay on track</h3></div></div><div class="quick-links"><button data-action="navigate" data-page="Curriculum"><span>${ic('curriculum')}</span><b>Review curriculum progress</b><small>See completed and remaining subjects</small><i aria-hidden="true">${ic('chevron-right')}</i></button><button data-action="navigate" data-page="Appointments"><span>${ic('appointments')}</span><b>Request academic advising</b><small>Discuss concerns with your instructor</small><i aria-hidden="true">${ic('chevron-right')}</i></button><button data-action="download-record"><span>${ic('download')}</span><b>Download academic record</b><small>Export your current academic history</small></button></div></section></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC SUPPORT</span><h3>Your support plans</h3></div><span class="fine-print">${model.interventions.filter(i => i.studentId === student.id).length} plan(s)</span></div><div class="intervention-list">${model.interventions.filter(i => i.studentId === student.id).map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Latest update: ${esc(i.outcome)}</small>` : ''}</div>${pill(i.status)}</div>`).join('') || emptyState('No support plans assigned', 'When an academic intervention is recommended, its progress will appear here.')}</div></section>`;
}
function teacherDashboard() {
  const classes = model.classes.filter(c => c.teacherId === userId);
  const allRows = classes.flatMap(c => classRows(c).map(row => ({ ...row, course: c.code, classId: c.id })));
  const concerns = allRows.filter(row => ['risk', 'failed'].includes(row.standing));
  const appointments = upcomingAppointments().slice(0, 3);
  const pending = myAppointments().filter(a => a.status === 'pending').length;
  const avg = averagePercent(allRows) ?? 0;
  const classItems = classes.map(c => {
    const summary = classRows(c);
    const classAverage = averagePercent(summary);
    return `<button class="class-row" data-action="open-class" data-id="${c.id}"><span class="class-code">${esc(c.code)}</span><span class="class-info"><b>${esc(c.title)}</b><small>${esc(c.section)} · ${summary.length} students</small></span><span class="class-average">${classAverage === null ? '—' : classAverage.toFixed(1) + '%'}<small>class avg.</small></span><i aria-hidden="true">${ic('chevron-right')}</i></button>`;
  }).join('');
  const latest = model.activity.slice(0, 4).map(item => `<div class="activity-line"><span class="activity-dot"></span><div><strong>${esc(item.text)}</strong><small>${fmtDateTime(item.createdAt)}</small></div></div>`).join('');
  return `${sectionHead('Faculty overview', 'Your classes, student progress, and advising priorities in one workspace.')}<section class="welcome-band teacher-band"><div><span class="overline">FACULTY WORKSPACE</span><h2>Good day, Prof. ${esc(currentUser().last)}.</h2><p>Monitor class performance, keep records current, and connect students with timely academic support.</p><div class="welcome-meta"><span>${esc(currentUser().department)}</span><span>${classes.length} assigned class${classes.length === 1 ? '' : 'es'}</span></div></div><div class="welcome-grade"><small>Class average</small><strong>${avg.toFixed(1)}%</strong><span>Across assigned classes</span></div><div class="welcome-orbit" aria-hidden="true"></div></section>
      <div class="stats-grid">${statBlock('Assigned classes', classes.length, 'Current teaching assignments', '')}${statBlock('Students monitored', allRows.length, 'Across your class roster', '')}${statBlock('Need attention', concerns.length, 'Failing or at-risk standing', '', concerns.length ? 'warning' : '')}${statBlock('Pending requests', pending, 'Appointments awaiting a response', '')}</div>
      <div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CLASS MANAGEMENT</span><h3>Your assigned classes</h3></div><button class="text-button" data-action="navigate" data-page="Classes">View classes ${ic('arrow-right')}</button></div><div class="class-list">${classItems || emptyState('No classes assigned', 'Assigned classes will appear here.')}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ADVISORY PRIORITIES</span><h3>Students to review</h3></div><button class="text-button" data-action="navigate" data-page="Students">All students ${ic('arrow-right')}</button></div><div class="attention-list">${concerns.slice(0, 4).map(r => `<div class="attention-row"><span class="avatar small-avatar">${initials(fullName(r.student))}</span><div><button class="table-link" data-action="student-detail" data-id="${r.student.id}">${esc(fullName(r.student))}</button><small>${esc(r.course)} · ${r.percent?.toFixed(1) ?? '—'}%</small></div>${pill(r.standing)}</div>`).join('') || emptyState('No flagged students', 'No students currently meet the configured attention threshold.')}</div></section></div>
      <div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CONSULTATIONS</span><h3>Upcoming appointments</h3></div><button class="text-button" data-action="navigate" data-page="Appointments">View schedule ${ic('arrow-right')}</button></div><div class="appointment-list compact">${appointments.map(appointmentCard).join('') || emptyState('No upcoming appointments', 'New student requests will appear here.')}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">RECENT ACTIVITY</span><h3>Workspace activity</h3></div></div><div class="activity-list">${latest || emptyState('No recent activity', 'Grade changes and advising actions will appear here.')}</div></section></div>`;
}
function renderEvaluation() {
  const semesters = myStudentSemesters();
  if (!semesters.length) return emptyState('Academic records not available', 'Your academic history has not been loaded into this local demonstration.');
  if (!params.semesterId) params.semesterId = (currentSemester() || semesters[0]).id;
  const selected = semesters.find(s => s.id === params.semesterId) || semesters[0];
  const currentStats = semesterStats(selected);
  const cumulative = cumulativeStats();
  const progress = Math.min(100, Math.round(cumulative.earned / PROGRAM_UNITS * 100));
  const tabs = semesters.map(s => `<button class="tab ${s.id === selected.id ? 'active' : ''}" data-action="semester" data-id="${s.id}" aria-pressed="${s.id === selected.id}">${esc(s.short)}${s.current ? ' · Current' : ''}</button>`).join('');
  const subjects = currentStats.rows.map(row => {
    const status = subjectStatus(row);
    const parts = row.parts.map(part => `<tr><td>${esc(part[0])}</td><td>${part[1]}%</td><td>${part[2] === null ? '—' : `${Number(part[2]).toFixed(1)}%`}</td><td>${part[2] === null ? '—' : `${(Number(part[1]) * Number(part[2]) / 100).toFixed(2)}%`}</td></tr>`).join('');
    const consultationAction = ['risk', 'failed'].includes(status) ? `<div class="inline-advice"><span>${status === 'failed' ? 'This subject is below the passing threshold.' : 'This subject is at the lowest passing grade.'} A consultation can help you plan next steps.</span><button class="btn btn-small" data-action="navigate" data-page="Appointments">Request advising</button></div>` : '';
    return `<details class="subject-card" ${row.gradePoint >= 3 ? 'open' : ''}><summary><div class="subject-name"><b>${esc(row.code)}</b><span>${esc(row.title)}</span></div><div class="subject-result"><span><small>Units</small>${row.units}</span><span><small>Grade point</small>${row.gradePoint === undefined ? '—' : row.gradePoint.toFixed(2)}</span><span><small>Percentage</small>${row.roundedPercent ?? '—'}%</span></div>${pill(status)}<i class="disclosure" aria-hidden="true">${ic('chevron-down')}</i></summary><div class="subject-detail"><div><h4>Assessment breakdown</h4><div class="table-wrap"><table class="data-table compact-table"><thead><tr><th>Component</th><th>Weight</th><th>Score</th><th>Weighted</th></tr></thead><tbody>${parts}</tbody></table></div><p class="fine-print">Weighted scores are calculated from the assessment weights shown above.</p></div><div><h4>Subject information</h4><dl class="detail-list"><div><dt>Instructor</dt><dd>${esc(row.instructor || 'Not recorded')}</dd></div><div><dt>Schedule</dt><dd>${esc(row.sched || 'Not recorded')}</dd></div><div><dt>Attendance</dt><dd>${row.abs ?? '—'} absence${row.abs === 1 ? '' : 's'} recorded</dd></div><div><dt>Remarks</dt><dd>${esc(row.remarks || 'No additional remarks.')}</dd></div></dl>${consultationAction}</div></div></details>`;
  }).join('');
  const history = semesters.slice().reverse().map(s => {
    const st = semesterStats(s);
    return `<tr><td><b>${esc(s.label)}</b>${s.current ? '<span class="subtle-label">Current</span>' : ''}</td><td>${st.units}</td><td>${st.gpa.toFixed(2)}</td><td>${st.passed} / ${st.rows.length}</td></tr>`;
  }).join('');
  const scaleRows = scale.map(row => `<tr><td><b>${row[1].toFixed(2)}</b></td><td>${esc(row[3])}</td><td>${esc(row[2])}</td></tr>`).join('');
  return `${sectionHead('Academic evaluation', 'Review subject grades, assessment details, and semester performance.')}<div class="tabs" aria-label="Select academic semester">${tabs}</div><div class="stats-grid">${statBlock('Semester GPA', currentStats.gpa.toFixed(2), selected.label, '')}${statBlock('Cumulative GPA', cumulative.gpa.toFixed(2), '1.00 is highest · lower is better', '')}${statBlock('Units earned', cumulative.earned, `of ${PROGRAM_UNITS} program units`, '')}${statBlock('Subjects at risk', currentStats.risk, 'In selected semester', '', currentStats.risk ? 'warning' : '')}</div><section class="panel progress-panel"><div class="panel-heading"><div><span class="eyebrow">CURRICULUM COMPLETION</span><h3>Program progress</h3></div><strong class="progress-value">${progress}%</strong></div><div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="Program units earned"><span style="width:${progress}%"></span></div><p>${cumulative.earned} of ${PROGRAM_UNITS} units earned toward ${esc(currentStudent().course)}.</p></section><section><div class="section-subhead"><div><span class="eyebrow">SUBJECT DETAILS</span><h3>${esc(selected.label)}</h3></div><small>${currentStats.rows.length} subjects recorded</small></div><div class="subject-list">${subjects}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC HISTORY</span><h3>Semester summary</h3></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Semester</th><th>Units</th><th>Semester GPA</th><th>Passed subjects</th></tr></thead><tbody>${history}</tbody></table></div></section><details class="panel reference-panel"><summary>View grading scale and academic marks <i class="disclosure" aria-hidden="true">${ic('chevron-down')}</i></summary><div class="table-wrap"><table class="data-table"><thead><tr><th>Grade point</th><th>Percentage</th><th>Description</th></tr></thead><tbody>${scaleRows}<tr><td><b>INC</b></td><td>—</td><td>Incomplete</td></tr><tr><td><b>W</b></td><td>—</td><td>Withdrawn</td></tr></tbody></table></div><p class="fine-print">This demonstration uses the grading scale represented in the supplied project. Confirm current institutional grading policies with the appropriate PUP office before official use.</p></details>`;
}
function curriculumRows() {
  const student = currentStudent();
  const entries = [];
  student.semesters.forEach(semester => semester.subjects.forEach(subject => {
    const result = gradeOfPercent(percentForParts(subject.parts));
    const status = !result ? 'incomplete' : result.gradePoint > 3 ? 'failed' : result.gradePoint === 3 ? 'risk' : semester.current ? 'in-progress' : 'passed';
    entries.push({ ...subject, semester: semester.label, year: semester.id.startsWith('2025') ? '3rd Year' : '2nd Year', status });
  }));
  entries.push({ code: 'MATH 201', title: 'Differential Equations', units: 3, semester: 'Planned · 2nd Semester, AY 2025-2026', year: '3rd Year', prerequisite: 'MATH 101', status: 'remaining' });
  entries.push({ code: 'CS 201', title: 'Data Structures and Algorithms', units: 3, semester: 'Planned · 2nd Semester, AY 2025-2026', year: '3rd Year', prerequisite: 'CS 101', status: 'remaining' });
  entries.push({ code: 'ENG 201', title: 'Technical Communication', units: 3, semester: 'Planned · 2nd Semester, AY 2025-2026', year: '3rd Year', prerequisite: 'ENG 102', status: 'remaining' });
  return entries;
}
function renderCurriculum() {
  const entries = curriculumRows();
  const counts = { passed: entries.filter(e => e.status === 'passed').length, ongoing: entries.filter(e => e.status === 'in-progress').length, incomplete: entries.filter(e => e.status === 'incomplete').length, failed: entries.filter(e => e.status === 'failed').length, remaining: entries.filter(e => e.status === 'remaining').length };
  const rows = entries.map(e => `<tr><td><b>${esc(e.code)}</b><span class="table-sub">${esc(e.title)}</span></td><td>${esc(e.year)}</td><td>${esc(e.semester)}</td><td>${e.units}</td><td>${e.prerequisite ? `<span class="table-sub">${esc(e.prerequisite)}</span>` : '—'}</td><td>${pill(e.status)}</td></tr>`).join('');
  return `${sectionHead('Curriculum progress', 'Track completed, ongoing, failed, and upcoming subjects in your program.')}<div class="stats-grid">${statBlock('Completed', counts.passed, 'Subjects passed', '')}${statBlock('Ongoing', counts.ongoing, 'Current semester', '')}${statBlock('Incomplete', counts.incomplete, 'Grade data not complete', '', counts.incomplete ? 'warning' : '')}${statBlock('Failed', counts.failed, 'Requires academic planning', '', counts.failed ? 'warning' : '')}${statBlock('Remaining', counts.remaining, 'Planned subjects shown in demo', '')}</div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">PROGRAM CHECKLIST</span><h3>${esc(currentStudent().course)}</h3></div><span class="fine-print">Illustrative curriculum mapping</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Year</th><th>Semester</th><th>Units</th><th>Prerequisite</th><th>Progress</th></tr></thead><tbody>${rows}</tbody></table></div><p class="fine-print">Only subjects present in the supplied academic sample and a small set of illustrative upcoming subjects are shown. The planned subjects and prerequisites must be checked against the student's official curriculum.</p></section>`;
}
function renderRecords() {
  const student = currentStudent();
  const stats = cumulativeStats();
  const all = student.semesters.flatMap(s => s.subjects.map(subject => ({ ...subject, semester: s.label })));
  const rows = all.map(row => {
    const result = gradeOfPercent(percentForParts(row.parts));
    const s = !result ? 'incomplete' : result.gradePoint > 3 ? 'failed' : result.gradePoint === 3 ? 'risk' : 'passed';
    return `<tr><td><b>${esc(row.code)}</b><span class="table-sub">${esc(row.title)}</span></td><td>${esc(row.semester)}</td><td>${row.units}</td><td>${result ? result.gradePoint.toFixed(2) : '—'}</td><td>${result ? `${result.roundedPercent}%` : '—'}</td><td>${pill(s)}</td></tr>`;
  }).join('');
  return `${sectionHead('Academic records', 'A consolidated history of your recorded subjects, grades, and academic standing.', `<button class="btn btn-primary" data-action="download-record">${ic('download')} Export record</button>`)}<div class="stats-grid">${statBlock('Recorded subjects', all.length, 'Across available semesters', '')}${statBlock('Cumulative GPA', stats.gpa.toFixed(2), 'Based on recorded grades', '')}${statBlock('Units earned', stats.earned, `of ${PROGRAM_UNITS} program units`, '')}${statBlock('School record', 'Demo', 'Not an official transcript', '')}</div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC HISTORY</span><h3>Subject records</h3></div><span class="fine-print">Local demo data</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Semester</th><th>Units</th><th>Grade</th><th>Percentage</th><th>Standing</th></tr></thead><tbody>${rows}</tbody></table></div><div class="notice-box"><b>Record status</b><p>This is a locally stored demonstration record, not an official PUP transcript or certified academic document.</p></div></section>`;
}
function renderClasses() {
  const classes = model.classes.filter(c => c.teacherId === userId);
  const cards = classes.map(c => {
    const rows = classRows(c);
    const average = averagePercent(rows) ?? 0;
    const concerns = rows.filter(r => ['risk', 'failed'].includes(r.standing)).length;
    return `<article class="class-card"><div class="class-card-top"><span class="class-code">${esc(c.code)}</span><span class="term-label">${esc(c.semester)}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.section)} · ${esc(c.schedule || 'Schedule not set')} · ${esc(c.room || '')}</p><div class="class-metrics"><div><strong>${rows.length}</strong><small>Students</small></div><div><strong>${average.toFixed(1)}%</strong><small>Class average</small></div><div><strong>${concerns}</strong><small>Need attention</small></div></div><div class="class-card-actions"><button class="btn btn-small" data-action="open-class" data-id="${c.id}">Open gradebook</button><button class="btn btn-small btn-quiet" data-action="class-students" data-id="${c.id}">View students</button></div></article>`;
  }).join('');
  return `${sectionHead('Classes & subjects', 'Manage your teaching assignments and access the students enrolled in each class.')}<div class="section-subhead"><div><span class="eyebrow">CURRENT TEACHING LOAD</span><h3>Assigned classes</h3></div><span class="fine-print">${classes.length} class${classes.length === 1 ? '' : 'es'}</span></div><div class="class-card-grid">${cards || emptyState('No assigned classes', 'Your teaching assignments will appear here.')}</div>`;
}
function gradeCell(classRecord, studentId, assessmentIndex, score) {
  const assessment = classRecord.assessments[assessmentIndex];
  const stateClass = score === null || score === undefined || score === '' ? 'missing-cell' : Number(score) < Number(model.thresholds.failingPercent) ? 'low-cell' : '';
  return `<td class="grade-cell-wrap"><input class="grade-cell ${stateClass}" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${score ?? ''}" placeholder="—" aria-label="${esc(studentName(studentId))}, ${esc(assessmentLabel(assessment))}" data-grade-student="${studentId}" data-grade-index="${assessmentIndex}" data-class-id="${classRecord.id}" title="Enter a score from 0 to 100"></td>`;
}
function renderGradebook() {
  const classes = model.classes.filter(c => c.teacherId === userId);
  const classRecord = activeClass();
  if (!classRecord) return emptyState('No gradebook available', 'A class assignment is required to manage grades.');
  let rows = classRows(classRecord).filter(row => {
    const search = params.gradeSearch.toLowerCase();
    const matchesText = !search || `${fullName(row.student)} ${row.student.studentNo}`.toLowerCase().includes(search);
    const matchesStatus = params.gradeFilter === 'all' || (params.gradeFilter === 'attention' ? ['risk', 'failed'].includes(row.standing) : params.gradeFilter === row.standing);
    return matchesText && matchesStatus;
  });
  if (params.gradeSort === 'name') rows.sort((a, b) => fullName(a.student).localeCompare(fullName(b.student)));
  else if (params.gradeSort === 'grade') rows.sort((a, b) => (b.grade?.gradePoint ?? 99) - (a.grade?.gradePoint ?? 99));
  else if (params.gradeSort === 'percentage') rows.sort((a, b) => (a.percent ?? -1) - (b.percent ?? -1));
  const all = classRows(classRecord);
  const graded = all.filter(r => r.percent !== null);
  const average = averagePercent(all) ?? 0;
  const weights = classRecord.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  const header = classRecord.assessments.map(assessment => `<th class="assessment-head"><span>${esc(assessment.name)}</span><small>${esc(assessment.category)} · ${assessment.weight}%</small></th>`).join('');
  const body = rows.map(row => {
    const grades = classRecord.grades[row.student.id] || [];
    const cells = classRecord.assessments.map((a, index) => gradeCell(classRecord, row.student.id, index, grades[index])).join('');
    const final = row.percent === null ? '<span class="grade-incomplete">Incomplete</span>' : `<b>${row.percent.toFixed(1)}%</b>`;
    return `<tr><td class="student-sticky"><button class="student-cell-link" data-action="student-detail" data-id="${row.student.id}"><b>${esc(fullName(row.student))}</b><small>${esc(row.student.studentNo)}</small></button></td>${cells}<td class="final-cell">${final}</td><td>${row.grade ? row.grade.gradePoint.toFixed(2) : '—'}</td><td>${pill(row.standing)}</td></tr>`;
  }).join('');
  const weightWarning = weights !== 100 ? `<div class="notice-box warning-box"><b>Assessment weights total ${weights}%</b><p>Weighted final grades are disabled until the assessment weights add up to exactly 100%.</p></div>` : '';
  const assessmentRows = classRecord.assessments.map((a, index) => `<div class="assessment-edit-row"><div><b>${esc(a.name)}</b><small>${esc(a.category)}</small></div><label>${esc(a.weight)}%<input name="weight-${index}" type="number" min="0" max="100" step="0.1" value="${a.weight}" required></label><button class="icon-button danger-text" type="button" data-action="remove-assessment" data-id="${a.id}" aria-label="Remove ${esc(a.name)}">${ic('trash')}</button></div>`).join('');
  const importPreview = pendingImport ? renderImportPreview() : '';
  return `${sectionHead('Gradebook & class record', 'Encode grades for the whole class in one spreadsheet-style view. Scores are saved locally as you edit.')}<div class="gradebook-toolbar"><div><label class="select-label">Class<select id="gradeClassSelect">${classes.map(c => `<option value="${c.id}" ${c.id === classRecord.id ? 'selected' : ''}>${esc(c.code)} · ${esc(c.section)}</option>`).join('')}</select></label></div><div class="toolbar-actions"><button class="btn btn-small btn-quiet" data-action="download-template">${ic('download')} CSV template</button><button class="btn btn-small btn-quiet" data-action="export-gradebook">${ic('download')} Export CSV</button><button class="btn btn-small btn-primary" data-action="choose-import">${ic('upload')} Import file</button><input id="gradeImportFile" type="file" accept=".csv,.tsv,.xls,.xlsx,.pdf" hidden></div></div>${weightWarning}${importPreview}<div class="stats-grid compact-stats">${statBlock('Enrolled', all.length, `${classRecord.code} · ${classRecord.section}`, '')}${statBlock('Class average', `${average.toFixed(1)}%`, `${graded.length} complete records`, '')}${statBlock('At risk / failing', all.filter(r => ['risk', 'failed'].includes(r.standing)).length, 'Students for follow-up', '!', all.some(r => ['risk', 'failed'].includes(r.standing)) ? 'warning' : '')}${statBlock('Assessment weight', `${weights}%`, weights === 100 ? 'Balanced' : 'Requires adjustment', '', weights === 100 ? '' : 'warning')}</div><section class="panel gradebook-panel"><div class="panel-heading"><div><span class="eyebrow">CLASS RECORD</span><h3>${esc(classRecord.code)} · ${esc(classRecord.title)}</h3><small>${esc(classRecord.semester)} · ${esc(classRecord.teacherName)}</small></div><span class="save-state"><i></i> Saved to this browser</span></div><div class="gradebook-controls"><input id="gradeSearch" type="search" value="${esc(params.gradeSearch)}" placeholder="Search student name or ID" aria-label="Search class roster"><select id="gradeFilter" aria-label="Filter students"><option value="all" ${params.gradeFilter === 'all' ? 'selected' : ''}>All students</option><option value="attention" ${params.gradeFilter === 'attention' ? 'selected' : ''}>At risk or failing</option><option value="satisfactory" ${params.gradeFilter === 'satisfactory' ? 'selected' : ''}>Satisfactory</option><option value="incomplete" ${params.gradeFilter === 'incomplete' ? 'selected' : ''}>Incomplete</option></select><select id="gradeSort" aria-label="Sort students"><option value="name" ${params.gradeSort === 'name' ? 'selected' : ''}>Sort: Name</option><option value="grade" ${params.gradeSort === 'grade' ? 'selected' : ''}>Sort: Grade point</option><option value="percentage" ${params.gradeSort === 'percentage' ? 'selected' : ''}>Sort: Percentage</option></select><button class="text-button" data-action="toggle-assessments">Manage assessments</button></div><div class="spreadsheet-wrap"><table class="gradebook-table"><thead><tr><th class="student-sticky">Student / ID</th>${header}<th>Final %</th><th>Grade</th><th>Standing</th></tr></thead><tbody>${body || `<tr><td colspan="${classRecord.assessments.length + 4}">${emptyState('No students match your filter', 'Try another student name or status filter.')}</td></tr>`}</tbody></table></div><div class="spreadsheet-foot"><span>Enter a score from 0–100. Use Tab / arrow keys to move between cells; paste tab-separated cells from a spreadsheet.</span><span>${rows.length} of ${all.length} students shown</span></div></section><section class="panel assessment-manager" id="assessmentManager" hidden><div class="panel-heading"><div><span class="eyebrow">GRADE COMPUTATION</span><h3>Assessment structure</h3></div><button class="text-button" data-action="toggle-assessments">Close ${ic('x')}</button></div><p class="fine-print">Assessment weights must total exactly 100%. Existing student scores remain attached to their assessment column.</p><form id="weightsForm"><div class="assessment-edit-list">${assessmentRows}</div><div class="row-end"><span id="weightTotal" class="weight-total">Total: ${weights}%</span><button class="btn btn-small" type="submit">Save weights</button></div></form><form id="addAssessmentForm" class="add-assessment-form"><label>Assessment name<input name="name" required maxlength="40" placeholder="e.g. Laboratory Activities"></label><label>Category<select name="category"><option>Quizzes</option><option>Activities</option><option>Projects</option><option>Examinations</option><option>Other</option></select></label><label>Weight (%)<input name="weight" type="number" min="0.1" max="100" step="0.1" value="10" required></label><button class="btn btn-small btn-quiet" type="submit">+ Add assessment</button></form></section><p class="fine-print">Local demo only: class records and imports are saved in this browser. No institutional SIS, grading server, or official grade submission is connected.</p>`;
}
function renderStudents() {
  if (params.selectedStudentId) return renderStudentDetail(params.selectedStudentId);
  const classRecord = activeClass();
  const rows = classRows(classRecord).filter(row => !params.search || `${fullName(row.student)} ${row.student.studentNo}`.toLowerCase().includes(params.search.toLowerCase()));
  const body = rows.map(row => `<tr><td><button class="table-link" data-action="student-detail" data-id="${row.student.id}">${esc(fullName(row.student))}</button><span class="table-sub">${esc(row.student.studentNo)}</span></td><td>${esc(row.student.section)}</td><td>${row.percent?.toFixed(1) ?? '—'}%</td><td>${row.grade?.gradePoint.toFixed(2) ?? '—'}</td><td>${pill(row.standing)}</td><td><button class="text-button" data-action="student-detail" data-id="${row.student.id}">View profile ${ic('arrow-right')}</button></td></tr>`).join('');
  return `${sectionHead('Student monitoring', 'Review the students in your assigned class and identify those who may need academic support.')}<div class="section-toolbar"><label class="select-label">Class<select id="studentClassSelect">${model.classes.filter(c => c.teacherId === userId).map(c => `<option value="${c.id}" ${c.id === classRecord.id ? 'selected' : ''}>${esc(c.code)} · ${esc(c.section)}</option>`).join('')}</select></label><input id="studentSearch" type="search" value="${esc(params.search)}" placeholder="Search student name or ID" aria-label="Search students"></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ENROLLMENT & PERFORMANCE</span><h3>${esc(classRecord.code)} · ${esc(classRecord.section)}</h3></div><span class="fine-print">${rows.length} students</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Section</th><th>Current %</th><th>Grade</th><th>Standing</th><th>Profile</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
}
function renderStudentDetail(id) {
  const student = studentById(id);
  const classRecord = model.classes.find(c => c.grades[id]);
  if (!student || !classRecord) return emptyState('Student record not found', 'This student is not in the selected class roster.', '<button class="btn btn-small" data-action="back-students">Back to students</button>');
  const percent = percentFor(classRecord, id);
  const grade = gradeOfPercent(percent);
  const semesters = student.semesters || [];
  const past = semesters.flatMap(s => s.subjects.map(subject => `<tr><td><b>${esc(subject.code)}</b><span class="table-sub">${esc(subject.title)}</span></td><td>${esc(s.label)}</td><td>${gradeOfPercent(subject.parts.reduce((sum, p) => sum + Number(p[1]) * Number(p[2] || 0) / 100, 0))?.gradePoint.toFixed(2) ?? '—'}</td></tr>`)).join('');
  const interventions = model.interventions.filter(i => i.studentId === id).map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Outcome: ${esc(i.outcome)}</small>` : ''}</div>${pill(i.status)}</div>`).join('') || '<p class="fine-print">No interventions have been recorded for this student.</p>';
  const academicAlerts = model.notifications.filter(n => n.recipientId === id && n.category === 'academic');
  const acknowledgement = academicAlerts.length ? academicAlerts.every(n => n.read) ? 'All academic alerts acknowledged' : `${academicAlerts.filter(n => !n.read).length} academic alert(s) not yet acknowledged` : 'No academic alerts recorded';
  const appointmentHistory = model.appointments.filter(a => a.studentId === id).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)).map(a => `<div class="intervention-row"><div><b>${esc(a.course)} consultation · ${fmtDate(a.date)}</b><small>${esc(a.time)} · ${esc(a.mode)}</small>${a.notes ? `<p>${esc(a.notes)}</p>` : ''}</div>${pill(a.status)}</div>`).join('') || '<p class="fine-print">No consultation history is available.</p>';
  const appointmentButton = `<button class="btn btn-small" data-action="new-appointment-for" data-id="${id}">Schedule consultation</button>`;
  return `${sectionHead('Student profile', 'Review academic performance, record history, and advising needs.', `<button class="btn btn-quiet" data-action="back-students">${ic('arrow-left')} Back to roster</button>`)}<section class="panel student-profile-head"><span class="large-avatar">${initials(fullName(student))}</span><div><span class="eyebrow">STUDENT RECORD</span><h2>${esc(fullName(student))}</h2><p>${esc(student.studentNo)} · ${esc(student.course)} · ${esc(student.section)}</p></div><div class="profile-actions">${appointmentButton}</div></section><div class="notice-box"><b>Alert acknowledgement</b><p>${esc(acknowledgement)}</p></div><div class="stats-grid">${statBlock('Current course', classRecord.code, classRecord.title, '')}${statBlock('Current percentage', percent === null ? '—' : `${percent.toFixed(1)}%`, 'Based on class assessments', '')}${statBlock('Grade point', grade?.gradePoint.toFixed(2) ?? '—', grade?.description || 'Incomplete', '')}${statBlock('Standing', statusMeta(standingFor(percent))[0], 'Academic monitoring', '!', ['failed', 'risk'].includes(standingFor(percent)) ? 'warning' : '')}</div><div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CURRENT ASSESSMENTS</span><h3>${esc(classRecord.code)} · ${esc(classRecord.title)}</h3></div>${pill(standingFor(percent))}</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Assessment</th><th>Weight</th><th>Score</th><th>Weighted score</th></tr></thead><tbody>${classRecord.assessments.map((a, index) => `<tr><td>${esc(a.name)}</td><td>${a.weight}%</td><td>${classRecord.grades[id]?.[index] ?? '—'}</td><td>${classRecord.grades[id]?.[index] == null ? '—' : (classRecord.grades[id][index] * a.weight / 100).toFixed(2)}</td></tr>`).join('')}</tbody></table></div><p class="fine-print">Assessment data is shared with the student's academic evaluation view.</p></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC SUPPORT</span><h3>Interventions</h3></div></div>${interventions}${appointmentButton}</section></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CONSULTATION HISTORY</span><h3>Advising sessions</h3></div></div><div class="intervention-list">${appointmentHistory}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC HISTORY</span><h3>Previously recorded subjects</h3></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Semester</th><th>Grade point</th></tr></thead><tbody>${past || '<tr><td colspan="3">No previous subject records in the demo.</td></tr>'}</tbody></table></div></section>`;
}
function renderAppointments() {
  const appointments = myAppointments().slice().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const personOptions = isStudent() ? '<option value="TCH-0001">Prof. Maria Reyes</option>' : model.students.filter(s => activeClass().grades[s.id]).map(s => `<option value="${s.id}">${esc(fullName(s))} · ${esc(s.studentNo)}</option>`).join('');
  const appointmentRows = appointments.map(appointmentCard).join('') || emptyState('No appointments yet', 'Create a request or schedule a consultation to start an advising record.');
  return `${sectionHead('Advising appointments', 'Students and faculty can initiate consultations. Requests, decisions, and meeting records are shared between both roles.')}<div class="office-hours-strip"><span class="office-hours-icon">${ic('clock')}</span><div><b>Faculty consultation hours</b><small>${esc(availabilityText())} · 30-minute consultation slots</small></div>${isTeacher() ? '<span class="fine-print">You manage these hours below.</span>' : '<span class="pill success">Available schedule</span>'}</div><div class="appointment-layout"><section class="panel appointment-create"><div class="panel-heading"><div><span class="eyebrow">NEW CONSULTATION</span><h3>${isStudent() ? 'Request an appointment' : 'Schedule with a student'}</h3></div></div><form id="appointmentForm"><label>${isStudent() ? 'Adviser' : 'Student'}<select name="otherId" required>${personOptions}</select></label><label>Subject<select name="course"><option value="ENG 102">ENG 102 · Technical Writing</option>${myStudentSemesters().flatMap(s => s.subjects).filter(s => s.code !== 'ENG 102').map(s => `<option value="${esc(s.code)}">${esc(s.code)} · ${esc(s.title)}</option>`).join('')}</select></label><div class="form-grid"><label>Date<input name="date" type="date" min="${localDateString()}" required></label><label>Time<input name="time" type="time" min="${model.availability.start}" step="1800" required></label></div><label>Consultation method<select name="mode"><option>On campus</option><option>Online</option></select></label><label>Location / meeting details<input name="location" maxlength="100" placeholder="Room number or online meeting details"></label><label>Reason for consultation<textarea name="reason" rows="3" maxlength="500" required placeholder="Briefly describe the topic you would like to discuss"></textarea></label><button class="btn btn-primary" type="submit">${isStudent() ? 'Send appointment request' : 'Send consultation request'}</button><p class="fine-print">The other participant will see the request and receive an in-app notification. This demo does not send email or SMS.</p></form></section><section class="panel appointments-panel"><div class="panel-heading"><div><span class="eyebrow">SHARED SCHEDULE</span><h3>Your appointment history</h3></div><span class="fine-print">${appointments.length} record${appointments.length === 1 ? '' : 's'}</span></div><div class="appointment-list">${appointmentRows}</div></section></div>${isTeacher() ? `<section class="panel availability-panel"><div class="panel-heading"><div><span class="eyebrow">FACULTY SCHEDULING</span><h3>Manage consultation availability</h3></div></div><form id="availabilityForm"><div class="availability-days"><span>Available days</span>${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((day, index) => `<label><input type="checkbox" name="day" value="${index}" ${model.availability.days.includes(index) ? 'checked' : ''}>${day.slice(0, 3)}</label>`).join('')}</div><div class="form-grid availability-times"><label>Start time<input type="time" name="start" value="${model.availability.start}" required></label><label>End time<input type="time" name="end" value="${model.availability.end}" required></label></div><button class="btn btn-small" type="submit">Save availability</button></form></section>` : ''}`;
}
function renderAdvising() {
  const concerns = model.classes.filter(c => c.teacherId === userId).flatMap(c => classRows(c).filter(row => ['risk', 'failed'].includes(row.standing)).map(row => ({ ...row, course: c.code })));
  const interventions = model.interventions.map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(studentName(i.studentId))} · ${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Outcome: ${esc(i.outcome)}</small>` : ''}<details class="outcome-editor"><summary>Record progress / outcome</summary><form class="outcome-form" data-form="intervention-outcome" data-id="${i.id}"><textarea name="outcome" rows="2" maxlength="500" placeholder="Record progress, result, or remaining concern">${esc(i.outcome || '')}</textarea><button class="btn btn-small btn-quiet" type="submit">Save outcome</button></form></details></div><div class="intervention-actions">${pill(i.status)}<select data-intervention-status="${i.id}" aria-label="Update intervention status"><option value="planned" ${i.status === 'planned' ? 'selected' : ''}>Planned</option><option value="in-progress" ${i.status === 'in-progress' ? 'selected' : ''}>In progress</option><option value="completed" ${i.status === 'completed' ? 'selected' : ''}>Completed</option></select></div></div>`).join('') || emptyState('No active interventions', 'Create an intervention plan for a student who needs support.');
  return `${sectionHead('Advising & interventions', 'Turn academic alerts into documented consultations, support plans, and follow-through.')}<div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC ALERTS</span><h3>Students requiring attention</h3></div><span class="fine-print">${concerns.length} flagged</span></div><div class="attention-list">${concerns.map(row => `<div class="attention-row"><span class="avatar small-avatar">${initials(fullName(row.student))}</span><div><button class="table-link" data-action="student-detail" data-id="${row.student.id}">${esc(fullName(row.student))}</button><small>${esc(row.course)} · ${row.percent?.toFixed(1) ?? '—'}%</small></div>${pill(row.standing)}<button class="text-button" data-action="new-appointment-for" data-id="${row.student.id}">Schedule ${ic('arrow-right')}</button></div>`).join('') || emptyState('No students flagged', 'Students who meet configured academic thresholds will appear here.')}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CREATE A SUPPORT PLAN</span><h3>New intervention</h3></div></div><form id="interventionForm"><label>Student<select name="studentId" required>${model.students.filter(s => activeClass().grades[s.id]).map(s => `<option value="${s.id}">${esc(fullName(s))}</option>`).join('')}</select></label><label>Subject<input name="course" value="${esc(activeClass().code)}" required></label><label>Intervention title<input name="title" maxlength="100" required placeholder="e.g. Weekly writing support"></label><label>Recommended action<textarea name="description" rows="3" required placeholder="Define a practical academic support activity"></textarea></label><label>Target date<input type="date" name="dueDate" min="${localDateString()}" required></label><button class="btn btn-primary" type="submit">Create intervention</button></form></section></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">FOLLOW THROUGH</span><h3>Intervention tracker</h3></div><span class="fine-print">${model.interventions.length} plan${model.interventions.length === 1 ? '' : 's'}</span></div><div class="intervention-list">${interventions}</div></section><section class="panel threshold-panel"><div class="panel-heading"><div><span class="eyebrow">ACADEMIC MONITORING RULES</span><h3>Alert thresholds</h3></div></div><form id="thresholdForm" class="threshold-form"><label>Minimum passing percentage<input type="number" name="failingPercent" min="50" max="90" step="0.1" value="${model.thresholds.failingPercent}" required></label><label>At-risk grade-point threshold<select name="atRiskGradePoint"><option value="2.5" ${Number(model.thresholds.atRiskGradePoint) === 2.5 ? 'selected' : ''}>2.50 and above</option><option value="2.75" ${Number(model.thresholds.atRiskGradePoint) === 2.75 ? 'selected' : ''}>2.75 and above</option><option value="3" ${Number(model.thresholds.atRiskGradePoint) === 3 ? 'selected' : ''}>3.00 and above</option></select></label><button class="btn btn-small" type="submit">Save monitoring rules</button><p class="fine-print">Changing thresholds recalculates class standing and generates in-app notifications when a student's status changes.</p></form></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CONSULTATION RECORDS</span><h3>Recent completed sessions</h3></div></div><div class="appointment-list">${myAppointments().filter(a => a.status === 'completed').map(appointmentCard).join('') || emptyState('No completed consultations yet', 'Completed appointment notes will be kept in the shared advising history.')}</div></section>`;
}
function renderAlerts() {
  const notifications = myNotifications().filter(n => params.alertFilter === 'all' || (params.alertFilter === 'unread' && !n.read) || n.category === params.alertFilter);
  const rows = notifications.map(n => `<article class="notification-row ${n.read ? 'is-read' : 'unread'}"><span class="notification-symbol ${n.level}">${ic(n.category === 'academic' ? (n.level === 'success' ? 'check-circle' : 'alert') : n.category === 'appointment' ? 'appointments' : 'info')}</span><div class="notification-copy"><div class="notification-top"><span class="eyebrow">${esc(n.category)}</span><time>${fmtDateTime(n.createdAt)}</time></div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p>${n.related ? `<small>Related record: ${esc(n.related)}</small>` : ''}</div>${n.read ? '<span class="read-label">Read</span>' : `<button class="text-button" data-action="mark-read" data-id="${n.id}">Mark read</button>`}</article>`).join('');
  return `${sectionHead('Notifications', 'Academic alerts, appointment changes, and record updates addressed to your account.', unreadCount() ? '<button class="btn btn-quiet" data-action="mark-all-read">Mark all as read</button>' : '')}<div class="filter-tabs"><button class="tab ${params.alertFilter === 'all' ? 'active' : ''}" data-action="alert-filter" data-filter="all">All</button><button class="tab ${params.alertFilter === 'unread' ? 'active' : ''}" data-action="alert-filter" data-filter="unread">Unread (${unreadCount()})</button><button class="tab ${params.alertFilter === 'academic' ? 'active' : ''}" data-action="alert-filter" data-filter="academic">Academic</button><button class="tab ${params.alertFilter === 'appointment' ? 'active' : ''}" data-action="alert-filter" data-filter="appointment">Appointments</button></div><section class="panel notification-panel">${rows || emptyState('Nothing to show', 'Notifications that match this filter will appear here.')}</section>`;
}
function renderProfile() {
  const person = currentUser();
  const fields = isStudent() ? [
    ['first', 'First name'], ['middle', 'Middle name'], ['last', 'Last name'], ['email', 'Email address'], ['mobile', 'Mobile number'], ['dob', 'Date of birth', 'date'], ['address', 'Address']
  ] : [['first', 'First name'], ['last', 'Last name'], ['email', 'Email address'], ['department', 'Department']];
  const view = params.profileEditing ? fields.map(([key, label, type]) => `<label>${label}<input name="${key}" type="${type || 'text'}" value="${esc(person[key] || '')}" ${['first', 'last', 'email'].includes(key) ? 'required' : ''}></label>`).join('') : fields.map(([key, label]) => `<div class="profile-detail"><dt>${label}</dt><dd>${esc(person[key] || '—')}</dd></div>`).join('');
  return `${sectionHead('Profile & settings', 'Manage your personal information and local demonstration account.')}<div class="profile-layout"><section class="panel"><div class="profile-identity"><span class="large-avatar">${initials(fullName(person))}</span><div><h2>${esc(fullName(person))}</h2><p>${isStudent() ? `${esc(person.studentNo)} · ${esc(person.course)}` : 'Faculty · Polytechnic University of the Philippines'}</p></div><span class="account-role">${isStudent() ? 'STUDENT' : 'FACULTY'}</span></div><div class="panel-heading"><div><span class="eyebrow">PERSONAL INFORMATION</span><h3>Account profile</h3></div><button class="btn btn-small btn-quiet" data-action="toggle-profile-edit">${params.profileEditing ? 'Cancel' : 'Edit profile'}</button></div>${params.profileEditing ? `<form id="profileForm" class="profile-form">${view}<button class="btn btn-primary" type="submit">Save profile</button></form>` : `<dl class="profile-details">${view}${isStudent() ? `<div class="profile-detail"><dt>Student number</dt><dd>${esc(person.studentNo)}</dd></div><div class="profile-detail"><dt>Program</dt><dd>${esc(person.course)}</dd></div><div class="profile-detail"><dt>Year / section</dt><dd>${esc(person.year)} · ${esc(person.section)}</dd></div><div class="profile-detail"><dt>Academic adviser</dt><dd>${esc(person.adviser)}</dd></div>` : ''}</dl>`}</section><section class="panel security-panel"><div class="panel-heading"><div><span class="eyebrow">ACCOUNT SECURITY</span><h3>Change demo password</h3></div></div><form id="passwordForm"><label>Current password<input type="password" name="oldPassword" required autocomplete="current-password"></label><label>New password<input type="password" name="newPassword" minlength="8" required autocomplete="new-password"></label><label>Confirm new password<input type="password" name="confirmPassword" minlength="8" required autocomplete="new-password"></label><p class="msg" id="passwordMessage">${esc(params.passwordMessage)}</p><button class="btn btn-primary" type="submit">Update password</button></form><div class="notice-box"><b>Demo account notice</b><p>Password changes are kept in this browser only and do not provide production authentication or account security.</p></div></section></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">DEMONSTRATION DATA</span><h3>Local workspace data</h3></div></div><p class="fine-print">SINTALA is currently running in local demonstration mode. Academic records, appointment histories, interventions, and notifications are stored in this browser using local storage.</p><div class="row-actions"><button class="btn btn-small btn-quiet" data-action="export-backup">Export workspace backup</button><button class="btn btn-small btn-quiet" data-action="choose-restore">Restore workspace backup</button><input id="backupImportFile" type="file" accept=".json,application/json" hidden><button class="btn btn-small btn-danger-quiet" data-action="reset-demo">Reset demo data</button></div><p class="fine-print">Restoring a backup replaces the current local workspace after validation. Export a fresh backup first if you may need to recover the current state.</p></section>`;
}
function render() {
  pageNav();
  document.getElementById('pageContext').textContent = params.page === 'Dashboard' ? 'Academic workspace' : params.page;
  document.title = `${params.page} | SINTALA`;
  const views = {
    Dashboard: isStudent() ? studentDashboard : teacherDashboard,
    Evaluation: renderEvaluation,
    Curriculum: renderCurriculum,
    Records: renderRecords,
    Classes: renderClasses,
    Gradebook: renderGradebook,
    Students: renderStudents,
    Advising: renderAdvising,
    Appointments: renderAppointments,
    Alerts: renderAlerts,
    Profile: renderProfile
  };
  const view = views[params.page] || views.Dashboard;
  app.innerHTML = view();
  const globalSearch = document.getElementById('globalSearch');
  if (globalSearch && globalSearch.value !== params.search) globalSearch.value = params.search;
  const manager = document.getElementById('assessmentManager');
  if (manager && params.assessmentManagerOpen) manager.hidden = false;
}
function updateGrade(classId, studentId, index, value, quiet) {
  const classRecord = classById(classId);
  if (!classRecord || !classRecord.grades[studentId]) return false;
  if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100)) { toast('Enter a valid score between 0 and 100.', 'error'); return false; }
  const oldStanding = standingFor(percentFor(classRecord, studentId));
  classRecord.grades[studentId][index] = value === '' ? null : Number(value);
  checkGradeTransition(classRecord, studentId, oldStanding, false);
  addActivity(`Grade updated for ${studentName(studentId)} in ${classRecord.code}`);
  persist(quiet ? '' : 'Grade saved · student record synchronized');
  return true;
}
function updateAppointmentStatus(id, status) {
  const appointment = model.appointments.find(a => a.id === id);
  if (!appointment || !['pending', 'confirmed'].includes(appointment.status)) return;
  if ((isStudent() && appointment.studentId !== userId) || (isTeacher() && appointment.teacherId !== userId)) return;
  if (!['confirmed', 'declined', 'cancelled', 'completed'].includes(status)) return;
  if (status === 'completed' && (!isTeacher() || appointment.status !== 'confirmed')) return;
  if (appointment.status === 'pending') {
    if (status === 'cancelled' && appointment.initiatedBy !== role) return;
    if (['confirmed', 'declined'].includes(status) && appointment.initiatedBy === role) return;
  }
  if (status !== 'confirmed') delete appointment.proposedSchedule;
  appointment.status = status;
  appointment.updatedAt = new Date().toISOString();
  const actionText = ({ confirmed: 'confirmed', declined: 'declined', cancelled: 'cancelled', completed: 'marked as completed' })[status];
  notifyAppointment(appointment, `Appointment ${actionText}`, `${isStudent() ? fullName(currentStudent()) : 'Prof. Maria Reyes'} ${actionText} the ${appointment.course} consultation scheduled for ${fmtDate(appointment.date)} at ${appointment.time}.`);
  addActivity(`Appointment ${appointment.id} ${actionText}`);
  persist(`Appointment ${actionText}`);
  render();
}
function createAppointment(form) {
  const data = new FormData(form);
  const otherId = String(data.get('otherId') || '');
  const date = String(data.get('date') || '');
  const time = String(data.get('time') || '');
  const targetStudent = isStudent() ? currentStudent() : studentById(otherId);
  const targetTeacherId = isStudent() ? 'TCH-0001' : userId;
  if (!targetStudent || !isFutureDateTime(date, time)) throw new Error('Choose a valid future date and time.');
  checkSlot(date, time, targetTeacherId);
  const appointment = {
    id: makeId('APT'), studentId: targetStudent.id, teacherId: targetTeacherId,
    course: String(data.get('course') || activeClass().code), reason: String(data.get('reason') || '').trim(), date, time,
    mode: String(data.get('mode') || 'On campus'), location: String(data.get('location') || '').trim(),
    status: 'pending', initiatedBy: role, createdAt: new Date().toISOString(), notes: '', recommendation: ''
  };
  if (appointment.reason.length < 8) throw new Error('Please provide a little more detail about the consultation reason.');
  model.appointments.push(appointment);
  notifyAppointment(appointment, 'New appointment request', `${isStudent() ? fullName(targetStudent) : 'Prof. Maria Reyes'} requested a ${appointment.course} consultation for ${fmtDate(date)} at ${time}.`);
  addActivity(`Appointment requested for ${fullName(targetStudent)} · ${appointment.course}`);
  persist('Appointment request sent');
  render();
}
function saveReschedule(form) {
  const appointment = model.appointments.find(a => a.id === form.dataset.id);
  if (!appointment || appointment.status !== 'confirmed' || appointment.proposedSchedule?.status === 'pending' || (isStudent() && appointment.studentId !== userId) || (isTeacher() && appointment.teacherId !== userId)) throw new Error('Only a confirmed appointment without another pending proposal can be rescheduled.');
  const data = new FormData(form);
  const date = String(data.get('date') || ''), time = String(data.get('time') || '');
  if (!isFutureDateTime(date, time)) throw new Error('Choose a future date and time.');
  if (date === appointment.date && time === appointment.time) throw new Error('Choose a schedule different from the currently confirmed appointment.');
  checkSlot(date, time, appointment.teacherId, appointment.id);
  appointment.proposedSchedule = { date, time, initiatedBy: role, status: 'pending', createdAt: new Date().toISOString() };
  appointment.updatedAt = new Date().toISOString();
  notifyAppointment(appointment, 'Appointment schedule change requested', `${isStudent() ? fullName(currentStudent()) : 'Prof. Maria Reyes'} proposed ${fmtDate(date)} at ${time} for the ${appointment.course} consultation. The existing confirmed schedule remains in place until the proposal is accepted.`);
  addActivity(`Appointment ${appointment.id} schedule change proposed`);
  persist('Schedule change request sent');
  render();
}
function respondToReschedule(id, response) {
  const appointment = model.appointments.find(a => a.id === id);
  const proposal = appointment?.proposedSchedule;
  if (!appointment || appointment.status !== 'confirmed' || proposal?.status !== 'pending') throw new Error('This schedule proposal is no longer available.');
  const isInitiator = proposal.initiatedBy === role;
  if (response === 'withdraw') {
    if (!isInitiator) throw new Error('Only the participant who proposed the change can withdraw it.');
  } else if (response === 'accept' || response === 'decline') {
    if (isInitiator) throw new Error('The other participant must respond to this schedule proposal.');
    if (response === 'accept') {
      if (!isFutureDateTime(proposal.date, proposal.time)) throw new Error('The proposed time has passed. Ask the other participant to submit a new proposal.');
      checkSlot(proposal.date, proposal.time, appointment.teacherId, appointment.id);
      appointment.date = proposal.date;
      appointment.time = proposal.time;
    }
  } else return;
  delete appointment.proposedSchedule;
  appointment.updatedAt = new Date().toISOString();
  const summary = response === 'accept' ? `The consultation is now confirmed for ${fmtDate(appointment.date)} at ${appointment.time}.` : response === 'decline' ? 'The schedule proposal was declined. The original confirmed appointment remains unchanged.' : 'The schedule proposal was withdrawn. The original confirmed appointment remains unchanged.';
  const label = response === 'accept' ? 'Schedule change accepted' : response === 'decline' ? 'Schedule change declined' : 'Schedule proposal withdrawn';
  notifyAppointment(appointment, label, summary);
  addActivity(`Appointment ${appointment.id}: ${label.toLowerCase()}`);
  persist(label);
  render();
}
function saveAvailability(form) {
  if (!isTeacher()) throw new Error('Only the assigned faculty member can change consultation availability.');
  const data = new FormData(form);
  const days = data.getAll('day').map(Number).filter(value => Number.isInteger(value) && value >= 0 && value <= 6);
  const start = String(data.get('start') || ''), end = String(data.get('end') || '');
  if (!days.length) throw new Error('Select at least one available day.');
  if (!start || !end || !TIME_PATTERN.test(start) || !TIME_PATTERN.test(end) || start >= end) throw new Error('Enter valid office hours with an end time later than the start time.');
  if (toMinutes(end) - toMinutes(start) < 30) throw new Error('Office hours must cover at least one 30-minute consultation slot.');
  const activeAppointments = model.appointments.filter(a => a.teacherId === userId && ['pending', 'confirmed'].includes(a.status));
  const outsideSchedule = activeAppointments.some(a => { const day = new Date(`${a.date}T00:00:00`).getDay(); return !days.includes(day) || a.time < start || a.time >= end; });
  if (outsideSchedule) throw new Error('The new office hours would exclude an existing pending or confirmed appointment. Reschedule those appointments first.');
  model.availability = { teacherId: userId, days: [...new Set(days)].sort(), start, end, slotMinutes: 30 };
  model.students.filter(s => activeClass().grades[s.id]).forEach(student => addNotification(student.id, 'Faculty consultation hours updated', `Prof. Maria Reyes is available ${availabilityText()}. You may request a consultation during these hours.`, 'appointment', 'info'));
  addActivity(`Faculty consultation hours updated: ${availabilityText()}`);
  persist('Consultation availability saved');
  render();
}
function createIntervention(form) {
  const data = new FormData(form);
  const student = studentById(String(data.get('studentId')));
  if (!student) throw new Error('Select a student in your class.');
  const item = { id: makeId('INT'), studentId: student.id, course: String(data.get('course')).trim(), title: String(data.get('title')).trim(), description: String(data.get('description')).trim(), dueDate: String(data.get('dueDate')), status: 'planned', owner: 'Prof. Maria Reyes', createdAt: new Date().toISOString(), outcome: '' };
  if (item.description.length < 10) throw new Error('Add a more specific recommended action.');
  model.interventions.unshift(item);
  addNotification(student.id, 'An academic support plan was created', `${item.title}: ${item.description}`, 'academic', 'warning', item.course);
  addActivity(`Academic intervention created for ${fullName(student)}`);
  persist('Intervention plan created');
  render();
}
function saveThresholds(form) {
  if (!isTeacher()) throw new Error('Only faculty can change academic monitoring thresholds.');
  const data = new FormData(form);
  const failingPercent = Number(data.get('failingPercent'));
  const atRiskGradePoint = Number(data.get('atRiskGradePoint'));
  if (!Number.isFinite(failingPercent) || failingPercent < 50 || failingPercent > 90) throw new Error('Minimum passing percentage must be between 50 and 90.');
  if (![2.5, 2.75, 3].includes(atRiskGradePoint)) throw new Error('Choose a supported at-risk grade-point threshold.');
  const before = {};
  model.classes.filter(c => c.teacherId === userId).forEach(c => Object.keys(c.grades).forEach(studentId => { before[`${c.id}|${studentId}`] = standingFor(percentFor(c, studentId)); }));
  model.thresholds.failingPercent = failingPercent;
  model.thresholds.atRiskGradePoint = atRiskGradePoint;
  model.classes.filter(c => c.teacherId === userId).forEach(c => Object.keys(c.grades).forEach(studentId => {
    checkGradeTransition(c, studentId, before[`${c.id}|${studentId}`], false);
  }));
  addActivity(`Academic alert thresholds updated (${failingPercent}% passing, ${atRiskGradePoint.toFixed(2)} at-risk)`);
  persist('Academic monitoring rules saved');
  render();
}
function saveConsultation(form) {
  const appointment = model.appointments.find(a => a.id === form.dataset.id);
  if (!isTeacher() || !appointment || appointment.teacherId !== userId || appointment.status !== 'confirmed') throw new Error('Only the assigned teacher can complete a confirmed consultation.');
  const data = new FormData(form);
  const notes = String(data.get('notes') || '').trim();
  const recommendation = String(data.get('recommendation') || '').trim();
  if (notes.length < 5 && recommendation.length < 5) throw new Error('Record a consultation note or follow-up recommendation before completing the session.');
  appointment.notes = notes;
  appointment.recommendation = recommendation;
  delete appointment.proposedSchedule;
  appointment.status = 'completed';
  appointment.completedAt = new Date().toISOString();
  notifyAppointment(appointment, 'Consultation record completed', `The consultation record for ${appointment.course} is now available.`, 'appointment');
  addNotification(appointment.studentId, 'Advising follow-up recorded', recommendation || notes, 'academic', 'info', appointment.course);
  addActivity(`Consultation completed for ${studentName(appointment.studentId)}`);
  persist('Consultation notes saved');
  render();
}
function addAssessment(form) {
  const data = new FormData(form);
  const classRecord = activeClass();
  const weight = Number(data.get('weight'));
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 100) throw new Error('Assessment weight must be from 0.1 to 100.');
  if (classRecord.assessments.some(a => a.name.toLowerCase() === String(data.get('name')).trim().toLowerCase())) throw new Error('An assessment with that name already exists.');
  const oldTotal = classRecord.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  if (oldTotal !== 100) throw new Error('Balance the existing assessment weights to 100% before adding another assessment.');
  const previousStandings = standingsByStudent(classRecord);
  if (!classRecord.assessments.length) throw new Error('Add an assessment only after a class assessment structure is initialized.');
  const remaining = 100 - weight;
  const previousTotal = classRecord.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  classRecord.assessments.forEach(a => { a.weight = Math.round((Number(a.weight) / previousTotal * remaining) * 10) / 10; });
  const correction = 100 - weight - classRecord.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  classRecord.assessments[classRecord.assessments.length - 1].weight = Math.round((classRecord.assessments[classRecord.assessments.length - 1].weight + correction) * 10) / 10;
  const assessment = { id: makeId('AS'), name: String(data.get('name')).trim(), category: String(data.get('category')), weight };
  classRecord.assessments.push(assessment);
  Object.keys(classRecord.grades).forEach(id => classRecord.grades[id].push(null));
  Object.keys(classRecord.grades).forEach(id => checkGradeTransition(classRecord, id, previousStandings[id], false));
  addActivity(`Assessment added to ${classRecord.code}: ${assessment.name}`);
  persist('Assessment added · weights rebalanced');
  params.assessmentManagerOpen = true;
  render();
}
function saveWeights(form) {
  const classRecord = activeClass();
  const values = classRecord.assessments.map((assessment, index) => Number(new FormData(form).get(`weight-${index}`)));
  const previousStandings = standingsByStudent(classRecord);
  if (values.some(value => !Number.isFinite(value) || value < 0 || value > 100)) throw new Error('Assessment weights must be between 0 and 100.');
  const total = values.reduce((sum, value) => sum + value, 0);
  if (Math.round(total * 10) / 10 !== 100) throw new Error(`Assessment weights must total exactly 100%. Current total: ${total}%.`);
  values.forEach((value, index) => { classRecord.assessments[index].weight = value; });
  Object.keys(classRecord.grades).forEach(studentId => {
    checkGradeTransition(classRecord, studentId, previousStandings[studentId], false);
  });
  addActivity(`Assessment weights updated for ${classRecord.code}`);
  persist('Assessment weights saved');
  params.assessmentManagerOpen = true;
  render();
}
function removeAssessment(id) {
  const c = activeClass();
  const previousStandings = standingsByStudent(c);
  if (c.assessments.length <= 2) { toast('Keep at least two assessment columns.', 'error'); return; }
  const index = c.assessments.findIndex(a => a.id === id);
  if (index < 0) return;
  const removed = c.assessments.splice(index, 1)[0];
  Object.keys(c.grades).forEach(studentId => c.grades[studentId].splice(index, 1));
  const total = c.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  if (total > 0) c.assessments.forEach(a => { a.weight = Math.round(a.weight / total * 1000) / 10; });
  const fix = 100 - c.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  c.assessments[0].weight = Math.round((c.assessments[0].weight + fix) * 10) / 10;
  Object.keys(c.grades).forEach(studentId => checkGradeTransition(c, studentId, previousStandings[studentId], false));
  addActivity(`Assessment removed from ${c.code}: ${removed.name}`);
  persist('Assessment removed and weights redistributed');
  params.assessmentManagerOpen = true;
  render();
}
function saveInterventionOutcome(form) {
  if (!isTeacher()) throw new Error('Only faculty can update intervention outcomes.');
  const item = model.interventions.find(i => i.id === form.dataset.id);
  if (!item) throw new Error('Intervention record not found.');
  const data = new FormData(form);
  const outcome = String(data.get('outcome') || '').trim();
  if (outcome.length < 5) throw new Error('Add a short progress note or outcome before saving.');
  item.outcome = outcome;
  item.updatedAt = new Date().toISOString();
  addNotification(item.studentId, 'Academic support plan updated', `${item.title}: ${outcome}`, 'academic', 'info', item.course);
  addActivity(`Intervention outcome recorded for ${studentName(item.studentId)}`);
  persist('Intervention outcome saved');
  render();
}
function updateIntervention(id, status) {
  if (!isTeacher()) return;
  const item = model.interventions.find(i => i.id === id);
  if (!item || !['planned', 'in-progress', 'completed'].includes(status)) return;
  item.status = status;
  item.updatedAt = new Date().toISOString();
  addNotification(item.studentId, 'Academic support plan updated', `${item.title} is now marked ${status.replace('-', ' ')}.`, 'academic', status === 'completed' ? 'success' : 'info', item.course);
  addActivity(`Intervention status updated: ${item.title} · ${status}`);
  persist('Intervention status updated');
  render();
}
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"') {
      if (quoted && source[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (char === ',' && !quoted) { row.push(field.trim()); field = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(field.trim());
      if (row.some(value => value !== '')) rows.push(row);
      row = []; field = '';
    } else field += char;
  }
  row.push(field.trim());
  if (row.some(value => value !== '')) rows.push(row);
  return rows;
}
function rowsToMatrix(rows) {
  if (!rows.length) throw new Error('The selected file does not contain readable rows.');
  if (rows.length > 2001) throw new Error('Imports are limited to 2,000 student rows. Split the file and import it in smaller batches.');
  const normalizeHeader = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const headers = rows[0].map(normalizeHeader);
  const classRecord = activeClass();
  const idAliases = ['studentid', 'studentno', 'studentnumber', 'id'];
  const nameAliases = ['studentname', 'name', 'student'];
  const idIndex = headers.findIndex(header => idAliases.includes(header));
  const nameIndex = headers.findIndex(header => nameAliases.includes(header));
  const assessmentIndexes = classRecord.assessments.map(a => headers.findIndex(header => header === normalizeHeader(a.name)));
  const mappedIndexes = assessmentIndexes.filter(index => index >= 0);
  if (idIndex < 0 && nameIndex < 0) throw new Error('The file needs a Student ID or Student Name column. Download the CSV template for the expected headings.');
  if (!mappedIndexes.length) throw new Error('No assessment columns matched this class. Use the exact assessment names shown in the gradebook template.');
  if (new Set(mappedIndexes).size !== mappedIndexes.length) throw new Error('Assessment headings are ambiguous. Use the exact, unique assessment names from the gradebook template.');
  return rows.slice(1).filter(row => row.some(value => String(value ?? '').trim() !== '')).map(row => {
    const rawId = idIndex >= 0 ? String(row[idIndex] || '').trim() : '';
    const rawName = nameIndex >= 0 ? String(row[nameIndex] || '').trim() : '';
    const lookupId = rawId.toLowerCase();
    const lookupName = rawName.toLowerCase();
    const student = model.students.find(person => person.studentNo.toLowerCase() === lookupId || person.id.toLowerCase() === lookupId || fullName(person).toLowerCase() === lookupName);
    const grades = assessmentIndexes.map(index => index < 0 || row[index] === '' || row[index] === undefined ? undefined : Number(String(row[index]).replace('%', '').trim()));
    return { studentId: student?.id || null, rawId, rawName, grades };
  });
}
function stageImportRows(rows, fileName) {
  const classRecord = activeClass();
  const seen = new Set();
  const staged = rows.map(row => {
    const studentId = row.studentId;
    const student = studentId ? studentById(studentId) : null;
    let issue = '';
    if (!student || !classRecord.grades[studentId]) issue = 'Student is not in this class roster';
    else if (seen.has(studentId)) issue = 'Duplicate student row';
    else seen.add(studentId);
    const grades = Array.isArray(row.grades) ? row.grades : [];
    const supplied = grades.map(value => value === undefined || value === null || value === '' ? undefined : Number(value));
    if (!issue && supplied.some(value => value !== undefined && (!Number.isFinite(value) || value < 0 || value > 100))) issue = 'One or more scores are outside 0–100';
    if (!issue && !supplied.some(value => value !== undefined)) issue = 'No score values found';
    return { studentId, studentName: student ? fullName(student) : (row.rawName || row.rawId || 'Unmatched record'), grades: supplied, issue };
  });
  const valid = staged.filter(row => !row.issue);
  const updates = valid.reduce((sum, row) => sum + row.grades.filter(value => value !== undefined).length, 0);
  if (!staged.length) throw new Error('No student rows were found in this file.');
  if (!updates) throw new Error('No valid grade values were found. Check the roster IDs, assessment headings, and score ranges.');
  pendingImport = { fileName, rows: staged, validRows: valid.length, updateCount: updates, skippedRows: staged.length - valid.length, classId: classRecord.id };
  render();
  toast(`${valid.length} row(s) ready for review. Nothing has been changed yet.`, 'success');
}
function renderImportPreview() {
  const classRecord = activeClass();
  const previewRows = pendingImport.rows.map(row => {
    const scoreSummary = row.grades.map((value, index) => value === undefined ? '' : `${esc(classRecord.assessments[index]?.name || `Assessment ${index + 1}`)}: ${esc(value)}`).filter(Boolean).join('<br>') || '—';
    return `<tr><td>${esc(row.studentName)}</td><td>${scoreSummary}</td><td>${row.issue ? '<span class="pill warning">Review</span>' : '<span class="pill success">Ready</span>'}</td><td>${esc(row.issue || 'Ready to import')}</td></tr>`;
  }).join('');
  return `<section class="panel import-preview" aria-labelledby="importPreviewTitle"><div class="panel-heading"><div><span class="eyebrow">IMPORT REVIEW</span><h3 id="importPreviewTitle">${esc(pendingImport.fileName)}</h3></div><span class="pill ${pendingImport.skippedRows ? 'warning' : 'success'}">${pendingImport.validRows} ready</span></div><p>${pendingImport.updateCount} score value(s) will be updated for ${pendingImport.validRows} student row(s). ${pendingImport.skippedRows} row(s) will be skipped. Blank cells leave existing scores unchanged. No data has changed yet.</p><div class="table-wrap"><table class="data-table import-preview-table"><thead><tr><th>Student</th><th>Scores to update</th><th>Status</th><th>Details</th></tr></thead><tbody>${previewRows}</tbody></table></div><div class="row-actions"><button class="btn btn-small btn-primary" data-action="apply-import">Apply ${pendingImport.updateCount} score updates</button><button class="btn btn-small btn-quiet" data-action="cancel-import">Cancel import</button></div></section>`;
}
function applyImportRows(rows) {
  const classRecord = activeClass();
  let updates = 0;
  rows.forEach(row => {
    const before = standingFor(percentFor(classRecord, row.studentId));
    row.grades.forEach((score, index) => {
      if (score === undefined) return;
      classRecord.grades[row.studentId][index] = score;
      updates++;
    });
    checkGradeTransition(classRecord, row.studentId, before, false);
    syncStudentRecord(classRecord, row.studentId);
  });
  addActivity(`Imported ${updates} grade value(s) into ${classRecord.code}`);
  pendingImport = null;
  persist(`${updates} grade value(s) imported`);
  render();
}
function confirmImport() {
  if (!pendingImport) return;
  if (pendingImport.classId !== activeClass()?.id) throw new Error('The selected class changed. Review the import again before applying it.');
  const validRows = pendingImport.rows.filter(row => !row.issue);
  if (!validRows.length) throw new Error('There are no valid rows to import.');
  applyImportRows(validRows);
}
async function loadScript(src, globalName) {
  if (window[globalName]) return;
  await new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-library="${globalName}"]`);
    if (existing) { existing.addEventListener('load', resolve, { once: true }); existing.addEventListener('error', reject, { once: true }); return; }
    const script = document.createElement('script'); script.src = src; script.async = true; script.dataset.library = globalName;
    script.onload = resolve; script.onerror = () => reject(new Error('Could not load the optional file reader. Check your internet connection or use CSV.'));
    document.head.appendChild(script);
  });
}
async function readPDF(file) {
  const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs';
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer, isEvalSupported: false, enableScripting: false }).promise;
  const textLines = [];
  try {
    if (pdf.numPages > 30) throw new Error('PDF imports are limited to 30 pages. Split the document and try again.');
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
      const page = await pdf.getPage(pageNo);
      const content = await page.getTextContent();
      const grouped = new Map();
      content.items.forEach(item => {
        const y = Math.round(item.transform[5] / 3) * 3;
        if (!grouped.has(y)) grouped.set(y, []);
        grouped.get(y).push({ x: item.transform[4], text: item.str });
      });
      [...grouped.entries()].sort((a, b) => b[0] - a[0]).forEach(([, items]) => textLines.push(items.sort((a, b) => a.x - b.x).map(x => x.text).join('  ')));
    }
  } finally { await pdf.destroy(); }
  const classRecord = activeClass();
  const matches = [];
  textLines.forEach(line => {
    const student = model.students.find(s => classRecord.grades[s.id] && (line.toLowerCase().includes(s.studentNo.toLowerCase()) || line.toLowerCase().includes(fullName(s).toLowerCase())));
    if (!student) return;
    const scoreText = line.replace(new RegExp(student.studentNo, 'i'), '').replace(new RegExp(fullName(student).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '');
    const numbers = (scoreText.match(/(?:^|\s)(100(?:\.0+)?|\d{1,2}(?:\.\d+)?)(?=\s|$)/g) || []).map(v => Number(v.trim()));
    if (numbers.length >= classRecord.assessments.length) matches.push({ studentId: student.id, grades: numbers.slice(0, classRecord.assessments.length) });
  });
  if (!matches.length) throw new Error('The PDF text could not be mapped to the class roster. Use a searchable PDF with student IDs and assessment scores, or import a CSV/XLSX file.');
  return matches;
}
async function importGradeFile(file) {
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error('Import files must be 5 MB or smaller.');
    const ext = file.name.split('.').pop().toLowerCase();
    let rows;
    if (ext === 'csv' || ext === 'tsv') {
      const content = await file.text();
      rows = rowsToMatrix(ext === 'tsv' ? content.split(/\r?\n/).filter(Boolean).map(line => line.split('\t')) : parseCSV(content));
    } else if (ext === 'xls' || ext === 'xlsx') {
      await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', 'XLSX');
      const book = window.XLSX.read(await file.arrayBuffer(), { type: 'array', cellFormula: false, cellHTML: false, bookVBA: false, sheetRows: 2001 });
      const firstSheet = book.SheetNames?.[0];
      if (!firstSheet || !book.Sheets[firstSheet]) throw new Error('The workbook does not contain a readable worksheet.');
      rows = rowsToMatrix(window.XLSX.utils.sheet_to_json(book.Sheets[firstSheet], { header: 1, raw: false, defval: '' }));
    } else if (ext === 'pdf') rows = await readPDF(file);
    else throw new Error('Choose a CSV, TSV, Excel, or PDF file.');
    if (!rows.length) throw new Error('No student rows were found in this file.');
    stageImportRows(rows, file.name);
  } catch (error) { toast(error.message || 'The file could not be imported.', 'error'); }
  finally { const input = document.getElementById('gradeImportFile'); if (input) input.value = ''; }
}
function csvEscape(value) {
  let text = String(value ?? '');
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
function downloadFile(name, content, type) {
  const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportGradebook(template) {
  const c = activeClass();
  const headers = ['Student ID', 'Student Name', ...c.assessments.map(a => a.name), 'Final Percentage', 'Grade Point', 'Standing'];
  const rows = classRows(c).map(row => [row.student.studentNo, fullName(row.student), ...(c.grades[row.student.id] || []).map(v => v ?? ''), row.percent ?? '', row.grade?.gradePoint ?? '', row.standing]);
  const outputRows = template ? [headers] : [headers, ...rows];
  downloadFile(`${c.code.replace(/\s+/g, '-')}-${template ? 'grade-template' : 'class-record'}.csv`, outputRows.map(row => row.map(csvEscape).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  toast(template ? 'CSV template downloaded' : 'Class record exported');
}
function downloadStudentRecord() {
  const student = currentStudent();
  const lines = [['Student ID', 'Student Name', 'Program', 'Semester', 'Subject Code', 'Subject Title', 'Units', 'Percentage', 'Grade Point', 'Description']];
  student.semesters.forEach(semester => semester.subjects.forEach(subject => {
    const percent = percentForParts(subject.parts);
    const grade = gradeOfPercent(percent);
    lines.push([student.studentNo, fullName(student), student.course, semester.label, subject.code, subject.title, subject.units, percent === null ? '' : percent.toFixed(1), grade ? grade.gradePoint.toFixed(2) : '', grade?.description || 'Incomplete']);
  }));
  downloadFile('sintala-academic-record.csv', lines.map(row => row.map(csvEscape).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  toast('Academic record exported');
}
function exportBackup() { downloadFile('sintala-demo-backup.json', store.exportJSON(), 'application/json'); toast('Workspace backup exported'); }
async function restoreBackupFile(file) {
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error('Backup files must be 5 MB or smaller.');
    const parsed = JSON.parse(await file.text());
    if (!window.confirm('Restore this SINTALA backup? The current local workspace will be replaced. Export the current data first if you may need it.')) return;
    store.importJSON(parsed);
    toast('Workspace backup restored', 'success');
    window.location.reload();
  } catch (error) { toast(error.message || 'The backup could not be restored.', 'error'); } finally { const input = document.getElementById('backupImportFile'); if (input) input.value = ''; }
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'navigate') { if (button.tagName === 'A') event.preventDefault(); setPage(button.dataset.page); }
  else if (action === 'logout') { try { sessionStorage.removeItem('sintalaRole'); sessionStorage.removeItem('sintalaUser'); } catch (_) {} try { localStorage.removeItem('sintala-fallback-session'); } catch (_) {} window.location.href = 'login.html'; }
  else if (action === 'open-evaluation') { params.semesterId = currentSemester().id; setPage('Evaluation'); }
  else if (action === 'semester') { params.semesterId = button.dataset.id; render(); }
  else if (action === 'download-record') downloadStudentRecord();
  else if (action === 'mark-read') { const notification = myNotifications().find(n => n.id === button.dataset.id); if (notification) { notification.read = true; persist(); render(); } }
  else if (action === 'mark-all-read') { myNotifications().forEach(n => { n.read = true; }); persist('All notifications marked as read'); render(); }
  else if (action === 'alert-filter') { params.alertFilter = button.dataset.filter; render(); }
  else if (action === 'open-class') { params.classId = button.dataset.id; model.settings.classId = params.classId; setPage('Gradebook'); }
  else if (action === 'class-students') { params.classId = button.dataset.id; model.settings.classId = params.classId; setPage('Students'); }
  else if (action === 'student-detail') { params.selectedStudentId = button.dataset.id; render(); }
  else if (action === 'back-students') { params.selectedStudentId = null; render(); }
  else if (action === 'appointment-status') updateAppointmentStatus(button.dataset.id, button.dataset.status);
  else if (action === 'reschedule-response') respondToReschedule(button.dataset.id, button.dataset.response);
  else if (action === 'new-appointment-for') { setPage('Appointments'); const select = document.querySelector('#appointmentForm select[name="otherId"]'); if (select) select.value = button.dataset.id; }
  else if (action === 'toggle-assessments') { params.assessmentManagerOpen = !params.assessmentManagerOpen; render(); const manager = document.getElementById('assessmentManager'); if (manager) manager.hidden = !params.assessmentManagerOpen; }
  else if (action === 'remove-assessment') removeAssessment(button.dataset.id);
  else if (action === 'choose-import') document.getElementById('gradeImportFile')?.click();
  else if (action === 'apply-import') { try { confirmImport(); } catch (error) { toast(error.message, 'error'); } }
  else if (action === 'cancel-import') { pendingImport = null; render(); toast('Import cancelled'); }
  else if (action === 'download-template') exportGradebook(true);
  else if (action === 'export-gradebook') exportGradebook(false);
  else if (action === 'toggle-profile-edit') { params.profileEditing = !params.profileEditing; params.passwordMessage = ''; render(); }
  else if (action === 'export-backup') exportBackup();
  else if (action === 'choose-restore') document.getElementById('backupImportFile')?.click();
  else if (action === 'reset-demo') { if (window.confirm('Reset all SINTALA demo data in this browser? This cannot be undone.')) { try { store.reset(); window.location.reload(); } catch (error) { toast(error.message || 'The workspace could not be reset.', 'error'); } } }
});
document.addEventListener('change', event => {
  const target = event.target;
  if (target.matches('[data-grade-student]')) updateGrade(target.dataset.classId, target.dataset.gradeStudent, Number(target.dataset.gradeIndex), target.value);
  else if (target.id === 'gradeClassSelect' || target.id === 'studentClassSelect') { params.classId = target.value; model.settings.classId = target.value; pendingImport = null; persist(); render(); }
  else if (target.id === 'gradeFilter') { params.gradeFilter = target.value; render(); }
  else if (target.id === 'gradeSort') { params.gradeSort = target.value; render(); }
  else if (target.dataset.interventionStatus) updateIntervention(target.dataset.interventionStatus, target.value);
  else if (target.id === 'gradeImportFile' && target.files?.[0]) importGradeFile(target.files[0]);
  else if (target.id === 'backupImportFile' && target.files?.[0]) restoreBackupFile(target.files[0]);
});
document.addEventListener('input', event => {
  const target = event.target;
  if (target.id === 'globalSearch') {
    params.search = target.value;
    const page = params.page;
    const query = target.value.toLowerCase();
    const searchable = document.querySelectorAll('.data-table tbody tr, .gradebook-table tbody tr, .appointment-row, .notification-row, .class-card, .subject-card, .intervention-row, .attention-row');
    searchable.forEach(item => { item.hidden = !!query && !item.textContent.toLowerCase().includes(query); });
    if (page === 'Students') { const input = document.getElementById('studentSearch'); if (input) input.value = target.value; }
  } else if (target.id === 'gradeSearch') {
    params.gradeSearch = target.value;
    const caret = target.selectionStart;
    render();
    const search = document.getElementById('gradeSearch'); if (search) { search.focus(); search.setSelectionRange(caret, caret); }
  } else if (target.id === 'studentSearch') {
    params.search = target.value;
    const rows = document.querySelectorAll('.data-table tbody tr'); rows.forEach(row => { row.hidden = !row.textContent.toLowerCase().includes(target.value.toLowerCase()); });
  }
});
document.addEventListener('keydown', event => {
  if (!event.target.matches('.grade-cell')) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(event.key)) {
    const cells = [...document.querySelectorAll('.grade-cell')];
    const index = cells.indexOf(event.target);
    const classRecord = activeClass();
    const columns = classRecord.assessments.length;
    const rows = classRows(classRecord).length;
    let next = index;
    if (event.key === 'ArrowUp') next -= columns;
    if (event.key === 'ArrowDown' || event.key === 'Enter') next += columns;
    if (event.key === 'ArrowLeft') next--;
    if (event.key === 'ArrowRight') next++;
    if (next >= 0 && next < cells.length) { event.preventDefault(); cells[next].focus(); cells[next].select(); }
    else if (rows && next === index) event.preventDefault();
  }
});
document.addEventListener('paste', event => {
  if (!event.target.matches('.grade-cell')) return;
  const text = event.clipboardData?.getData('text');
  if (!text || !/[\t\n]/.test(text)) return;
  event.preventDefault();
  const matrix = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(line => line.split('\t'));
  const targetRow = event.target.closest('tr');
  const visibleRows = [...document.querySelectorAll('.gradebook-table tbody tr')].filter(row => row.querySelector('.grade-cell'));
  const startRow = visibleRows.indexOf(targetRow);
  const startColumn = Number(event.target.dataset.gradeIndex);
  const classRecord = activeClass();
  if (startRow < 0 || !Number.isInteger(startColumn)) return;
  const operations = [];
  let clipped = false;
  for (let rowOffset = 0; rowOffset < matrix.length; rowOffset++) {
    const rowElement = visibleRows[startRow + rowOffset];
    if (!rowElement) { clipped = true; continue; }
    for (let columnOffset = 0; columnOffset < matrix[rowOffset].length; columnOffset++) {
      const column = startColumn + columnOffset;
      const value = matrix[rowOffset][columnOffset].trim();
      if (column >= classRecord.assessments.length) { clipped = true; continue; }
      const input = rowElement.querySelector(`.grade-cell[data-grade-index="${column}"]`);
      if (!input) { clipped = true; continue; }
      if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100)) {
        toast(`Paste cancelled. “${value.slice(0, 18)}” is not a score from 0 to 100.`, 'error');
        return;
      }
      operations.push({ input, value });
    }
  }
  operations.forEach(({ input, value }) => {
    const index = Number(input.dataset.gradeIndex);
    const studentId = input.dataset.gradeStudent;
    classRecord.grades[studentId][index] = value === '' ? null : Number(value);
  });
  const affectedStudents = [...new Set(operations.map(({ input }) => input.dataset.gradeStudent))];
  affectedStudents.forEach(studentId => {
    const before = model.gradeStates[`${studentId}|${classRecord.code}`];
    checkGradeTransition(classRecord, studentId, before, false);
    syncStudentRecord(classRecord, studentId);
  });
  if (operations.length) {
    addActivity(`Pasted ${operations.length} grade value(s) into ${classRecord.code}`);
    persist(`Pasted ${operations.length} grade value(s) saved${clipped ? ' · excess cells were clipped' : ''}`);
    render();
  }
});
document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('form')) return;
  event.preventDefault();
  try {
    if (form.id === 'appointmentForm') createAppointment(form);
    else if (form.dataset.form === 'reschedule') saveReschedule(form);
    else if (form.id === 'availabilityForm') saveAvailability(form);
    else if (form.dataset.form === 'consultation') saveConsultation(form);
    else if (form.dataset.form === 'intervention-outcome') saveInterventionOutcome(form);
    else if (form.id === 'interventionForm') createIntervention(form);
    else if (form.id === 'addAssessmentForm') addAssessment(form);
    else if (form.id === 'weightsForm') saveWeights(form);
    else if (form.id === 'thresholdForm') saveThresholds(form);
    else if (form.id === 'profileForm') saveProfile(form);
    else if (form.id === 'passwordForm') updatePassword(form);
  } catch (error) { toast(error.message || 'Please review the form and try again.', 'error'); }
});
function saveProfile(form) {
  const data = new FormData(form);
  const person = currentUser();
  const next = {};
  for (const [key, value] of data.entries()) next[key] = String(value).trim();
  if (!next.first || !next.last || !next.email) throw new Error('First name, last name, and email are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new Error('Enter a valid email address.');
  Object.assign(person, next);
  params.profileEditing = false;
  addActivity(`${fullName(person)} updated their profile`);
  persist('Profile updated');
  render();
}
function updatePassword(form) {
  const data = new FormData(form);
  const old = String(data.get('oldPassword') || ''), next = String(data.get('newPassword') || ''), confirm = String(data.get('confirmPassword') || '');
  let savedPassword = 'demo123';
  try { savedPassword = localStorage.getItem(`sintala-password-${role}`) || 'demo123'; } catch (_) {}
  if (old !== savedPassword) throw new Error('Current password is incorrect.');
  if (next.length < 8) throw new Error('New password must contain at least 8 characters.');
  if (next !== confirm) throw new Error('New passwords do not match.');
  try { localStorage.setItem(`sintala-password-${role}`, next); }
  catch (_) { throw new Error('The browser could not save the new demo password. Check storage permissions and try again.'); }
  params.passwordMessage = 'Password updated in this browser.';
  form.reset();
  toast('Demo password updated');
  render();
}
model.classes.forEach(c => Object.keys(c.grades).forEach(studentId => {
  const key = `${studentId}|${c.code}`;
  if (!model.gradeStates[key]) model.gradeStates[key] = standingFor(percentFor(c, studentId));
  if (studentId === currentStudent().id) syncStudentRecord(c, studentId);
}));
persist();
render();
})();
