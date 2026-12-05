(function () {
'use strict';
const store = window.SintalaStore;
const model = store.get();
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
  try { const fallback = JSON.parse(localStorage.getItem('sintala-fallback-session') || '{}'); return fallback[key] || null; } catch (_) { return null; }
}
let role = safeSession('sintalaRole');
if (!role) { window.location.replace('login.html'); return; }
if (!['student', 'teacher'].includes(role)) role = 'student';
window.addEventListener('pageshow', event => {
  if (event.persisted && !safeSession('sintalaRole')) { const shell = document.getElementById('appShell'); if (shell) shell.hidden = true; window.location.replace('login.html'); }
});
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
  ['Dashboard', 'Dashboard', 'WORKSPACE'], ['Evaluation', 'Academic evaluation'], ['Curriculum', 'Curriculum progress'], ['Records', 'Academic records'], ['Appointments', 'Advising appointments', 'ADVISING'], ['Alerts', 'Notifications'], ['Profile', 'Profile and settings', 'ACCOUNT']
];
const teacherPages = [
  ['Dashboard', 'Dashboard', 'WORKSPACE'], ['Classes', 'Assigned classes'], ['Gradebook', 'Class record'], ['Students', 'Student monitoring', 'MONITORING AND ADVISING'], ['Advising', 'Advising and support plans'], ['Appointments', 'Advising appointments'], ['Alerts', 'Notifications'], ['Profile', 'Profile and settings', 'ACCOUNT']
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
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
function toast(message, kind) {
  toastEl.textContent = message;
  toastEl.className = `toast show${kind ? ` ${kind}` : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}
// Entrance motion belongs to navigation and first load only. render() strips the class, so state changes (edits, filters) never replay it.
let viewEnterTimer;
function playViewEnter() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  app.classList.remove('view-enter');
  void app.offsetWidth;
  app.classList.add('view-enter');
  clearTimeout(viewEnterTimer);
  viewEnterTimer = setTimeout(() => app.classList.remove('view-enter'), 700);
}
function persist(successMessage) { const ok = store.save(); if (successMessage) toast(successMessage, ok ? 'success' : 'warning'); return ok; }
function addActivity(text) { model.activity.unshift({ id: makeId('ACT'), text, createdAt: new Date().toISOString() }); model.activity = model.activity.slice(0, 60); }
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
  return ({ satisfactory: ['Satisfactory', 'success'], passed: ['Passed', 'success'], risk: ['At risk', 'warning'], failed: ['Failing', 'error'], incomplete: ['Incomplete', 'neutral'], missing: ['Missing', 'neutral'], pending: ['Pending', 'info'], confirmed: ['Confirmed', 'success'], declined: ['Declined', 'error'], completed: ['Completed', 'success'], cancelled: ['Cancelled', 'neutral'], 'in-progress': ['In progress', 'info'], planned: ['Planned', 'neutral'], remaining: ['Remaining', 'neutral'] })[status] || [status, 'neutral'];
}
function pill(status, extraClass) { const [label, color] = statusMeta(status); return `<span class="pill ${color} ${extraClass || ''}">${esc(label)}</span>`; }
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
  subject.remarks = 'Grades are synchronized with the faculty class record.';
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
    const detail = `${student ? fullName(student) : 'A student'} has a current percentage of ${percent?.toFixed(1)}% (grade point ${gradeOfPercent(percent)?.gradePoint.toFixed(2)}) in ${classRecord.code} and is now in ${label} standing. Review the class record and consider scheduling an advising consultation.`;
    addNotification(studentId, `${nextStanding === 'failed' ? 'Failing' : 'At-risk'} standing alert · ${classRecord.code}`, `Your current percentage in ${classRecord.code} is ${percent?.toFixed(1)}%. ${nextStanding === 'failed' ? 'This is below the passing threshold.' : 'This is at the lowest passing grade point.'} Please request an advising appointment to discuss academic support.`, 'academic', nextStanding === 'failed' ? 'error' : 'warning', classRecord.code);
    addNotification(classRecord.teacherId, `Student requiring attention · ${classRecord.code}`, detail, 'academic', nextStanding === 'failed' ? 'error' : 'warning', classRecord.code);
    addActivity(`${student ? fullName(student) : 'A student'} moved to ${label} standing in ${classRecord.code}`);
  } else if ((previous === 'risk' || previous === 'failed') && nextStanding === 'satisfactory') {
    addNotification(studentId, `Academic standing updated · ${classRecord.code}`, `Your current percentage in ${classRecord.code} is ${percent?.toFixed(1)}%. Your standing is now satisfactory.`, 'academic', 'success', classRecord.code);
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
function averagePercent(rows) { const graded = rows.filter(row => row.percent !== null); return graded.length ? graded.reduce((sum, row) => sum + row.percent, 0) / graded.length : null; }
function standingsByStudent(classRecord) { return Object.keys(classRecord.grades).reduce((acc, id) => { acc[id] = standingFor(percentFor(classRecord, id)); return acc; }, {}); }
function myStudentSemesters() { return currentStudent().semesters || []; }
function semesterStats(semester) {
  const rows = (semester?.subjects || []).map(subject => { const percent = percentForParts(subject.parts); return { ...subject, ...gradeOfPercent(percent) }; });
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
function subjectStatus(row) { if (row.gradePoint === undefined) return 'incomplete'; if (row.gradePoint > 3) return 'failed'; if (row.gradePoint === 3) return 'risk'; return 'passed'; }
function upcomingAppointments() {
  return myAppointments().filter(a => ['pending', 'confirmed'].includes(a.status) && isFutureDateTime(a.date, a.time)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}
function availabilityText() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hours = model.availability;
  return `${hours.days.map(day => days[day]).join(', ')} · ${hours.start}–${hours.end}`;
}
function checkSlot(date, time, teacherId, excludeId) {
  const availability = model.availability;
  const dateValue = new Date(`${date}T00:00:00`);
  if (!date || Number.isNaN(dateValue.getTime())) throw new Error('Choose a valid appointment date.');
  const day = dateValue.getDay();
  if (!availability.days.includes(day)) throw new Error(`The faculty adviser is not available on ${dateValue.toLocaleDateString('en-PH', { weekday: 'long' })}. Consultation hours: ${availabilityText()}.`);
  if (!TIME_PATTERN.test(time)) throw new Error('Choose a valid appointment time.');
  const slot = Math.max(1, Number(availability.slotMinutes) || 30);
  const proposed = toMinutes(time);
  const start = toMinutes(availability.start), end = toMinutes(availability.end);
  if (proposed < start || proposed + slot > end) throw new Error(`Choose a ${slot}-minute time slot within the consultation hours of ${availability.start}–${availability.end}.`);
  if (proposed % slot !== start % slot) throw new Error(`Consultation times follow ${slot}-minute intervals beginning at ${availability.start}.`);
  const overlaps = model.appointments.some(a => {
    if (a.id === excludeId || a.teacherId !== teacherId || a.date !== date || !['pending', 'confirmed'].includes(a.status)) return false;
    const existing = toMinutes(a.time);
    return proposed < existing + slot && existing < proposed + slot;
  });
  if (overlaps) throw new Error('The selected time conflicts with another appointment or pending request. Choose a different time slot.');
}
// Subjects a consultation can be about: the classes the student is enrolled in, then every subject on their record.
function subjectChoices(studentId) {
  const choices = [];
  const add = (code, title) => { if (code && !choices.some(choice => choice.value === code)) choices.push({ value: code, label: `${code} · ${title}` }); };
  model.classes.filter(c => c.grades[studentId]).forEach(c => add(c.code, c.title));
  (studentById(studentId)?.semesters || []).forEach(semester => semester.subjects.forEach(subject => add(subject.code, subject.title)));
  if (!choices.length) add(activeClass().code, activeClass().title);
  return choices;
}
const subjectOptions = studentId => subjectChoices(studentId).map(choice => `<option value="${esc(choice.value)}">${esc(choice.label)}</option>`).join('');
// The Subject dropdown depends on the selected student: rebuild it, keeping the current subject only if it is still offered.
function syncSubjectOptions(form) {
  const subject = form && form.elements.course, parent = form && form.elements.otherId;
  if (!subject || subject.tagName !== 'SELECT' || !parent) return;
  const previous = subject.value;
  subject.innerHTML = subjectOptions(isStudent() ? currentStudent().id : parent.value);
  if ([...subject.options].some(option => option.value === previous)) subject.value = previous;
}
function appointmentStatusActions(appointment) {
  const proposal = appointment.proposedSchedule;
  const button = (cls, action, attr, label) => `<button type="button" class="${cls}" data-action="${action}" data-id="${appointment.id}" ${attr}>${label}</button>`;
  const primary = (action, attr, label) => button('btn btn-small', action, attr, label);
  const item = (action, attr, label, danger) => button(`menu-item${danger ? ' danger' : ''}`, action, attr, label);
  const status = value => `data-status="${value}"`;
  const reply = value => `data-response="${value}"`;
  let main = '';
  const more = [];
  if (appointment.status === 'confirmed' && proposal?.status === 'pending') {
    if (proposal.initiatedBy === role) more.push(item('reschedule-response', reply('withdraw'), 'Withdraw proposed schedule'));
    else { main = primary('reschedule-response', reply('accept'), 'Accept proposed schedule'); more.push(item('reschedule-response', reply('decline'), 'Decline proposed schedule', true)); }
  } else if (appointment.status === 'pending') {
    if (isTeacher() && appointment.initiatedBy === 'student') { main = primary('appointment-status', status('confirmed'), 'Confirm appointment'); more.push(item('appointment-status', status('declined'), 'Decline appointment', true)); }
    else if (isStudent() && appointment.initiatedBy === 'teacher') { main = primary('appointment-status', status('confirmed'), 'Accept appointment'); more.push(item('appointment-status', status('declined'), 'Decline appointment', true)); }
    else more.push(item('appointment-status', status('cancelled'), 'Cancel request', true));
  } else if (appointment.status === 'confirmed') {
    if (isTeacher()) main = primary('appointment-status', status('completed'), 'Mark as completed');
    more.push(item('appointment-status', status('cancelled'), 'Cancel appointment', true));
  }
  const menu = more.length ? `<details class="more-menu"><summary aria-label="More actions" title="More actions">&bull;&bull;&bull;</summary><div class="more-menu-panel" role="group" aria-label="More actions">${more.join('')}</div></details>` : '';
  return { main, menu };
}
function appointmentCard(appointment) {
  const other = isStudent() ? appointment.teacherId : appointment.studentId;
  const otherName = isStudent() ? 'Prof. Maria Reyes' : studentName(other);
  const status = pill(appointment.status);
  const teacherNotes = isTeacher() && appointment.status === 'confirmed' ? `<form class="consultation-form" data-form="consultation" data-id="${appointment.id}"><label>Consultation notes<textarea name="notes" rows="2" placeholder="Record the key points discussed"></textarea></label><label>Recommended follow-up<textarea name="recommendation" rows="2" placeholder="Suggested academic support or next steps"></textarea></label><button class="btn btn-small" type="submit">Save notes and complete consultation</button></form>` : '';
  const savedNotes = appointment.status === 'completed' && (appointment.notes || appointment.recommendation) ? `<div class="consultation-summary"><b>Consultation record</b><p>${esc(appointment.notes || 'No consultation notes were recorded.')}</p>${appointment.recommendation ? `<small>Recommended follow-up: ${esc(appointment.recommendation)}</small>` : ''}</div>` : '';
  const proposal = appointment.proposedSchedule?.status === 'pending' ? `<div class="reschedule-proposal"><b>Proposed schedule change</b><p>${fmtDate(appointment.proposedSchedule.date)} · ${esc(appointment.proposedSchedule.time)}</p><small>The confirmed appointment remains scheduled for ${fmtDate(appointment.date)} at ${esc(appointment.time)} until this proposal is accepted.</small></div>` : '';
  const canPropose = appointment.status === 'confirmed' && !appointment.proposedSchedule;
  const actions = appointmentStatusActions(appointment);
  const dateValue = new Date(`${appointment.date}T00:00:00`);
  return `<article class="appointment-row"><div class="date-block"><strong>${dateValue.getDate()}</strong><span>${dateValue.toLocaleDateString('en-PH', { month: 'short' })}</span></div><div class="appointment-main"><div class="row-between"><div><strong>Consultation with ${esc(otherName)}</strong><span class="table-sub">${fmtDate(appointment.date)} · ${esc(appointment.time)} · ${esc(appointment.course)} · ${appointment.mode === 'Online' ? 'Online' : esc(appointment.location || 'On campus')}</span></div><div class="appointment-status">${status}${actions.menu}</div></div><p class="appointment-reason">${esc(appointment.reason)}</p>${proposal}${savedNotes}${teacherNotes}${canPropose ? `<details class="reschedule-box"><summary>Propose a new schedule</summary><form class="reschedule-form" data-form="reschedule" data-id="${appointment.id}"><div class="form-grid"><label>New date<input type="date" name="date" min="${localDateString()}" value="${appointment.date}" required></label><label>New time<input type="time" name="time" min="${model.availability.start}" step="1800" value="${appointment.time}" required></label></div><button class="btn btn-small btn-quiet" type="submit">Send proposed schedule</button></form></details>` : ''}${actions.main ? `<div class="row-actions">${actions.main}</div>` : ''}</div></article>`;
}
function sectionHead(title, subtitle, actions) { return `<div class="section-heading"><div><h1 id="pageHeading">${title}</h1><p>${subtitle}</p></div>${actions || ''}</div>`; }
function statBlock(label, value, note, color, extra) {
  return `<article class="stat-block ${color || ''}"><div class="stat-top"><span>${label}</span></div><strong>${value}</strong><small>${note || ''}</small>${extra || ''}</article>`;
}
function emptyState(title, body, action) { return `<div class="empty-state"><strong>${title}</strong><p>${body}</p>${action || ''}</div>`; }
function pageNav() {
  const pages = isStudent() ? studentPages : teacherPages;
  let lastGroup = '';
  const markup = pages.map(([key, label, group]) => {
    const heading = group && group !== lastGroup ? `<div class="nav-group-label">${group}</div>` : '';
    if (group) lastGroup = group;
    return `${heading}<button type="button" class="nav-item ${params.page === key ? 'active' : ''}" data-action="navigate" data-page="${key}" aria-label="${esc(label)}" title="${esc(label)}" ${params.page === key ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${ic(icons[key])}</span><span>${label}</span>${key === 'Alerts' && unreadCount() ? `<em>${unreadCount()}</em>` : ''}</button>`;
  }).join('');
  document.getElementById('nav').innerHTML = markup;
  const person = currentUser();
  const name = isStudent() ? fullName(person) : `${person.first} ${person.last}`;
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
  closeSearchResults();
  const search = document.getElementById('globalSearch');
  if (search) search.value = '';
  params.selectedStudentId = null;
  render();
  playViewEnter();
  document.querySelector('.main').scrollTop = 0;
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
  const nextStep = atRisk.length ? `${atRisk.length > 1 ? `${atRisk.length} of your subjects require` : '1 of your subjects requires'} attention. Review the details and request an advising appointment.` : 'All of your current subjects are in good standing. Continue to review your progress throughout the semester.';
  const records = currentStats.rows.map(row => `<tr><td><button class="table-link" data-action="open-evaluation" data-code="${esc(row.code)}">${esc(row.code)}</button><span class="table-sub">${esc(row.title)}</span></td><td>${row.gradePoint === undefined ? '—' : row.gradePoint.toFixed(2)}</td><td>${row.roundedPercent ?? '—'}%</td><td>${pill(subjectStatus(row))}</td></tr>`).join('');
  const notification = myNotifications().slice(0, 2).map(n => `<div class="activity-line"><span class="activity-dot ${n.level}"></span><div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p><small>${fmtDateTime(n.createdAt)}</small></div></div>`).join('') || emptyState('No notifications', 'Academic and appointment notifications will appear here.');
  const appointmentContent = appointments.map(appointment => appointmentCard(appointment)).join('') || emptyState('No upcoming consultations', 'Request an appointment when you need academic advising.', `<button class="btn btn-small" data-action="navigate" data-page="Appointments">Request an appointment</button>`);
  return `<section class="welcome-band"><div><span class="overline">STUDENT WORKSPACE</span><h1 id="pageHeading">${esc(student.first)} ${esc(student.last)}</h1><p>${nextStep}</p><button class="btn btn-hero" type="button" data-action="navigate" data-page="Appointments">Request advising</button><div class="welcome-meta"><span>${esc(student.studentNo)}</span><span>${esc(student.course)}</span><span>${esc(student.section)}</span></div></div><div class="welcome-grade" role="group" aria-label="Cumulative grade point average"><strong data-value="${stats.gpa.toFixed(2)}">${stats.gpa.toFixed(2)}</strong></div></section>
      <div class="stats-grid">${statBlock('Current subjects', currentStats.rows.length, semester?.label || 'No active semester')}${statBlock('Units earned', `${stats.earned} / ${PROGRAM_UNITS}`, `${Math.round(stats.earned / PROGRAM_UNITS * 100)}% of program units`)}${statBlock('Subjects requiring attention', atRisk.length, atRisk.length ? 'Advising is recommended' : 'No subjects flagged', atRisk.length ? 'warning' : '')}${statBlock('Unread notifications', unread, 'Academic and appointment notifications')}</div>
      <div class="dashboard-columns"><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>Current semester performance</h2></div><button class="text-button" data-action="navigate" data-page="Evaluation">View academic evaluation ${ic('arrow-right')}</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Grade point</th><th>Current percentage</th><th>Standing</th></tr></thead><tbody>${records}</tbody></table></div></section><section class="panel"><div class="panel-heading"><div><h2>Upcoming consultations</h2></div><button class="text-button" data-action="navigate" data-page="Appointments">View appointments ${ic('arrow-right')}</button></div><div class="appointment-list compact">${appointmentContent}</div></section></div><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>Recent notifications</h2></div><button class="text-button" data-action="navigate" data-page="Alerts">View all notifications ${ic('arrow-right')}</button></div><div class="activity-list">${notification}</div></section><section class="panel"><div class="panel-heading"><div><h2>Recommended actions</h2></div></div><div class="quick-links"><button data-action="navigate" data-page="Curriculum"><span>${ic('curriculum')}</span><b>Review curriculum progress</b><small>View passed, in-progress, and remaining subjects</small><i aria-hidden="true">${ic('chevron-right')}</i></button><button data-action="navigate" data-page="Appointments"><span>${ic('appointments')}</span><b>Request an advising appointment</b><small>Discuss academic concerns with your faculty adviser</small><i aria-hidden="true">${ic('chevron-right')}</i></button><button data-action="download-record"><span>${ic('records')}</span><b>Download academic record</b><small>Save your academic history as a CSV file</small><i aria-hidden="true">${ic('download')}</i></button></div></section></div></div>
<section class="panel"><div class="panel-heading"><div><h2>Academic support plans</h2></div><span class="fine-print">${plural(model.interventions.filter(i => i.studentId === student.id).length, 'plan', 'plans')}</span></div><div class="intervention-list">${model.interventions.filter(i => i.studentId === student.id).map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Latest update: ${esc(i.outcome)}</small>` : ''}</div>${pill(i.status)}</div>`).join('') || emptyState('No academic support plans', 'When an academic support plan is recommended, its progress will appear here.')}</div></section>`;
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
    return `<button class="class-row" data-action="open-class" data-id="${c.id}"><span class="class-code">${esc(c.code)}</span><span class="class-info"><b>${esc(c.title)}</b><small>${esc(c.section)} · ${plural(summary.length, 'student', 'students')}</small></span><span class="class-average">${classAverage === null ? '—' : classAverage.toFixed(1) + '%'}<small>class average</small></span><i aria-hidden="true">${ic('chevron-right')}</i></button>`;
  }).join('');
  const latest = model.activity.slice(0, 4).map(item => `<div class="activity-line"><span class="activity-dot"></span><div><strong>${esc(item.text)}</strong><small>${fmtDateTime(item.createdAt)}</small></div></div>`).join('');
  return `<section class="welcome-band"><div><span class="overline">FACULTY WORKSPACE</span><h1 id="pageHeading">Good day, Prof. ${esc(currentUser().last)}.</h1><p>Monitor class performance, maintain class records, and connect students with timely academic support.</p><button class="btn btn-hero" type="button" data-action="navigate" data-page="Gradebook">Open class record</button><div class="welcome-meta"><span>${esc(currentUser().department)}</span><span>${plural(classes.length, 'assigned class', 'assigned classes')}</span></div></div><div class="welcome-grade" role="group" aria-label="Class average"><strong data-value="${avg.toFixed(1)}%">${avg.toFixed(1)}%</strong></div></section>
      <div class="stats-grid">${statBlock('Assigned classes', classes.length, 'Current class assignments')}${statBlock('Students monitored', allRows.length, 'Across assigned classes')}${statBlock('Requiring attention', concerns.length, 'Failing or at-risk standing', concerns.length ? 'warning' : '')}${statBlock('Pending requests', pending, 'Appointment requests awaiting a response')}</div>
      <div class="dashboard-columns"><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>Assigned classes</h2></div><button class="text-button" data-action="navigate" data-page="Classes">View assigned classes ${ic('arrow-right')}</button></div><div class="class-list">${classItems || emptyState('No classes assigned', 'Class assignments will appear here once they are recorded.')}</div></section><section class="panel"><div class="panel-heading"><div><h2>Upcoming appointments</h2></div><button class="text-button" data-action="navigate" data-page="Appointments">View appointments ${ic('arrow-right')}</button></div><div class="appointment-list compact">${appointments.map(appointmentCard).join('') || emptyState('No upcoming appointments', 'Pending and confirmed appointments will appear here.')}</div></section></div><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>Students requiring attention</h2></div><button class="text-button" data-action="navigate" data-page="Students">View student monitoring ${ic('arrow-right')}</button></div><div class="attention-list">${concerns.slice(0, 4).map(r => `<div class="attention-row"><span class="avatar small-avatar">${initials(fullName(r.student))}</span><div><button class="table-link" data-action="student-detail" data-id="${r.student.id}">${esc(fullName(r.student))}</button><small>${esc(r.course)} · ${r.percent?.toFixed(1) ?? '—'}%</small></div>${pill(r.standing)}</div>`).join('') || emptyState('No students requiring attention', 'No students currently meet the configured academic alert thresholds.')}</div></section><section class="panel"><div class="panel-heading"><div><h2>Workspace activity</h2></div></div><div class="activity-list">${latest || emptyState('No recent activity', 'Grade changes and advising actions will appear here.')}</div></section></div></div>
`;
}
function renderEvaluation() {
  const semesters = myStudentSemesters();
  if (!semesters.length) return emptyState('Academic records not available', 'Your academic history is not available in this demonstration workspace.');
  if (!params.semesterId) params.semesterId = (currentSemester() || semesters[0]).id;
  const selected = semesters.find(s => s.id === params.semesterId) || semesters[0];
  const currentStats = semesterStats(selected);
  const cumulative = cumulativeStats();
  const progress = Math.min(100, Math.round(cumulative.earned / PROGRAM_UNITS * 100));
  const tabs = semesters.map(s => `<button class="tab ${s.id === selected.id ? 'active' : ''}" data-action="semester" data-id="${s.id}" aria-pressed="${s.id === selected.id}">${esc(s.short)}${s.current ? ' · Current' : ''}</button>`).join('');
  const subjects = currentStats.rows.map(row => {
    const status = subjectStatus(row);
    const parts = row.parts.map(part => `<tr><td>${esc(part[0])}</td><td>${part[1]}%</td><td>${part[2] === null ? '—' : `${Number(part[2]).toFixed(1)}%`}</td><td>${part[2] === null ? '—' : `${(Number(part[1]) * Number(part[2]) / 100).toFixed(2)}%`}</td></tr>`).join('');
    const consultationAction = ['risk', 'failed'].includes(status) ? `<div class="inline-advice"><span>${status === 'failed' ? 'This subject is below the passing threshold.' : 'This subject is at the lowest passing grade.'} An advising consultation can help you plan your next steps.</span><button class="btn btn-small" data-action="navigate" data-page="Appointments">Request appointment</button></div>` : '';
    return `<details class="subject-card" ${row.gradePoint >= 3 ? 'open' : ''}><summary><div class="subject-name"><b>${esc(row.code)}</b><span>${esc(row.title)}</span></div><div class="subject-result"><span><small>Units</small>${row.units}</span><span><small>Grade point</small>${row.gradePoint === undefined ? '—' : row.gradePoint.toFixed(2)}</span><span><small>Percentage</small>${row.roundedPercent ?? '—'}%</span></div>${pill(status)}<i class="disclosure" aria-hidden="true">${ic('chevron-down')}</i></summary><div class="subject-detail"><div><h3>Assessment breakdown</h3><div class="table-wrap"><table class="data-table compact-table"><thead><tr><th>Component</th><th>Weight</th><th>Score</th><th>Weighted</th></tr></thead><tbody>${parts}</tbody></table></div><p class="fine-print">Weighted scores are calculated from the assessment weights shown above.</p></div><div><h3>Subject information</h3><dl class="detail-list"><div><dt>Instructor</dt><dd>${esc(row.instructor || 'Not recorded')}</dd></div><div><dt>Schedule</dt><dd>${esc(row.sched || 'Not recorded')}</dd></div><div><dt>Attendance</dt><dd>${row.abs ?? '—'} absence${row.abs === 1 ? '' : 's'} recorded</dd></div><div><dt>Remarks</dt><dd>${esc(row.remarks || 'No additional remarks.')}</dd></div></dl>${consultationAction}</div></div></details>`;
  }).join('');
  const history = semesters.slice().reverse().map(s => {
    const st = semesterStats(s);
    return `<tr><td><b>${esc(s.label)}</b>${s.current ? '<span class="subtle-label">Current</span>' : ''}</td><td>${st.units}</td><td>${st.gpa.toFixed(2)}</td><td>${st.passed} / ${st.rows.length}</td></tr>`;
  }).join('');
  const scaleRows = scale.map(row => `<tr><td><b>${row[1].toFixed(2)}</b></td><td>${esc(row[3])}</td><td>${esc(row[2])}</td></tr>`).join('');
  return `${sectionHead('Academic evaluation', 'Review subject grades, assessment components, and semester performance.')}<div class="tabs" aria-label="Select academic semester">${tabs}</div><div class="stats-grid">${statBlock('Semester grade point average', currentStats.gpa.toFixed(2), selected.label)}${statBlock('Cumulative grade point average', cumulative.gpa.toFixed(2), '1.00 is the highest grade point')}${statBlock('Units earned', cumulative.earned, `of ${PROGRAM_UNITS} program units · ${progress}%`, '', `<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="Program units earned"><span style="width:${progress}%"></span></div>`)}${statBlock('Subjects at risk', currentStats.risk, 'In the selected semester', currentStats.risk ? 'warning' : '')}</div><section><div class="section-subhead"><div><span class="eyebrow">SUBJECT DETAILS</span><h2>${esc(selected.label)}</h2></div><small>${plural(currentStats.rows.length, 'subject', 'subjects')} recorded</small></div><div class="subject-list">${subjects}</div></section><section class="panel"><div class="panel-heading"><div><h2>Semester summary</h2></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Semester</th><th>Units</th><th>Semester grade point average</th><th>Passed subjects</th></tr></thead><tbody>${history}</tbody></table></div></section><details class="panel reference-panel"><summary>View grading scale <i class="disclosure" aria-hidden="true">${ic('chevron-down')}</i></summary><div class="table-wrap"><table class="data-table"><thead><tr><th>Grade point</th><th>Percentage</th><th>Description</th></tr></thead><tbody>${scaleRows}<tr><td><b>INC</b></td><td>—</td><td>Incomplete</td></tr><tr><td><b>W</b></td><td>—</td><td>Withdrawn</td></tr></tbody></table></div><p class="fine-print">This demonstration applies the grading scale shown above. Confirm current grading policies with the appropriate university office before relying on these results.</p></details>`;
}
function curriculumRows() {
  const student = currentStudent();
  const entries = [];
  student.semesters.forEach(semester => semester.subjects.forEach(subject => {
    const result = gradeOfPercent(percentForParts(subject.parts));
    const status = !result ? 'incomplete' : result.gradePoint > 3 ? 'failed' : result.gradePoint === 3 ? 'risk' : semester.current ? 'in-progress' : 'passed';
    entries.push({ ...subject, semester: semester.label, year: semester.id.startsWith('2025') ? '3rd Year' : '2nd Year', status });
  }));
  entries.push({ code: 'MATH 201', title: 'Differential Equations', units: 3, semester: 'Planned · 2nd Semester, Academic Year 2025-2026', year: '3rd Year', prerequisite: 'MATH 101', status: 'remaining' });
  entries.push({ code: 'CS 201', title: 'Data Structures and Algorithms', units: 3, semester: 'Planned · 2nd Semester, Academic Year 2025-2026', year: '3rd Year', prerequisite: 'CS 101', status: 'remaining' });
  entries.push({ code: 'ENG 201', title: 'Technical Communication', units: 3, semester: 'Planned · 2nd Semester, Academic Year 2025-2026', year: '3rd Year', prerequisite: 'ENG 102', status: 'remaining' });
  return entries;
}
function renderCurriculum() {
  const entries = curriculumRows();
  const counts = { passed: entries.filter(e => e.status === 'passed').length, ongoing: entries.filter(e => e.status === 'in-progress').length, incomplete: entries.filter(e => e.status === 'incomplete').length, failed: entries.filter(e => e.status === 'failed').length, remaining: entries.filter(e => e.status === 'remaining').length };
  const rows = entries.map(e => `<tr><td><b>${esc(e.code)}</b><span class="table-sub">${esc(e.title)}</span></td><td>${esc(e.year)}</td><td>${esc(e.semester)}</td><td>${e.units}</td><td>${e.prerequisite ? `<span class="table-sub">${esc(e.prerequisite)}</span>` : '—'}</td><td>${pill(e.status)}</td></tr>`).join('');
  return `${sectionHead('Curriculum progress', 'Monitor passed, in-progress, incomplete, failed, and remaining subjects in your program.')}<div class="stats-grid stats-five">${statBlock('Passed', counts.passed, 'Subjects with a passing grade')}${statBlock('In progress', counts.ongoing, 'Current semester')}${statBlock('Incomplete', counts.incomplete, 'Grades not yet complete', counts.incomplete ? 'warning' : '')}${statBlock('Failed', counts.failed, 'Requires academic planning', counts.failed ? 'danger' : '')}${statBlock('Remaining', counts.remaining, 'Planned subjects shown for demonstration')}</div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">PROGRAM CURRICULUM</span><h2>${esc(currentStudent().course)}</h2></div><span class="fine-print">Illustrative curriculum</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Year</th><th>Semester</th><th>Units</th><th>Prerequisite</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div><p class="fine-print">This view lists the subjects recorded in the demonstration data and a small set of illustrative remaining subjects. Verify planned subjects and prerequisites against the official curriculum of your program.</p></section>`;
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
  return `${sectionHead('Academic records', 'A consolidated history of your recorded subjects, grades, and academic standing.', `<button class="btn btn-primary" data-action="download-record">${ic('download')} Export academic record</button>`)}<div class="stats-grid">${statBlock('Recorded subjects', all.length, 'Across available semesters')}${statBlock('Cumulative grade point average', stats.gpa.toFixed(2), 'Based on recorded grades')}${statBlock('Units earned', stats.earned, `of ${PROGRAM_UNITS} program units`)}${statBlock('Semesters recorded', student.semesters.length, 'Academic semesters on file')}</div><section class="panel"><div class="panel-heading"><div><h2>Subject records</h2></div><span class="fine-print">Demonstration data</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Semester</th><th>Units</th><th>Grade point</th><th>Percentage</th><th>Standing</th></tr></thead><tbody>${rows}</tbody></table></div><div class="notice-box"><b>Record status</b><p>This is a locally stored demonstration record. It is not an official transcript or a certified academic document of the Polytechnic University of the Philippines.</p></div></section>`;
}
function renderClasses() {
  const classes = model.classes.filter(c => c.teacherId === userId);
  const cards = classes.map(c => {
    const rows = classRows(c);
    const average = averagePercent(rows) ?? 0;
    const concerns = rows.filter(r => ['risk', 'failed'].includes(r.standing)).length;
    return `<article class="class-card"><div class="class-card-top"><span class="class-code">${esc(c.code)}</span><span class="term-label">${esc(c.semester)}</span></div><h2>${esc(c.title)}</h2><p>${esc(c.section)} · ${esc(c.schedule || 'Schedule not recorded')} · ${esc(c.room || '')}</p><div class="class-metrics"><div><strong>${rows.length}</strong><small>Students</small></div><div><strong>${average.toFixed(1)}%</strong><small>Class average</small></div><div><strong>${concerns}</strong><small>Requiring attention</small></div></div><div class="class-card-actions"><button class="btn btn-small" data-action="open-class" data-id="${c.id}">Open class record</button><button class="btn btn-small btn-quiet" data-action="class-students" data-id="${c.id}">View students</button></div></article>`;
  }).join('');
  return `${sectionHead('Assigned classes', 'Review your class assignments and open the class record or student list for each class.')}<div class="section-subhead"><div><h2>Current class assignments</h2></div><span class="fine-print">${plural(classes.length, 'class', 'classes')}</span></div><div class="class-card-grid">${cards || emptyState('No assigned classes', 'Class assignments will appear here once they are recorded.')}</div>`;
}
function gradeCell(classRecord, studentId, assessmentIndex, score) {
  const assessment = classRecord.assessments[assessmentIndex];
  const stateClass = score === null || score === undefined || score === '' ? 'missing-cell' : Number(score) < Number(model.thresholds.failingPercent) ? 'low-cell' : '';
  return `<td class="grade-cell-wrap"><input class="grade-cell ${stateClass}" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${score ?? ''}" placeholder="—" aria-label="${esc(studentName(studentId))}, ${esc(assessmentLabel(assessment))}" data-grade-student="${studentId}" data-grade-index="${assessmentIndex}" data-class-id="${classRecord.id}" title="Enter a score from 0 to 100"></td>`;
}
function renderGradebook() {
  const classes = model.classes.filter(c => c.teacherId === userId);
  const classRecord = activeClass();
  if (!classRecord) return emptyState('No class record available', 'A class assignment is required to view and encode grades.');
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
  const attention = all.filter(r => ['risk', 'failed'].includes(r.standing)).length;
  const header = classRecord.assessments.map(assessment => `<th class="assessment-head"><span>${esc(assessment.name)}</span><small>${esc(assessment.category)} · ${assessment.weight}%</small></th>`).join('');
  const body = rows.map(row => {
    const grades = classRecord.grades[row.student.id] || [];
    const cells = classRecord.assessments.map((a, index) => gradeCell(classRecord, row.student.id, index, grades[index])).join('');
    const final = row.percent === null ? '<span class="grade-incomplete">Incomplete</span>' : `<b>${row.percent.toFixed(1)}%</b>`;
    return `<tr><td class="student-sticky"><button class="student-cell-link" data-action="student-detail" data-id="${row.student.id}"><b>${esc(fullName(row.student))}</b><small>${esc(row.student.studentNo)}</small></button></td>${cells}<td class="final-cell">${final}</td><td>${row.grade ? row.grade.gradePoint.toFixed(2) : '—'}</td><td>${pill(row.standing)}</td></tr>`;
  }).join('');
  const weightWarning = weights !== 100 ? `<div class="notice-box warning-box"><b>Assessment weights total ${weights}%</b><p>Weighted final grades are disabled until the assessment weights add up to exactly 100%.</p></div>` : '';
  const assessmentRows = classRecord.assessments.map((a, index) => `<div class="assessment-edit-row"><div><b>${esc(a.name)}</b><small>${esc(a.category)}</small></div><label>${esc(a.weight)}%<input name="weight-${index}" type="number" min="0" max="100" step="0.1" value="${a.weight}" required></label><button class="icon-button danger-text" type="button" data-action="remove-assessment" data-id="${a.id}" aria-label="Remove ${esc(a.name)} assessment">${ic('trash')}</button></div>`).join('');
  const importPreview = pendingImport ? renderImportPreview() : '';
  return `${sectionHead('Class record', 'Encode and review student scores for every assessment in the selected class.')}${weightWarning}${importPreview}<section class="panel gradebook-panel"><div class="panel-heading"><div><span class="eyebrow">CLASS RECORD</span><h2>${esc(classRecord.code)} · ${esc(classRecord.title)}</h2><small>${esc(classRecord.semester)} · ${esc(classRecord.teacherName)}</small></div><div class="toolbar-actions"><button class="btn btn-small btn-ghost" data-action="download-template">${ic('download')} Download template</button><button class="btn btn-small btn-quiet" data-action="export-gradebook">${ic('download')} Export class record</button><button class="btn btn-small btn-primary" data-action="choose-import">${ic('upload')} Import grades</button><input id="gradeImportFile" type="file" accept=".csv,.tsv,.xls,.xlsx,.pdf" hidden></div></div><div class="gradebook-summary" role="group" aria-label="Class summary"><span class="gb-stat"><small>Enrolled</small><strong>${all.length}</strong></span><span class="gb-stat"><small>Class average</small><strong>${average.toFixed(1)}%</strong><span>${plural(graded.length, 'student', 'students')} with complete grades</span></span><span class="gb-stat ${attention ? 'warning' : ''}"><small>At risk or failing</small><strong>${attention}</strong></span><span class="gb-stat ${weights === 100 ? '' : 'warning'}"><small>Assessment weight</small><strong>${weights}%</strong><span>${weights === 100 ? 'Balanced' : 'Requires adjustment'}</span></span><span class="save-state"><i></i> Saved to this browser</span></div><div class="gradebook-controls"><select id="gradeClassSelect" aria-label="Class">${classes.map(c => `<option value="${c.id}" ${c.id === classRecord.id ? 'selected' : ''}>${esc(c.code)} · ${esc(c.section)}</option>`).join('')}</select><input id="gradeSearch" type="search" value="${esc(params.gradeSearch)}" placeholder="Search by student name or student number" aria-label="Search the class roster"><select id="gradeFilter" aria-label="Filter students by standing"><option value="all" ${params.gradeFilter === 'all' ? 'selected' : ''}>All students</option><option value="attention" ${params.gradeFilter === 'attention' ? 'selected' : ''}>At risk or failing</option><option value="satisfactory" ${params.gradeFilter === 'satisfactory' ? 'selected' : ''}>Satisfactory</option><option value="incomplete" ${params.gradeFilter === 'incomplete' ? 'selected' : ''}>Incomplete</option></select><select id="gradeSort" aria-label="Sort students"><option value="name" ${params.gradeSort === 'name' ? 'selected' : ''}>Sort by name</option><option value="grade" ${params.gradeSort === 'grade' ? 'selected' : ''}>Sort by grade point</option><option value="percentage" ${params.gradeSort === 'percentage' ? 'selected' : ''}>Sort by percentage</option></select><button class="text-button" data-action="toggle-assessments">Manage assessment structure</button></div><div class="spreadsheet-wrap"><table class="gradebook-table"><thead><tr><th class="student-sticky">Student and student number</th>${header}<th>Final percentage</th><th>Grade point</th><th>Standing</th></tr></thead><tbody>${body || `<tr><td colspan="${classRecord.assessments.length + 4}">${emptyState('No students match the selected filters', 'Try a different student name, student number, or standing filter.')}</td></tr>`}</tbody></table></div><div class="spreadsheet-foot"><span>Enter scores from 0 to 100. Use the Tab or arrow keys to move between cells, or paste tab-separated cells from a spreadsheet.</span><span>${rows.length} of ${all.length} students shown</span></div></section><section class="panel assessment-manager" id="assessmentManager" hidden><div class="panel-heading"><div><h2>Assessment structure</h2></div><button class="text-button" data-action="toggle-assessments">Close ${ic('x')}</button></div><p class="fine-print">Assessment weights must total exactly 100%. Existing student scores remain attached to their assessment column.</p><form id="weightsForm"><div class="assessment-edit-list">${assessmentRows}</div><div class="row-end"><span id="weightTotal" class="weight-total">Total: ${weights}%</span><button class="btn btn-small" type="submit">Save assessment weights</button></div></form><form id="addAssessmentForm" class="add-assessment-form"><label>Assessment name<input name="name" required maxlength="40" placeholder="For example, Laboratory Activities"></label><label>Category<select name="category"><option>Quizzes</option><option>Activities</option><option>Projects</option><option>Examinations</option><option>Other</option></select></label><label>Weight (%)<input name="weight" type="number" min="0.1" max="100" step="0.1" value="10" required></label><button class="btn btn-small btn-quiet" type="submit">Add assessment</button></form></section><p class="fine-print">Demonstration only: class records and imports are saved in this browser. No institutional student information system, grading server, or official grade submission is connected.</p>`;
}
function renderStudents() {
  if (params.selectedStudentId) return renderStudentDetail(params.selectedStudentId);
  const classRecord = activeClass();
  const rows = classRows(classRecord).filter(row => !params.search || `${fullName(row.student)} ${row.student.studentNo}`.toLowerCase().includes(params.search.toLowerCase()));
  const body = rows.map(row => `<tr><td><button class="table-link" data-action="student-detail" data-id="${row.student.id}">${esc(fullName(row.student))}</button><span class="table-sub">${esc(row.student.studentNo)}</span></td><td>${row.percent?.toFixed(1) ?? '—'}%</td><td>${row.grade?.gradePoint.toFixed(2) ?? '—'}</td><td>${pill(row.standing)}</td></tr>`).join('');
  return `${sectionHead('Student monitoring', 'Review student performance in the selected class and identify students who may need academic support.')}<div class="section-toolbar"><label class="select-label">Class<select id="studentClassSelect">${model.classes.filter(c => c.teacherId === userId).map(c => `<option value="${c.id}" ${c.id === classRecord.id ? 'selected' : ''}>${esc(c.code)} · ${esc(c.section)}</option>`).join('')}</select></label><input id="studentSearch" type="search" value="${esc(params.search)}" placeholder="Search by student name or student number" aria-label="Search students"></div><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ENROLLMENT AND PERFORMANCE</span><h2>${esc(classRecord.code)} · ${esc(classRecord.section)}</h2></div><span class="fine-print">${plural(rows.length, 'student', 'students')}</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Current percentage</th><th>Grade point</th><th>Standing</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
}
function renderStudentDetail(id) {
  const student = studentById(id);
  const classRecord = model.classes.find(c => c.grades[id]);
  if (!student || !classRecord) return emptyState('Student record not found', 'The requested student could not be found in your class records.', '<button class="btn btn-small" data-action="back-students">Back to student list</button>');
  const percent = percentFor(classRecord, id);
  const grade = gradeOfPercent(percent);
  const semesters = student.semesters || [];
  const past = semesters.flatMap(s => s.subjects.map(subject => `<tr><td><b>${esc(subject.code)}</b><span class="table-sub">${esc(subject.title)}</span></td><td>${esc(s.label)}</td><td>${gradeOfPercent(subject.parts.reduce((sum, p) => sum + Number(p[1]) * Number(p[2] || 0) / 100, 0))?.gradePoint.toFixed(2) ?? '—'}</td></tr>`)).join('');
  const interventions = model.interventions.filter(i => i.studentId === id).map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Outcome: ${esc(i.outcome)}</small>` : ''}</div>${pill(i.status)}</div>`).join('') || '<p class="fine-print">No academic support plans have been recorded for this student.</p>';
  const academicAlerts = model.notifications.filter(n => n.recipientId === id && n.category === 'academic');
  const acknowledgement = academicAlerts.length ? academicAlerts.every(n => n.read) ? 'All academic alerts have been read' : `${plural(academicAlerts.filter(n => !n.read).length, 'academic alert', 'academic alerts')} not yet read` : 'No academic alerts recorded';
  const ackLevel = academicAlerts.length ? (academicAlerts.every(n => n.read) ? 'success' : 'warning') : 'neutral';
  const appointmentHistory = model.appointments.filter(a => a.studentId === id).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)).map(a => `<div class="intervention-row"><div><b>${esc(a.course)} consultation · ${fmtDate(a.date)}</b><small>${esc(a.time)} · ${esc(a.mode)}</small>${a.notes ? `<p>${esc(a.notes)}</p>` : ''}</div>${pill(a.status)}</div>`).join('') || '<p class="fine-print">No consultations have been recorded for this student.</p>';
  const appointmentButton = `<button class="btn btn-small" data-action="new-appointment-for" data-id="${id}">Schedule consultation</button>`;
  return `${sectionHead('Student profile', 'Review academic performance, record history, and advising needs.', `<button class="btn btn-quiet" data-action="back-students">${ic('arrow-left')} Back to student list</button>`)}<section class="panel student-profile-head"><span class="large-avatar">${initials(fullName(student))}</span><div><span class="eyebrow">STUDENT RECORD</span><h2>${esc(fullName(student))}</h2><p>${esc(student.studentNo)} · ${esc(student.course)} · ${esc(student.section)}</p><div class="profile-head-status"><span class="pill ${ackLevel}">${esc(acknowledgement)}</span></div></div><div class="profile-actions">${appointmentButton}</div></section><div class="stats-grid">${statBlock('Current subject', classRecord.code, classRecord.title)}${statBlock('Current percentage', percent === null ? '—' : `${percent.toFixed(1)}%`, 'Based on class assessments')}${statBlock('Grade point', grade?.gradePoint.toFixed(2) ?? '—', grade?.description || 'Incomplete')}${statBlock('Standing', statusMeta(standingFor(percent))[0], 'Based on current thresholds', standingFor(percent) === 'failed' ? 'danger' : standingFor(percent) === 'risk' ? 'warning' : '')}</div><div class="dashboard-columns"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CURRENT ASSESSMENTS</span><h2>${esc(classRecord.code)} · ${esc(classRecord.title)}</h2></div>${pill(standingFor(percent))}</div><div class="table-wrap"><table class="data-table"><thead><tr><th>Assessment</th><th>Weight</th><th>Score</th><th>Weighted score</th></tr></thead><tbody>${classRecord.assessments.map((a, index) => `<tr><td>${esc(a.name)}</td><td>${a.weight}%</td><td>${classRecord.grades[id]?.[index] ?? '—'}</td><td>${classRecord.grades[id]?.[index] == null ? '—' : (classRecord.grades[id][index] * a.weight / 100).toFixed(2)}</td></tr>`).join('')}</tbody></table></div><p class="fine-print">These scores also appear in the student's academic evaluation.</p></section><section class="panel"><div class="panel-heading"><div><h2>Academic support plans</h2></div></div>${interventions}</section></div><section class="panel"><div class="panel-heading"><div><h2>Advising consultations</h2></div></div><div class="intervention-list">${appointmentHistory}</div></section><section class="panel"><div class="panel-heading"><div><h2>Previous academic records</h2></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Subject</th><th>Semester</th><th>Grade point</th></tr></thead><tbody>${past || '<tr><td colspan="3">No previous academic records are available.</td></tr>'}</tbody></table></div></section>`;
}
function renderAppointments() {
  const appointments = myAppointments().slice().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const personOptions = isStudent() ? '<option value="TCH-0001">Prof. Maria Reyes</option>' : model.students.filter(s => activeClass().grades[s.id]).map(s => `<option value="${s.id}">${esc(fullName(s))} · ${esc(s.studentNo)}</option>`).join('');
  const appointmentRows = appointments.map(appointmentCard).join('') || emptyState('No appointments recorded', 'Request or schedule a consultation to begin an advising record.');
  return `${sectionHead('Advising appointments', 'Request, schedule, and review advising consultations. Requests, decisions, and consultation records are shared between students and faculty.')}<div class="office-hours-strip"><span class="office-hours-icon">${ic('clock')}</span><div><b>Faculty consultation hours</b><small>${esc(availabilityText())} · 30-minute consultation slots</small></div>${isTeacher() ? '<span class="fine-print">Update these hours under consultation availability.</span>' : '<span class="pill success">Available for requests</span>'}</div><div class="appointment-layout"><section class="panel appointment-create"><div class="panel-heading"><div><h2>${isStudent() ? 'Request an appointment' : 'Schedule a consultation'}</h2></div></div><form id="appointmentForm"><label>${isStudent() ? 'Faculty adviser' : 'Student'}<select name="otherId" required>${personOptions}</select></label><label>Subject<select name="course">${subjectOptions(isStudent() ? currentStudent().id : model.students.find(s => activeClass().grades[s.id])?.id)}</select></label><div class="form-grid"><label>Date<input name="date" type="date" min="${localDateString()}" required></label><label>Time<input name="time" type="time" min="${model.availability.start}" step="1800" required></label></div><label>Consultation method<select name="mode"><option>On campus</option><option>Online</option></select></label><label>Location or meeting details<input name="location" maxlength="100" placeholder="Room number or online meeting details"></label><label>Reason for consultation<textarea name="reason" rows="3" maxlength="500" required placeholder="Briefly describe the purpose of the consultation"></textarea></label><button class="btn btn-primary" type="submit">Send appointment request</button><p class="fine-print">The other participant will see this request and receive an in-app notification. This demonstration does not send email or text messages.</p></form></section><section class="panel appointments-panel"><div class="panel-heading"><div><h2>Appointment history</h2></div><span class="fine-print">${plural(appointments.length, 'record', 'records')}</span></div><div class="appointment-list">${appointmentRows}</div></section></div>${isTeacher() ? `<section class="panel availability-panel"><div class="panel-heading"><div><h2>Manage consultation availability</h2></div></div><form id="availabilityForm" class="availability-form"><div class="availability-days"><span>Available days</span>${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((day, index) => `<label><input type="checkbox" name="day" value="${index}" ${model.availability.days.includes(index) ? 'checked' : ''}>${day.slice(0, 3)}</label>`).join('')}</div><div class="form-grid availability-times"><label>Start time<input type="time" name="start" value="${model.availability.start}" required></label><label>End time<input type="time" name="end" value="${model.availability.end}" required></label></div><button class="btn" type="submit">Save consultation availability</button></form></section>` : ''}`;
}
function renderAdvising() {
  const concerns = model.classes.filter(c => c.teacherId === userId).flatMap(c => classRows(c).filter(row => ['risk', 'failed'].includes(row.standing)).map(row => ({ ...row, course: c.code })));
  const interventions = model.interventions.map(i => `<div class="intervention-row"><div><b>${esc(i.title)}</b><small>${esc(studentName(i.studentId))} · ${esc(i.course)} · Due ${fmtDate(i.dueDate)}</small><p>${esc(i.description)}</p>${i.outcome ? `<small>Outcome: ${esc(i.outcome)}</small>` : ''}<details class="outcome-editor"><summary>Record progress or outcome</summary><form class="outcome-form" data-form="intervention-outcome" data-id="${i.id}"><textarea name="outcome" rows="2" maxlength="500" placeholder="Record progress, result, or remaining concern">${esc(i.outcome || '')}</textarea><button class="btn btn-small btn-quiet" type="submit">Save outcome</button></form></details></div><div class="intervention-actions">${pill(i.status)}<select data-intervention-status="${i.id}" aria-label="Update support plan status"><option value="planned" ${i.status === 'planned' ? 'selected' : ''}>Planned</option><option value="in-progress" ${i.status === 'in-progress' ? 'selected' : ''}>In progress</option><option value="completed" ${i.status === 'completed' ? 'selected' : ''}>Completed</option></select></div></div>`).join('') || emptyState('No academic support plans', 'Create an academic support plan for a student who needs assistance.');
  return `${sectionHead('Advising and support plans', 'Review students requiring attention, schedule advising consultations, and document academic support plans.')}<div class="dashboard-columns"><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>Students requiring attention</h2></div><span class="fine-print">${plural(concerns.length, 'student', 'students')} requiring attention</span></div><div class="attention-list">${concerns.map(row => `<div class="attention-row"><span class="avatar small-avatar">${initials(fullName(row.student))}</span><div><button class="table-link" data-action="student-detail" data-id="${row.student.id}">${esc(fullName(row.student))}</button><small>${esc(row.course)} · ${row.percent?.toFixed(1) ?? '—'}%</small></div>${pill(row.standing)}<button class="text-button" data-action="new-appointment-for" data-id="${row.student.id}">Schedule consultation ${ic('arrow-right')}</button></div>`).join('') || emptyState('No students requiring attention', 'Students who meet the configured academic alert thresholds will appear here.')}</div></section><section class="panel"><div class="panel-heading"><div><h2>Support plan tracker</h2></div><span class="fine-print">${plural(model.interventions.length, 'plan', 'plans')}</span></div><div class="intervention-list">${interventions}</div></section></div><div class="bento-col"><section class="panel"><div class="panel-heading"><div><h2>New academic support plan</h2></div></div><form id="interventionForm"><label>Student<select name="studentId" required>${model.students.filter(s => activeClass().grades[s.id]).map(s => `<option value="${s.id}">${esc(fullName(s))}</option>`).join('')}</select></label><label>Subject<input name="course" value="${esc(activeClass().code)}" required></label><label>Support plan title<input name="title" maxlength="100" required placeholder="For example, weekly writing consultations"></label><label>Recommended action<textarea name="description" rows="3" required placeholder="Describe the academic support activities to be completed"></textarea></label><label>Target date<input type="date" name="dueDate" min="${localDateString()}" required></label><button class="btn btn-primary" type="submit">Create support plan</button></form></section></div></div><section class="panel threshold-panel"><div class="panel-heading"><div><h2>Academic alert thresholds</h2></div></div><form id="thresholdForm" class="threshold-form"><label>Minimum passing percentage<input type="number" name="failingPercent" min="50" max="90" step="0.1" value="${model.thresholds.failingPercent}" required></label><label>At-risk grade point threshold<select name="atRiskGradePoint"><option value="2.5" ${Number(model.thresholds.atRiskGradePoint) === 2.5 ? 'selected' : ''}>2.50 and above</option><option value="2.75" ${Number(model.thresholds.atRiskGradePoint) === 2.75 ? 'selected' : ''}>2.75 and above</option><option value="3" ${Number(model.thresholds.atRiskGradePoint) === 3 ? 'selected' : ''}>3.00 and above</option></select></label><button class="btn btn-small" type="submit">Save thresholds</button><p class="fine-print">Saving new thresholds recalculates student standings and sends in-app notifications when a student's standing changes.</p></form></section><section class="panel"><div class="panel-heading"><div><h2>Completed consultations</h2></div></div><div class="appointment-list">${myAppointments().filter(a => a.status === 'completed').map(appointmentCard).join('') || emptyState('No completed consultations', 'Consultation notes and recommendations will appear here after a consultation is completed.')}</div></section>`;
}
function renderAlerts() {
  const notifications = myNotifications().filter(n => params.alertFilter === 'all' || (params.alertFilter === 'unread' && !n.read) || n.category === params.alertFilter);
  const rows = notifications.map(n => `<article class="notification-row ${n.read ? 'is-read' : 'unread'}"><span class="notification-symbol ${n.level}">${ic(n.category === 'academic' ? (n.level === 'success' ? 'check-circle' : 'alert') : n.category === 'appointment' ? 'appointments' : 'info')}</span><div class="notification-copy"><div class="notification-top"><span class="eyebrow">${esc(n.category)}</span><time>${fmtDateTime(n.createdAt)}</time></div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p>${n.related ? `<small>Related subject: ${esc(n.related)}</small>` : ''}</div>${n.read ? '<span class="read-label">Read</span>' : `<button class="text-button" data-action="mark-read" data-id="${n.id}">Mark as read</button>`}</article>`).join('');
  return `<div class="page-narrow">${sectionHead('Notifications', 'Review academic alerts, appointment updates, and record notices addressed to your account.', unreadCount() ? '<button class="btn btn-quiet" data-action="mark-all-read">Mark all as read</button>' : '')}<div class="filter-tabs"><button class="tab ${params.alertFilter === 'all' ? 'active' : ''}" data-action="alert-filter" data-filter="all">All</button><button class="tab ${params.alertFilter === 'unread' ? 'active' : ''}" data-action="alert-filter" data-filter="unread">Unread (${unreadCount()})</button><button class="tab ${params.alertFilter === 'academic' ? 'active' : ''}" data-action="alert-filter" data-filter="academic">Academic</button><button class="tab ${params.alertFilter === 'appointment' ? 'active' : ''}" data-action="alert-filter" data-filter="appointment">Appointments</button></div><section class="panel notification-panel">${rows || emptyState('No notifications to display', 'Notifications matching the selected filter will appear here.')}</section></div>`;
}
function renderProfile() {
  const person = currentUser();
  const fields = isStudent() ? [
    ['first', 'First name'], ['middle', 'Middle name'], ['last', 'Last name'], ['email', 'Email address'], ['mobile', 'Mobile number'], ['dob', 'Date of birth', 'date'], ['address', 'Address']
  ] : [['first', 'First name'], ['last', 'Last name'], ['email', 'Email address'], ['department', 'Department']];
  const view = params.profileEditing ? fields.map(([key, label, type]) => `<label>${label}<input name="${key}" type="${type || 'text'}" value="${esc(person[key] || '')}" ${['first', 'last', 'email'].includes(key) ? 'required' : ''}></label>`).join('') : fields.map(([key, label]) => `<div class="profile-detail"><dt>${label}</dt><dd>${esc(person[key] || '—')}</dd></div>`).join('');
  const localDataPanel = `<section class="panel local-data-panel"><div class="panel-heading"><div><h2>Local workspace data</h2></div></div><p class="fine-print">SINTALA is currently running in local demonstration mode. Academic records, appointment histories, academic support plans, and notifications are stored in this browser.</p><div class="row-actions"><button class="btn btn-small btn-quiet" data-action="export-backup">Export workspace backup</button><button class="btn btn-small btn-quiet" data-action="choose-restore">Restore workspace backup</button><input id="backupImportFile" type="file" accept=".json,application/json" hidden><button class="btn btn-small btn-danger-quiet" data-action="reset-demo">Reset demonstration data</button></div><p class="fine-print">A restored backup replaces the current local workspace after it has been validated. Export a new backup first if you may need to recover the current data.</p></section>`;
  return `${sectionHead('Profile and settings', 'Manage your personal information and local demonstration account.')}<div class="profile-layout"><div class="bento-col"><section class="panel"><div class="profile-identity"><span class="large-avatar">${initials(fullName(person))}</span><div><h2>${esc(fullName(person))}</h2><p>${isStudent() ? `${esc(person.studentNo)} · ${esc(person.course)}` : 'Faculty · Polytechnic University of the Philippines'}</p></div><span class="account-role">${isStudent() ? 'STUDENT' : 'FACULTY'}</span></div><div class="profile-toolbar"><span class="eyebrow">PERSONAL INFORMATION</span><div class="profile-tools"><button class="btn btn-small ${params.profileEditing ? 'btn-ghost' : 'btn-quiet'}" data-action="toggle-profile-edit">${params.profileEditing ? 'Cancel editing' : 'Edit profile'}</button><button class="btn btn-small btn-ghost mobile-only" data-action="logout" type="button">${ic('logout')} Sign out</button></div></div>${params.profileEditing ? `<form id="profileForm" class="profile-form">${view}<button class="btn btn-primary" type="submit">Save profile</button></form>` : `<dl class="profile-details">${view}${isStudent() ? `<div class="profile-detail"><dt>Student number</dt><dd>${esc(person.studentNo)}</dd></div><div class="profile-detail"><dt>Program</dt><dd>${esc(person.course)}</dd></div><div class="profile-detail"><dt>Year level and section</dt><dd>${esc(person.year)} · ${esc(person.section)}</dd></div><div class="profile-detail"><dt>Academic adviser</dt><dd>${esc(person.adviser)}</dd></div>` : ''}</dl>`}</section></div><div class="bento-col"><section class="panel security-panel"><div class="panel-heading"><div><h2>Change demonstration password</h2></div></div><form id="passwordForm"><label>Current password<input type="password" name="oldPassword" required autocomplete="current-password"></label><label>New password<input type="password" name="newPassword" minlength="8" required autocomplete="new-password"></label><label>Confirm new password<input type="password" name="confirmPassword" minlength="8" required autocomplete="new-password"></label><p class="msg" id="passwordMessage">${esc(params.passwordMessage)}</p><button class="btn btn-primary" type="submit">Update password</button></form><div class="notice-box"><b>Demonstration account notice</b><p>Password changes are stored in this browser only and do not provide production-level authentication or account security.</p></div></section>${localDataPanel}</div></div>`;
}
function render() {
  app.classList.remove('view-enter');
  pageNav();
  const pageEntry = (isStudent() ? studentPages : teacherPages).find(entry => entry[0] === params.page);
  document.title = `${pageEntry ? pageEntry[1] : params.page} | SINTALA`;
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
  persist(quiet ? '' : 'Grade saved and student academic record updated');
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
  if (appointment.reason.length < 8) throw new Error('Provide more detail about the reason for the consultation (at least 8 characters).');
  model.appointments.push(appointment);
  notifyAppointment(appointment, 'New appointment request', `${isStudent() ? fullName(targetStudent) : 'Prof. Maria Reyes'} requested a consultation for ${appointment.course} on ${fmtDate(date)} at ${time}.`);
  addActivity(`Appointment requested for ${fullName(targetStudent)} · ${appointment.course}`);
  persist('Appointment request sent');
  render();
}
function saveReschedule(form) {
  const appointment = model.appointments.find(a => a.id === form.dataset.id);
  if (!appointment || appointment.status !== 'confirmed' || appointment.proposedSchedule?.status === 'pending' || (isStudent() && appointment.studentId !== userId) || (isTeacher() && appointment.teacherId !== userId)) throw new Error('Only a confirmed appointment without a pending schedule proposal can be rescheduled.');
  const data = new FormData(form);
  const date = String(data.get('date') || ''), time = String(data.get('time') || '');
  if (!isFutureDateTime(date, time)) throw new Error('Choose a future date and time.');
  if (date === appointment.date && time === appointment.time) throw new Error('Choose a schedule different from the currently confirmed appointment.');
  checkSlot(date, time, appointment.teacherId, appointment.id);
  appointment.proposedSchedule = { date, time, initiatedBy: role, status: 'pending', createdAt: new Date().toISOString() };
  appointment.updatedAt = new Date().toISOString();
  notifyAppointment(appointment, 'Schedule change proposed', `${isStudent() ? fullName(currentStudent()) : 'Prof. Maria Reyes'} proposed ${fmtDate(date)} at ${time} for the ${appointment.course} consultation. The confirmed appointment remains scheduled as planned until the proposal is accepted.`);
  addActivity(`Appointment ${appointment.id} schedule change proposed`);
  persist('Proposed schedule sent');
  render();
}
function respondToReschedule(id, response) {
  const appointment = model.appointments.find(a => a.id === id);
  const proposal = appointment?.proposedSchedule;
  if (!appointment || appointment.status !== 'confirmed' || proposal?.status !== 'pending') throw new Error('This proposed schedule is no longer available.');
  const isInitiator = proposal.initiatedBy === role;
  if (response === 'withdraw') {
    if (!isInitiator) throw new Error('Only the participant who proposed the change can withdraw it.');
  } else if (response === 'accept' || response === 'decline') {
    if (isInitiator) throw new Error('The other participant must respond to this proposed schedule.');
    if (response === 'accept') {
      if (!isFutureDateTime(proposal.date, proposal.time)) throw new Error('The proposed time has passed. Ask the other participant to propose a new schedule.');
      checkSlot(proposal.date, proposal.time, appointment.teacherId, appointment.id);
      appointment.date = proposal.date;
      appointment.time = proposal.time;
    }
  } else return;
  delete appointment.proposedSchedule;
  appointment.updatedAt = new Date().toISOString();
  const summary = response === 'accept' ? `The consultation has been rescheduled to ${fmtDate(appointment.date)} at ${appointment.time}.` : response === 'decline' ? 'The proposed schedule was declined. The confirmed appointment remains unchanged.' : 'The proposed schedule was withdrawn. The confirmed appointment remains unchanged.';
  const label = response === 'accept' ? 'Schedule change accepted' : response === 'decline' ? 'Schedule change declined' : 'Schedule change withdrawn';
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
  if (!start || !end || !TIME_PATTERN.test(start) || !TIME_PATTERN.test(end) || start >= end) throw new Error('Enter valid consultation hours with an end time later than the start time.');
  if (toMinutes(end) - toMinutes(start) < 30) throw new Error('Consultation hours must allow at least one 30-minute consultation slot.');
  const activeAppointments = model.appointments.filter(a => a.teacherId === userId && ['pending', 'confirmed'].includes(a.status));
  const outsideSchedule = activeAppointments.some(a => { const day = new Date(`${a.date}T00:00:00`).getDay(); return !days.includes(day) || a.time < start || a.time >= end; });
  if (outsideSchedule) throw new Error('The new consultation hours would exclude an existing pending or confirmed appointment. Reschedule those appointments first.');
  model.availability = { teacherId: userId, days: [...new Set(days)].sort(), start, end, slotMinutes: 30 };
  model.students.filter(s => activeClass().grades[s.id]).forEach(student => addNotification(student.id, 'Faculty consultation hours updated', `The consultation hours of Prof. Maria Reyes are now ${availabilityText()}. You may request an appointment during these hours.`, 'appointment', 'info'));
  addActivity(`Faculty consultation hours updated: ${availabilityText()}`);
  persist('Consultation availability saved');
  render();
}
function createIntervention(form) {
  const data = new FormData(form);
  const student = studentById(String(data.get('studentId')));
  if (!student) throw new Error('Select a student enrolled in your class.');
  const item = { id: makeId('INT'), studentId: student.id, course: String(data.get('course')).trim(), title: String(data.get('title')).trim(), description: String(data.get('description')).trim(), dueDate: String(data.get('dueDate')), status: 'planned', owner: 'Prof. Maria Reyes', createdAt: new Date().toISOString(), outcome: '' };
  if (item.description.length < 10) throw new Error('Provide a more specific recommended action (at least 10 characters).');
  model.interventions.unshift(item);
  addNotification(student.id, 'Academic support plan created', `${item.title}: ${item.description}`, 'academic', 'warning', item.course);
  addActivity(`Academic support plan created for ${fullName(student)}`);
  persist('Academic support plan created');
  render();
}
function saveThresholds(form) {
  if (!isTeacher()) throw new Error('Only faculty members can change academic alert thresholds.');
  const data = new FormData(form);
  const failingPercent = Number(data.get('failingPercent'));
  const atRiskGradePoint = Number(data.get('atRiskGradePoint'));
  if (!Number.isFinite(failingPercent) || failingPercent < 50 || failingPercent > 90) throw new Error('Minimum passing percentage must be between 50 and 90.');
  if (![2.5, 2.75, 3].includes(atRiskGradePoint)) throw new Error('Choose a supported at-risk grade point threshold.');
  const before = {};
  model.classes.filter(c => c.teacherId === userId).forEach(c => Object.keys(c.grades).forEach(studentId => { before[`${c.id}|${studentId}`] = standingFor(percentFor(c, studentId)); }));
  model.thresholds.failingPercent = failingPercent;
  model.thresholds.atRiskGradePoint = atRiskGradePoint;
  model.classes.filter(c => c.teacherId === userId).forEach(c => Object.keys(c.grades).forEach(studentId => { checkGradeTransition(c, studentId, before[`${c.id}|${studentId}`], false); }));
  addActivity(`Academic alert thresholds updated (minimum passing percentage ${failingPercent}%, at-risk grade point ${atRiskGradePoint.toFixed(2)})`);
  persist('Academic alert thresholds saved');
  render();
}
function saveConsultation(form) {
  const appointment = model.appointments.find(a => a.id === form.dataset.id);
  if (!isTeacher() || !appointment || appointment.teacherId !== userId || appointment.status !== 'confirmed') throw new Error('Only the assigned faculty member can complete a confirmed consultation.');
  const data = new FormData(form);
  const notes = String(data.get('notes') || '').trim();
  const recommendation = String(data.get('recommendation') || '').trim();
  if (notes.length < 5 && recommendation.length < 5) throw new Error('Record a consultation note or a follow-up recommendation before completing the consultation.');
  appointment.notes = notes;
  appointment.recommendation = recommendation;
  delete appointment.proposedSchedule;
  appointment.status = 'completed';
  appointment.completedAt = new Date().toISOString();
  notifyAppointment(appointment, 'Consultation record completed', `The consultation record for ${appointment.course} is now available.`, 'appointment');
  addNotification(appointment.studentId, 'Advising follow-up recorded', recommendation || notes, 'academic', 'info', appointment.course);
  addActivity(`Consultation completed for ${studentName(appointment.studentId)}`);
  persist('Consultation completed and notes saved');
  render();
}
function addAssessment(form) {
  const data = new FormData(form);
  const classRecord = activeClass();
  const weight = Number(data.get('weight'));
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 100) throw new Error('Assessment weight must be between 0.1 and 100.');
  if (classRecord.assessments.some(a => a.name.toLowerCase() === String(data.get('name')).trim().toLowerCase())) throw new Error('An assessment with that name already exists.');
  const oldTotal = classRecord.assessments.reduce((sum, a) => sum + Number(a.weight), 0);
  if (oldTotal !== 100) throw new Error('Adjust the existing assessment weights to total 100% before adding another assessment.');
  const previousStandings = standingsByStudent(classRecord);
  if (!classRecord.assessments.length) throw new Error('An assessment structure must exist before another assessment can be added.');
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
  persist('Assessment added and weights rebalanced');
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
  Object.keys(classRecord.grades).forEach(studentId => { checkGradeTransition(classRecord, studentId, previousStandings[studentId], false); });
  addActivity(`Assessment weights updated for ${classRecord.code}`);
  persist('Assessment weights saved');
  params.assessmentManagerOpen = true;
  render();
}
function removeAssessment(id) {
  const c = activeClass();
  const previousStandings = standingsByStudent(c);
  if (c.assessments.length <= 2) { toast('A class record must retain at least two assessments.', 'error'); return; }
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
  if (!isTeacher()) throw new Error('Only faculty members can update support plan outcomes.');
  const item = model.interventions.find(i => i.id === form.dataset.id);
  if (!item) throw new Error('The support plan could not be found.');
  const data = new FormData(form);
  const outcome = String(data.get('outcome') || '').trim();
  if (outcome.length < 5) throw new Error('Enter a progress note or outcome of at least 5 characters before saving.');
  item.outcome = outcome;
  item.updatedAt = new Date().toISOString();
  addNotification(item.studentId, 'Academic support plan updated', `${item.title}: ${outcome}`, 'academic', 'info', item.course);
  addActivity(`Support plan outcome recorded for ${studentName(item.studentId)}`);
  persist('Support plan outcome saved');
  render();
}
function updateIntervention(id, status) {
  if (!isTeacher()) return;
  const item = model.interventions.find(i => i.id === id);
  if (!item || !['planned', 'in-progress', 'completed'].includes(status)) return;
  item.status = status;
  item.updatedAt = new Date().toISOString();
  addNotification(item.studentId, 'Academic support plan updated', `The status of “${item.title}” is now ${status.replace('-', ' ')}.`, 'academic', status === 'completed' ? 'success' : 'info', item.course);
  addActivity(`Support plan status updated: ${item.title} · ${status.replace('-', ' ')}`);
  persist('Support plan status updated');
  render();
}
function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"') {
      if (quoted && source[i + 1] === '"') { field += '"'; i++; } else quoted = !quoted;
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
  if (idIndex < 0 && nameIndex < 0) throw new Error('The file needs a Student ID or Student Name column. Download the template for the expected column headings.');
  if (!mappedIndexes.length) throw new Error('No assessment columns matched this class. Use the exact assessment names shown in the class record template.');
  if (new Set(mappedIndexes).size !== mappedIndexes.length) throw new Error('Assessment headings are ambiguous. Use the exact, unique assessment names from the class record template.');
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
    if (!student || !classRecord.grades[studentId]) issue = 'Student is not enrolled in this class'; else if (seen.has(studentId)) issue = 'Duplicate student row'; else seen.add(studentId);
    const grades = Array.isArray(row.grades) ? row.grades : [];
    const supplied = grades.map(value => value === undefined || value === null || value === '' ? undefined : Number(value));
    if (!issue && supplied.some(value => value !== undefined && (!Number.isFinite(value) || value < 0 || value > 100))) issue = 'One or more scores are outside the range of 0 to 100';
    if (!issue && !supplied.some(value => value !== undefined)) issue = 'No score values found';
    return { studentId, studentName: student ? fullName(student) : (row.rawName || row.rawId || 'Unmatched record'), grades: supplied, issue };
  });
  const valid = staged.filter(row => !row.issue);
  const updates = valid.reduce((sum, row) => sum + row.grades.filter(value => value !== undefined).length, 0);
  if (!staged.length) throw new Error('No student rows were found in this file.');
  if (!updates) throw new Error('No valid grades were found. Check the student numbers, assessment headings, and score ranges.');
  pendingImport = { fileName, rows: staged, validRows: valid.length, updateCount: updates, skippedRows: staged.length - valid.length, classId: classRecord.id };
  render();
  toast(`${plural(valid.length, 'row', 'rows')} ready for review. No grades have been changed yet.`, 'success');
}
function renderImportPreview() {
  const classRecord = activeClass();
  const previewRows = pendingImport.rows.map(row => {
    const scoreSummary = row.grades.map((value, index) => value === undefined ? '' : `${esc(classRecord.assessments[index]?.name || `Assessment ${index + 1}`)}: ${esc(value)}`).filter(Boolean).join('<br>') || '—';
    return `<tr><td>${esc(row.studentName)}</td><td>${scoreSummary}</td><td>${row.issue ? '<span class="pill warning">Review</span>' : '<span class="pill success">Ready</span>'}</td><td>${esc(row.issue || 'Ready to import')}</td></tr>`;
  }).join('');
  return `<section class="panel import-preview" aria-labelledby="importPreviewTitle"><div class="panel-heading"><div><span class="eyebrow">IMPORT REVIEW</span><h2 id="importPreviewTitle">${esc(pendingImport.fileName)}</h2></div><span class="pill ${pendingImport.skippedRows ? 'warning' : 'success'}">${pendingImport.validRows} ready</span></div><p>${plural(pendingImport.updateCount, 'score', 'scores')} will be updated for ${plural(pendingImport.validRows, 'student row', 'student rows')}. ${plural(pendingImport.skippedRows, 'row', 'rows')} will be skipped. Blank cells leave existing scores unchanged. No grades have been changed yet.</p><div class="table-wrap"><table class="data-table import-preview-table"><thead><tr><th>Student</th><th>Scores to update</th><th>Status</th><th>Details</th></tr></thead><tbody>${previewRows}</tbody></table></div><div class="row-actions"><button class="btn btn-small btn-primary" data-action="apply-import">Apply ${plural(pendingImport.updateCount, 'score update', 'score updates')}</button><button class="btn btn-small btn-ghost" data-action="cancel-import">Cancel import</button></div></section>`;
}
function applyImportRows(rows) {
  const classRecord = activeClass();
  let updates = 0;
  rows.forEach(row => {
    const before = standingFor(percentFor(classRecord, row.studentId));
    row.grades.forEach((score, index) => { if (score === undefined) return; classRecord.grades[row.studentId][index] = score; updates++; });
    checkGradeTransition(classRecord, row.studentId, before, false);
    syncStudentRecord(classRecord, row.studentId);
  });
  addActivity(`Imported ${plural(updates, 'grade', 'grades')} into ${classRecord.code}`);
  pendingImport = null;
  persist(`${plural(updates, 'grade', 'grades')} imported`);
  render();
}
function confirmImport() {
  if (!pendingImport) return;
  if (pendingImport.classId !== activeClass()?.id) throw new Error('The selected class has changed. Review the import again before applying it.');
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
    script.onload = resolve; script.onerror = () => reject(new Error('The Excel file reader could not be loaded. Check your internet connection or import a comma-separated values (CSV) file.'));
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
      content.items.forEach(item => { const y = Math.round(item.transform[5] / 3) * 3; if (!grouped.has(y)) grouped.set(y, []); grouped.get(y).push({ x: item.transform[4], text: item.str }); });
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
  if (!matches.length) throw new Error('The PDF text could not be matched to the class roster. Use a searchable PDF containing student numbers and assessment scores, or import a comma-separated values (CSV) or Excel file.');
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
    } else if (ext === 'pdf') rows = await readPDF(file); else throw new Error('Choose a comma-separated values (CSV), tab-separated values (TSV), Excel, or PDF file.');
    if (!rows.length) throw new Error('No student rows were found in this file.');
    stageImportRows(rows, file.name);
  } catch (error) { toast(error.message || 'The file could not be imported.', 'error'); }
  finally { const input = document.getElementById('gradeImportFile'); if (input) input.value = ''; }
}
function csvEscape(value) { let text = String(value ?? ''); if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`; return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; }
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
  toast(template ? 'Grade template downloaded' : 'Class record exported');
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
    if (!window.confirm('Restore this SINTALA backup? The current local workspace will be replaced. Export a backup of the current data first if you may need it.')) return;
    store.importJSON(parsed);
    toast('Workspace backup restored', 'success');
    window.location.reload();
  } catch (error) { toast(error.message || 'The backup could not be restored.', 'error'); } finally { const input = document.getElementById('backupImportFile'); if (input) input.value = ''; }
}
let searchHits = [];
let searchActive = -1;
const searchTypeLabels = { subject: 'Subject', class: 'Class', student: 'Student', notification: 'Notification', appointment: 'Appointment' };
function buildSearchIndex() {
  const items = [];
  const snippet = text => { const value = String(text || ''); return value.length > 80 ? `${value.slice(0, 77)}...` : value; };
  if (isStudent()) {
    myStudentSemesters().forEach(semester => semester.subjects.forEach(subject => items.push({ type: 'subject', title: `${subject.code} · ${subject.title}`, hint: [semester.short, subject.instructor].filter(Boolean).join(' · '), text: `${subject.code} ${subject.title} ${subject.instructor || ''} ${semester.short}`, open: () => { params.semesterId = semester.id; setPage('Evaluation'); } })));
  } else {
    const classes = model.classes.filter(c => c.teacherId === userId);
    classes.forEach(c => items.push({ type: 'class', title: `${c.code} · ${c.title}`, hint: [c.section, c.schedule].filter(Boolean).join(' · '), text: `${c.code} ${c.title} ${c.section || ''}`, open: () => { params.classId = c.id; model.settings.classId = c.id; setPage('Gradebook'); } }));
    new Set(classes.flatMap(c => Object.keys(c.grades))).forEach(id => { const student = studentById(id); if (student) items.push({ type: 'student', title: fullName(student), hint: [student.studentNo, student.section].filter(Boolean).join(' · '), text: `${fullName(student)} ${student.studentNo || ''}`, open: () => { setPage('Students'); params.selectedStudentId = id; render(); } }); });
  }
  myNotifications().forEach(n => items.push({ type: 'notification', title: n.title, hint: snippet(n.message), text: `${n.title} ${n.message}`, open: () => setPage('Alerts') }));
  myAppointments().forEach(a => {
    const other = isStudent() ? model.teachers.find(t => t.id === a.teacherId)?.name : studentName(a.studentId);
    items.push({ type: 'appointment', title: `${a.course || 'Advising'} consultation · ${a.date}`, hint: [other, snippet(a.reason)].filter(Boolean).join(' · '), text: `${a.course || ''} ${a.reason || ''} ${other || ''} ${a.date}`, open: () => setPage('Appointments') });
  });
  return items;
}
function renderSearchResults(query) {
  const box = document.getElementById('searchResults');
  if (!box) return;
  const q = query.trim().toLowerCase();
  if (!q) { closeSearchResults(); return; }
  searchHits = buildSearchIndex().filter(item => item.text.toLowerCase().includes(q)).slice(0, 8);
  box.innerHTML = searchHits.length ? searchHits.map((hit, index) => `<button type="button" class="search-result" id="search-opt-${index}" role="option" aria-selected="false" tabindex="-1" data-action="search-open" data-index="${index}"><span class="search-result-type">${searchTypeLabels[hit.type]}</span><span class="search-result-main"><b>${esc(hit.title)}</b><small>${esc(hit.hint)}</small></span></button>`).join('') : '<p class="search-empty">No matches in your workspace.</p>';
  box.hidden = false;
  setSearchActive(-1);
  const input = document.getElementById('globalSearch'); if (input) input.setAttribute('aria-expanded', 'true');
}
function setSearchActive(index) {
  const box = document.getElementById('searchResults'), input = document.getElementById('globalSearch');
  searchActive = index;
  if (!box) return;
  box.querySelectorAll('.search-result').forEach((el, i) => { el.classList.toggle('is-active', i === index); el.setAttribute('aria-selected', String(i === index)); if (i === index) el.scrollIntoView({ block: 'nearest' }); });
  if (input) { if (index >= 0) input.setAttribute('aria-activedescendant', `search-opt-${index}`); else input.removeAttribute('aria-activedescendant'); }
}
function closeSearchResults() { const box = document.getElementById('searchResults'); if (box) { box.hidden = true; box.innerHTML = ''; } searchHits = []; searchActive = -1; const input = document.getElementById('globalSearch'); if (input) { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); } }
function openSearchResult(index) { const hit = searchHits[index]; if (!hit) return; closeSearchResults(); hit.open(); }
(function initSearchShortcut() {
  const hint = document.getElementById('searchHint');
  if (hint) { hint.textContent = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K'; hint.hidden = false; }
  document.addEventListener('keydown', event => {
    const input = document.getElementById('globalSearch');
    if (!input) return;
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') { event.preventDefault(); input.focus(); input.select(); return; }
    if (event.target !== input) return;
    if (event.key === 'Escape') closeSearchResults();
    else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && searchHits.length) { event.preventDefault(); const n = searchHits.length; setSearchActive(event.key === 'ArrowDown' ? (searchActive + 1) % n : (searchActive <= 0 ? n - 1 : searchActive - 1)); }
    else if (event.key === 'Enter' && searchHits.length) { event.preventDefault(); openSearchResult(searchActive >= 0 ? searchActive : 0); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.search-box')) closeSearchResults(); });
})();
(function initMoreMenus() {
  const closeMenu = (menu, restoreFocus) => {
    if (!menu.hasAttribute('open') || menu.classList.contains('is-closing')) return;
    const done = () => { menu.classList.remove('is-closing'); menu.removeAttribute('open'); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) done(); else { menu.classList.add('is-closing'); setTimeout(done, 120); }
    if (restoreFocus) menu.querySelector('summary').focus();
  };
  const place = menu => {
    const panel = menu.querySelector('.more-menu-panel'); if (!panel) return;
    panel.classList.remove('drop-up', 'align-left');
    const trigger = menu.getBoundingClientRect(), box = panel.getBoundingClientRect(), vh = window.innerHeight;
    if (box.bottom > vh - 8 && trigger.top - 6 > box.height) panel.classList.add('drop-up');
    if (box.left < 8) panel.classList.add('align-left');
  };
  document.addEventListener('toggle', event => { const menu = event.target; if (menu.classList && menu.classList.contains('more-menu') && menu.open) place(menu); }, true);
  document.addEventListener('click', event => {
    const summary = event.target.closest('.more-menu > summary');
    if (summary && summary.parentElement.hasAttribute('open')) { event.preventDefault(); closeMenu(summary.parentElement); }
    document.querySelectorAll('.more-menu[open]').forEach(menu => { if (!menu.contains(event.target) || event.target.closest('.menu-item')) closeMenu(menu); });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { const open = document.querySelector('.more-menu[open]'); if (open) closeMenu(open, true); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const menu = event.target.closest && event.target.closest('.more-menu');
    if (!menu) return;
    if (event.target.matches('summary') && !menu.open) { if (event.key !== 'ArrowDown') return; event.preventDefault(); menu.setAttribute('open', ''); place(menu); const first = menu.querySelector('.menu-item'); if (first) first.focus(); return; }
    const items = [...menu.querySelectorAll('.menu-item')]; if (!items.length) return;
    event.preventDefault();
    const at = items.indexOf(document.activeElement);
    items[event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : event.key === 'ArrowDown' ? (at + 1) % items.length : (at <= 0 ? items.length - 1 : at - 1)].focus();
  });
})();
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'navigate') { if (button.tagName === 'A') event.preventDefault(); setPage(button.dataset.page); }
  else if (action === 'logout') { try { sessionStorage.removeItem('sintalaRole'); sessionStorage.removeItem('sintalaUser'); } catch (_) {} try { localStorage.removeItem('sintala-fallback-session'); } catch (_) {} window.location.href = 'login.html'; }
  else if (action === 'search-open') openSearchResult(Number(button.dataset.index));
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
  else if (action === 'new-appointment-for') { setPage('Appointments'); const select = document.querySelector('#appointmentForm select[name="otherId"]'); if (select && [...select.options].some(option => option.value === button.dataset.id)) { select.value = button.dataset.id; select.dispatchEvent(new Event('change', { bubbles: true })); } }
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
  else if (action === 'reset-demo') { if (window.confirm('Reset all SINTALA demonstration data in this browser? This action cannot be undone.')) { try { store.reset(); window.location.reload(); } catch (error) { toast(error.message || 'The workspace could not be reset.', 'error'); } } }
});
document.addEventListener('change', event => {
  const target = event.target;
  if (target.matches('[data-grade-student]')) updateGrade(target.dataset.classId, target.dataset.gradeStudent, Number(target.dataset.gradeIndex), target.value);
  else if (target.id === 'gradeClassSelect' || target.id === 'studentClassSelect') { params.classId = target.value; model.settings.classId = target.value; pendingImport = null; persist(); render(); }
  else if (target.id === 'gradeFilter') { params.gradeFilter = target.value; render(); }
  else if (target.id === 'gradeSort') { params.gradeSort = target.value; render(); }
  else if (target.name === 'otherId' && target.form && target.form.id === 'appointmentForm') syncSubjectOptions(target.form);
  else if (target.dataset.interventionStatus) updateIntervention(target.dataset.interventionStatus, target.value);
  else if (target.id === 'gradeImportFile' && target.files?.[0]) importGradeFile(target.files[0]); else if (target.id === 'backupImportFile' && target.files?.[0]) restoreBackupFile(target.files[0]);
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
    renderSearchResults(target.value);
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
    if (next >= 0 && next < cells.length) { event.preventDefault(); cells[next].focus(); cells[next].select(); } else if (rows && next === index) event.preventDefault();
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
        toast(`Paste cancelled. “${value.slice(0, 18)}” is not a valid score between 0 and 100.`, 'error');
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
    addActivity(`Pasted ${plural(operations.length, 'grade', 'grades')} into ${classRecord.code}`);
    persist(`${plural(operations.length, 'pasted grade', 'pasted grades')} saved${clipped ? '. Cells beyond the table were ignored' : ''}`);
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
    else if (form.id === 'thresholdForm') saveThresholds(form); else if (form.id === 'profileForm') saveProfile(form); else if (form.id === 'passwordForm') updatePassword(form);
  } catch (error) { toast(error.message || 'Please review the form and try again.', 'error'); }
});
function saveProfile(form) {
  const data = new FormData(form);
  const person = currentUser();
  const next = {};
  for (const [key, value] of data.entries()) next[key] = String(value).trim();
  if (!next.first || !next.last || !next.email) throw new Error('First name, last name, and email address are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new Error('Enter a valid email address.');
  Object.assign(person, next);
  params.profileEditing = false;
  addActivity(`${fullName(person)} updated profile information`);
  persist('Profile updated');
  render();
}
function updatePassword(form) {
  const data = new FormData(form);
  const old = String(data.get('oldPassword') || ''), next = String(data.get('newPassword') || ''), confirm = String(data.get('confirmPassword') || '');
  let savedPassword = 'demo123';
  try { savedPassword = localStorage.getItem(`sintala-password-${role}`) || 'demo123'; } catch (_) {}
  if (old !== savedPassword) throw new Error('The current password is incorrect.');
  if (next.length < 8) throw new Error('The new password must contain at least 8 characters.');
  if (next !== confirm) throw new Error('The new passwords do not match.');
  try { localStorage.setItem(`sintala-password-${role}`, next); }
  catch (_) { throw new Error('The browser could not save the new demonstration password. Check the browser storage permissions and try again.'); }
  params.passwordMessage = 'Password updated in this browser.';
  form.reset();
  toast('Demonstration password updated');
  render();
}
// Workspace changes saved by another tab or window arrive through the store. The page is redrawn from the updated model, so every dropdown is rebuilt from current data,
// while choices the user has already made in a form (and the focused field) are kept wherever they are still valid.
function reconcileParams() {
  if (!classById(params.classId)) { params.classId = (classById(model.settings.classId) || model.classes[0]).id; pendingImport = null; }
  if (params.selectedStudentId && !studentById(params.selectedStudentId)) params.selectedStudentId = null;
}
const draftKey = control => { const form = control.form; return form && control.name && !['checkbox', 'radio', 'file'].includes(control.type) ? `${[form.id, form.dataset.form, form.dataset.id].filter(Boolean).join(':')}|${control.name}` : ''; };
const isDraft = control => control.tagName === 'SELECT' ? control.selectedIndex !== Math.max(0, [...control.options].findIndex(option => option.defaultSelected)) : control.value !== control.defaultValue;
const draftControls = () => app.querySelectorAll('form select, form input, form textarea');
function captureDrafts() {
  const drafts = new Map();
  draftControls().forEach(control => { const key = draftKey(control); if (key && isDraft(control)) drafts.set(key, { value: control.value, focused: control === document.activeElement, start: control.selectionStart, end: control.selectionEnd }); });
  return drafts;
}
function restoreDrafts(drafts) {
  draftControls().forEach(control => {
    const draft = drafts.get(draftKey(control));
    if (!draft || (control.tagName === 'SELECT' && ![...control.options].some(option => option.value === draft.value && !option.disabled))) return;
    control.value = draft.value;
    if (control.name === 'otherId') syncSubjectOptions(control.form);
    if (draft.focused) queueMicrotask(() => { control.focus(); if (typeof draft.start === 'number') { try { control.setSelectionRange(draft.start, draft.end); } catch (_) {} } });
  });
}
store.subscribe(() => {
  reconcileParams();
  const drafts = captureDrafts();
  render();
  restoreDrafts(drafts);
  const search = document.getElementById('globalSearch'), results = document.getElementById('searchResults');
  if (search && results && !results.hidden && search.value.trim()) renderSearchResults(search.value);
});
model.classes.forEach(c => Object.keys(c.grades).forEach(studentId => {
  const key = `${studentId}|${c.code}`;
  if (!model.gradeStates[key]) model.gradeStates[key] = standingFor(percentFor(c, studentId));
  if (studentId === currentStudent().id) syncStudentRecord(c, studentId);
}));
persist();
render();
document.getElementById('appShell').hidden = false;
playViewEnter();
})();
