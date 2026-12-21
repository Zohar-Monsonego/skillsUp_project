// Owner: Dev A (א)

// Demo data for the teacher home page, until the server routes are ready:
// GET /api/programs/:id/analytics and GET /api/programs/:id/students/:studentId (Dev C).
// The shapes are the same as in CONVENTIONS.md. Change them only together with the team.
// When a route works, set its flag below to false. When all work, delete this file.

// One flag for each route, so each one moves to the server when it is ready
export const USE_DEMO_PROGRAMS = false; // GET /api/programs (Dev B): ready
export const USE_DEMO_ANALYTICS = false; // GET /api/programs/:id/analytics (Dev C): ready
export const USE_DEMO_REPORT = true; // GET /api/programs/:id/students/:studentId (Dev C)

// Returns the data after a short wait, like a real request, so the loading state shows
export const demoRequest = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(data), 400));

// GET /api/programs
export const demoPrograms = [
  {
    _id: 'demo-cyber',
    name: 'Cyber Training',
    joinCode: 'CYB-7K42',
    published: true,
    studentsCount: 48,
    topicsCount: 3,
    questionsCount: 120,
  },
  {
    _id: 'demo-web',
    name: 'Web Development',
    joinCode: 'WEB-3M91',
    published: true,
    studentsCount: 18,
    topicsCount: 3,
    questionsCount: 90,
  },
  {
    _id: 'demo-db',
    name: 'Databases',
    joinCode: 'DBS-5T08',
    published: false,
    studentsCount: 15,
    topicsCount: 2,
    questionsCount: 60,
  },
];

// GET /api/programs/:id/analytics, by program _id.
// studentsCount is the real number. The students list is shortened for the demo.
// A score with no answers is null, and so is weakestSkill when nothing is below target.
export const demoAnalytics = {
  'demo-cyber': {
    studentsCount: 48,
    average: 72,
    completedCount: 31,
    topics: [
      { _id: 'cyber-t1', name: 'Networks', score: 81 },
      { _id: 'cyber-t2', name: 'Cryptography', score: 64 },
      { _id: 'cyber-t3', name: 'Web Security', score: 70 },
    ],
    students: [
      { _id: 'st-1', name: 'Noa Levi', average: 91, mastery: 83,
        weakestSkill: null },
      { _id: 'st-2', name: 'Yossi Cohen', average: 58, mastery: 33,
        weakestSkill: { _id: 'cyber-s4', name: 'Symmetric encryption' } },
      { _id: 'st-3', name: 'Maya Friedman', average: 74, mastery: 67,
        weakestSkill: { _id: 'cyber-s6', name: 'XSS' } },
      { _id: 'st-4', name: 'Daniel Mizrahi', average: 66, mastery: 33,
        weakestSkill: { _id: 'cyber-s2', name: 'Subnetting' } },
      { _id: 'st-5', name: 'Tamar Shapiro', average: null, mastery: 0,
        weakestSkill: null },
    ],
  },
  'demo-web': {
    studentsCount: 18,
    average: 79,
    completedCount: 12,
    topics: [
      { _id: 'web-t1', name: 'HTML & CSS', score: 88 },
      { _id: 'web-t2', name: 'JavaScript', score: 75 },
      { _id: 'web-t3', name: 'React', score: 69 },
    ],
    students: [
      { _id: 'st-6', name: 'Lior Ben David', average: 85, mastery: 83,
        weakestSkill: { _id: 'web-s5', name: 'Hooks' } },
      { _id: 'st-7', name: 'Shira Katz', average: 93, mastery: 100,
        weakestSkill: null },
      { _id: 'st-8', name: 'Omer Peretz', average: 61, mastery: 33,
        weakestSkill: { _id: 'web-s3', name: 'Async / await' } },
    ],
  },
  // A draft program: students joined but nobody practiced yet
  'demo-db': {
    studentsCount: 15,
    average: null,
    completedCount: 0,
    topics: [
      { _id: 'db-t1', name: 'SQL Basics', score: null },
      { _id: 'db-t2', name: 'Data Modeling', score: null },
    ],
    students: [
      { _id: 'st-9', name: 'Ariel Navon', average: null, mastery: 0,
        weakestSkill: null },
      { _id: 'st-10', name: 'Hila Azulay', average: null, mastery: 0,
        weakestSkill: null },
    ],
  },
};

// The server sets the status (services/progress.js). The same limits here, for the demo only:
// from the target (80) up: achieved, from 60: practice, below 60: reinforcement, null: not tested.
function demoSkill(_id, name, score) {
  let status = 'reinforcement';
  if (score === null) status = 'not-tested';
  else if (score >= 80) status = 'achieved';
  else if (score >= 60) status = 'practice';
  return { _id, name, score, status };
}

const CYBER_SKILLS = [
  ['cyber-s1', 'IP addressing'],
  ['cyber-s2', 'Subnetting'],
  ['cyber-s3', 'Hashing'],
  ['cyber-s4', 'Symmetric encryption'],
  ['cyber-s5', 'SQL injection'],
  ['cyber-s6', 'XSS'],
];
const WEB_SKILLS = [
  ['web-s1', 'Semantic HTML'],
  ['web-s2', 'Flexbox'],
  ['web-s3', 'Async / await'],
  ['web-s4', 'DOM'],
  ['web-s5', 'Hooks'],
  ['web-s6', 'Components'],
];
const DB_SKILLS = [
  ['db-s1', 'SELECT'],
  ['db-s2', 'JOIN'],
  ['db-s3', 'Normalization'],
  ['db-s4', 'ERD'],
];

// One report, with the student's scores in the same order as the skills
function demoReport(_id, name, average, mastery, skillList, scores) {
  const skills = skillList.map(([skillId, skillName], i) => demoSkill(skillId, skillName, scores[i]));
  return { _id, name, average, mastery, skills };
}

// GET /api/programs/:id/students/:studentId, by student _id.
// The averages, mastery and weakest skill match the students in demoAnalytics.
export const demoReports = {
  'st-1': demoReport('st-1', 'Noa Levi', 91, 83, CYBER_SKILLS, [95, 88, 92, 90, 90, null]),
  'st-2': demoReport('st-2', 'Yossi Cohen', 58, 33, CYBER_SKILLS, [85, 55, 82, 30, 50, 46]),
  'st-3': demoReport('st-3', 'Maya Friedman', 74, 67, CYBER_SKILLS, [88, 81, 84, 80, 65, 46]),
  'st-4': demoReport('st-4', 'Daniel Mizrahi', 66, 33, CYBER_SKILLS, [82, 48, 80, 62, 60, 64]),
  'st-5': demoReport('st-5', 'Tamar Shapiro', null, 0, CYBER_SKILLS, Array(6).fill(null)),
  'st-6': demoReport('st-6', 'Lior Ben David', 85, 83, WEB_SKILLS, [92, 88, 84, 90, 70, 86]),
  'st-7': demoReport('st-7', 'Shira Katz', 93, 100, WEB_SKILLS, [95, 94, 90, 96, 88, 95]),
  'st-8': demoReport('st-8', 'Omer Peretz', 61, 33, WEB_SKILLS, [84, 80, 40, 58, 52, 52]),
  'st-9': demoReport('st-9', 'Ariel Navon', null, 0, DB_SKILLS, Array(4).fill(null)),
  'st-10': demoReport('st-10', 'Hila Azulay', null, 0, DB_SKILLS, Array(4).fill(null)),
};
