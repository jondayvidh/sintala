(function () {
'use strict';
const studentSemesters = [
  {
    id: '2025-1', short: '1st Sem 2025-26', label: '1st Semester, AY 2025-2026', current: true,
    subjects: [
      { code: 'MATH 101', title: 'Calculus I', units: 3, instructor: 'Prof. A. Villanueva', sched: 'MWF 8:00-9:00 AM · Room 301', abs: 1, remarks: 'Consistent performance. Review integration techniques before taking Calculus II.', parts: [['Quizzes', 20, 92], ['Problem Sets', 20, 94], ['Midterm Exam', 25, 88], ['Final Exam', 25, 90], ['Class Participation', 10, 95]] },
      { code: 'ENG 101', title: 'Communication Skills', units: 3, instructor: 'Prof. E. Garcia', sched: 'MWF 1:00-2:00 PM · Room 210', abs: 2, remarks: 'Strong written outputs. Work on confidence and pacing during oral presentations.', parts: [['Quizzes', 20, 86], ['Written Outputs', 30, 90], ['Oral Presentation', 20, 85], ['Final Exam', 20, 88], ['Class Participation', 10, 92]] },
      { code: 'CS 101', title: 'Intro to Programming', units: 3, instructor: 'Prof. J. Bautista', sched: 'TTh 9:00-10:30 AM · Computer Lab 2', abs: 0, remarks: 'Excellent laboratory work and a well-documented final project.', parts: [['Quizzes', 15, 96], ['Laboratory Exercises', 30, 98], ['Midterm Exam', 20, 92], ['Final Project', 25, 94], ['Class Participation', 10, 98]] },
      { code: 'HIST 101', title: 'Philippine History', units: 3, instructor: 'Prof. C. Domingo', sched: 'MWF 10:00-11:00 AM · Room 118', abs: 3, remarks: 'Good understanding of the material. Quiz scores can improve with regular review.', parts: [['Quizzes', 20, 82], ['Reaction Papers', 20, 85], ['Midterm Exam', 25, 84], ['Final Exam', 25, 83], ['Class Participation', 10, 88]] },
      { code: 'ENG 102', title: 'Technical Writing', units: 3, instructor: 'Prof. Maria Reyes', sched: 'TTh 1:00-2:30 PM · Room 215', abs: 4, remarks: 'Current standing is at the lowest passing grade. Review written outputs and quizzes with your instructor.', parts: [['Quizzes', 20, 72], ['Written Outputs', 30, 74], ['Midterm Exam', 25, 76], ['Final Exam', 25, 78]] }
    ]
  },
  {
    id: '2024-2', short: '2nd Sem 2024-25', label: '2nd Semester, AY 2024-2025', subjects: [
      { code: 'MATH 102', title: 'Analytic Geometry', units: 3, instructor: 'Prof. L. Navarro', abs: 1, parts: [['Quizzes', 20, 93], ['Activities / Laboratory', 20, 90], ['Midterm Exam', 25, 91], ['Final Exam', 25, 90], ['Class Participation', 10, 92]] },
      { code: 'CS 100', title: 'Computer Fundamentals', units: 3, instructor: 'Prof. J. Bautista', abs: 0, parts: [['Quizzes', 20, 90], ['Activities / Laboratory', 20, 88], ['Midterm Exam', 25, 87], ['Final Exam', 25, 88], ['Class Participation', 10, 89]] },
      { code: 'PHYS 102', title: 'Electricity and Magnetism', units: 3, instructor: 'Prof. R. Mendoza', abs: 0, parts: [['Quizzes', 20, 95], ['Activities / Laboratory', 20, 94], ['Midterm Exam', 25, 95], ['Final Exam', 25, 96], ['Class Participation', 10, 94]] },
      { code: 'SOC 101', title: 'Understanding the Self', units: 3, instructor: 'Prof. T. Ramos', abs: 2, parts: [['Quizzes', 20, 91], ['Activities / Laboratory', 20, 90], ['Midterm Exam', 25, 91], ['Final Exam', 25, 92], ['Class Participation', 10, 90]] },
      { code: 'FIL 102', title: 'Pagbasa at Pagsusuri', units: 3, instructor: 'Prof. B. Aquino', abs: 1, parts: [['Quizzes', 20, 88], ['Activities / Laboratory', 20, 87], ['Midterm Exam', 25, 89], ['Final Exam', 25, 88], ['Class Participation', 10, 88]] }
    ]
  },
  {
    id: '2024-1', short: '1st Sem 2024-25', label: '1st Semester, AY 2024-2025', subjects: [
      { code: 'MATH 100', title: 'Pre-Calculus', units: 3, instructor: 'Prof. L. Navarro', abs: 0, parts: [['Quizzes', 20, 98], ['Activities / Laboratory', 20, 96], ['Midterm Exam', 25, 97], ['Final Exam', 25, 97], ['Class Participation', 10, 96]] },
      { code: 'CHEM 101', title: 'General Chemistry', units: 3, instructor: 'Prof. P. Lim', abs: 1, parts: [['Quizzes', 20, 91], ['Activities / Laboratory', 20, 90], ['Midterm Exam', 25, 92], ['Final Exam', 25, 91], ['Class Participation', 10, 90]] },
      { code: 'PHYS 101', title: 'Physics for Engineers', units: 3, instructor: 'Prof. R. Mendoza', abs: 2, parts: [['Quizzes', 20, 88], ['Activities / Laboratory', 20, 89], ['Midterm Exam', 25, 87], ['Final Exam', 25, 88], ['Class Participation', 10, 88]] },
      { code: 'ENG 100', title: 'Reading and Writing', units: 3, instructor: 'Prof. E. Garcia', abs: 0, parts: [['Quizzes', 20, 92], ['Activities / Laboratory', 20, 90], ['Midterm Exam', 25, 91], ['Final Exam', 25, 91], ['Class Participation', 10, 90]] },
      { code: 'FIL 101', title: 'Komunikasyon sa Akademikong Filipino', units: 3, instructor: 'Prof. B. Aquino', abs: 1, parts: [['Quizzes', 20, 88], ['Activities / Laboratory', 20, 87], ['Midterm Exam', 25, 89], ['Final Exam', 25, 88], ['Class Participation', 10, 88]] }
    ]
  }
];
const students = [
  { id: 'STU-2023-00123', studentNo: '2023-00123', first: 'Juan', middle: 'Santos', last: 'Dela Cruz', email: 'juan.delacruz@example.com', mobile: '0917 123 4567', dob: '2004-05-14', address: 'Sta. Mesa, Manila', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: studentSemesters },
  { id: 'STU-2023-00418', studentNo: '2023-00418', first: 'Maria', middle: 'Lopez', last: 'Gonzales', email: 'maria.gonzales@example.com', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: [] },
  { id: 'STU-2023-00432', studentNo: '2023-00432', first: 'Carlo', middle: 'Reyes', last: 'Mendoza', email: 'carlo.mendoza@example.com', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: [] },
  { id: 'STU-2023-00455', studentNo: '2023-00455', first: 'Ana', middle: 'Santos', last: 'Reyes', email: 'ana.reyes@example.com', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: [] },
  { id: 'STU-2023-00476', studentNo: '2023-00476', first: 'Luis', middle: 'Garcia', last: 'Santos', email: 'luis.santos@example.com', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: [] },
  { id: 'STU-2023-00491', studentNo: '2023-00491', first: 'Patricia', middle: 'Lim', last: 'Cruz', email: 'patricia.cruz@example.com', course: 'BS Computer Engineering', year: '3rd Year', section: 'BSCpE 3-1', adviser: 'Prof. Maria Reyes', semesters: [] }
];
const assessments = [
  { id: 'as-quiz', name: 'Quizzes', category: 'Quizzes', weight: 20 },
  { id: 'as-written', name: 'Written Outputs', category: 'Activities', weight: 30 },
  { id: 'as-mid', name: 'Midterm Exam', category: 'Examinations', weight: 25 },
  { id: 'as-final', name: 'Final Exam', category: 'Examinations', weight: 25 }
];
const classRosterGrades = {
  'STU-2023-00123': [72, 74, 76, 78],
  'STU-2023-00418': [88, 90, 86, 89],
  'STU-2023-00432': [60, 70, 65, 68],
  'STU-2023-00455': [82, 84, 80, 85],
  'STU-2023-00476': [74, 72, 70, 76],
  'STU-2023-00491': [90, 92, 94, 93]
};
const now = new Date().toISOString();
const model = {
  version: 1,
  demoMode: true,
  thresholds: { failingPercent: 75, atRiskGradePoint: 3 },
  profiles: {
    student: students[0],
    teacher: { id: 'TCH-0001', first: 'Maria', last: 'Reyes', title: 'Instructor', email: 'maria.reyes@pup.edu.ph', department: 'College of Engineering', program: 'BS Computer Engineering' }
  },
  students,
  teachers: [{ id: 'TCH-0001', name: 'Prof. Maria Reyes', email: 'maria.reyes@pup.edu.ph' }],
  classes: [{
    id: 'CLS-ENG102-2025-1', code: 'ENG 102', title: 'Technical Writing', section: 'BSCpE 3-1', semester: '1st Semester, AY 2025-2026', room: 'Room 215', schedule: 'TTh 1:00-2:30 PM', teacherId: 'TCH-0001', teacherName: 'Prof. Maria Reyes', units: 3,
    assessments, grades: classRosterGrades
  }],
  gradeStates: { 'STU-2023-00123|ENG 102': 'risk', 'STU-2023-00418|ENG 102': 'satisfactory', 'STU-2023-00432|ENG 102': 'failed', 'STU-2023-00455|ENG 102': 'satisfactory', 'STU-2023-00476|ENG 102': 'failed', 'STU-2023-00491|ENG 102': 'satisfactory' },
  notifications: [
    { id: 'nt-stu-1', recipientId: 'STU-2023-00123', title: 'Academic check-in recommended', message: 'Your current standing in ENG 102 is at the lowest passing grade. Consider scheduling a consultation with Prof. Maria Reyes.', category: 'academic', level: 'warning', createdAt: now, read: false, related: 'ENG 102' },
    { id: 'nt-tea-1', recipientId: 'TCH-0001', title: 'Students need academic attention', message: 'Juan Dela Cruz is currently at risk in ENG 102. Review the class record and consider an advising session.', category: 'academic', level: 'warning', createdAt: now, read: false, related: 'ENG 102' },
    { id: 'nt-stu-2', recipientId: 'STU-2023-00123', title: 'Academic records are available', message: 'Your academic evaluation and semester history are available in SINTALA.', category: 'records', level: 'info', createdAt: now, read: true },
    { id: 'nt-tea-2', recipientId: 'TCH-0001', title: 'Class record is ready', message: 'Your ENG 102 class record has been initialized with demonstration records.', category: 'records', level: 'info', createdAt: now, read: true },
    { id: 'nt-stu-3', recipientId: 'STU-2023-00432', title: 'Academic failing alert · ENG 102', message: 'Your current standing is below the passing threshold. Request a consultation with your instructor to discuss possible support.', category: 'academic', level: 'error', createdAt: now, read: false, related: 'ENG 102' },
    { id: 'nt-stu-4', recipientId: 'STU-2023-00476', title: 'Academic failing alert · ENG 102', message: 'Your current standing is below the passing threshold. Request a consultation with your instructor to discuss possible support.', category: 'academic', level: 'error', createdAt: now, read: false, related: 'ENG 102' },
    { id: 'nt-tea-3', recipientId: 'TCH-0001', title: 'Student requires attention · ENG 102', message: 'Carlo Reyes Mendoza has a failing standing in ENG 102. Review the class record and consider an advising session.', category: 'academic', level: 'error', createdAt: now, read: false, related: 'ENG 102' },
    { id: 'nt-tea-4', recipientId: 'TCH-0001', title: 'Student requires attention · ENG 102', message: 'Luis Garcia Santos has a failing standing in ENG 102. Review the class record and consider an advising session.', category: 'academic', level: 'error', createdAt: now, read: false, related: 'ENG 102' }
  ],
  appointments: [
    { id: 'APT-1001', studentId: 'STU-2023-00123', teacherId: 'TCH-0001', course: 'ENG 102', reason: 'Discuss current academic standing and strategies for improving written outputs.', date: '2026-12-02', time: '10:00', mode: 'On campus', location: 'Faculty Room 204', status: 'confirmed', initiatedBy: 'teacher', createdAt: now, notes: '', recommendation: '' },
    { id: 'APT-1002', studentId: 'STU-2023-00123', teacherId: 'TCH-0001', course: 'ENG 102', reason: 'Request feedback on the upcoming technical report.', date: '2026-12-04', time: '13:00', mode: 'Online', location: 'Meeting link to be shared', status: 'pending', initiatedBy: 'student', createdAt: now, notes: '', recommendation: '' }
  ],
  interventions: [
    { id: 'INT-2001', studentId: 'STU-2023-00123', course: 'ENG 102', title: 'Technical writing support plan', description: 'Review written outputs with the instructor and submit one revised technical report for feedback.', dueDate: '2026-12-12', status: 'in-progress', owner: 'Prof. Maria Reyes', createdAt: now, outcome: '' }
  ],
  activity: [{ id: 'ACT-1', text: 'SINTALA demo workspace initialized', createdAt: now }],
  availability: { teacherId: 'TCH-0001', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', slotMinutes: 30 },
  settings: { classId: 'CLS-ENG102-2025-1' }
};
window.SintalaData = { model, gradingScale: [
  [97, 1.00, 'Excellent', '100–97'], [94, 1.25, 'Excellent', '96–94'], [91, 1.50, 'Very Good', '93–91'], [88, 1.75, 'Very Good', '90–88'], [85, 2.00, 'Good', '87–85'], [82, 2.25, 'Good', '84–82'], [79, 2.50, 'Satisfactory', '81–79'], [76, 2.75, 'Satisfactory', '78–76'], [75, 3.00, 'Passing', '75'], [0, 5.00, 'Failure', 'Below 75']
], programUnits: 160 };
})();