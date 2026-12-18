// Owner: Dev A (א)

// Demo data for the teacher home page, until the server routes are ready:
// GET /api/programs (Dev B) and GET /api/programs/:id/analytics (Dev C).
// The shapes are the same as in CONVENTIONS.md. Change them only together with the team.
// When a route works, set its flag below to false. When both work, delete this file.

// One flag for each route, so each one moves to the server when it is ready
export const USE_DEMO_PROGRAMS = false; // GET /api/programs (Dev B): ready
export const USE_DEMO_ANALYTICS = true; // GET /api/programs/:id/analytics (Dev C)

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
      { _id: 'st-1', name: 'Noa Levi', average: 91, mastery: 88,
        weakestSkill: null },
      { _id: 'st-2', name: 'Yossi Cohen', average: 58, mastery: 33,
        weakestSkill: { _id: 'cyber-s4', name: 'Symmetric encryption' } },
      { _id: 'st-3', name: 'Maya Friedman', average: 74, mastery: 60,
        weakestSkill: { _id: 'cyber-s6', name: 'XSS' } },
      { _id: 'st-4', name: 'Daniel Mizrahi', average: 66, mastery: 45,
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
      { _id: 'st-6', name: 'Lior Ben David', average: 85, mastery: 78,
        weakestSkill: { _id: 'web-s5', name: 'Hooks' } },
      { _id: 'st-7', name: 'Shira Katz', average: 93, mastery: 100,
        weakestSkill: null },
      { _id: 'st-8', name: 'Omer Peretz', average: 61, mastery: 40,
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
