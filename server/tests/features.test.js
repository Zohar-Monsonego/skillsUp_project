// One test for each main feature. Real requests go to the server, with a temporary MongoDB
// that is deleted at the end: the team's database and .env are never used.
// Not covered: Google sign-in and the AI chat (users are created directly in the database).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import { QUIZ_TYPES, ROLES } from '../constants.js';

const questionsFile = readFileSync(new URL('../seed/valid-questions.json', import.meta.url));

let mongo;
let server;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = 'only-for-tests';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', (error) => (error ? reject(error) : resolve()));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

// ----- Helpers -----

let userNumber = 0;

// A signed-in user: { id, token }
async function createUser(role) {
  userNumber += 1;
  const user = await User.create({
    name: `${role} ${userNumber}`,
    email: `user${userNumber}@example.com`,
    googleId: `google-${userNumber}`,
    role,
  });
  const id = String(user._id);
  return { id, token: jwt.sign({ id, role }, process.env.JWT_SECRET) };
}

// Sends a request and returns { status, data }. A FormData body is sent as a file upload.
async function request(user, method, path, body) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (user) headers.Authorization = `Bearer ${user.token}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body: isForm || !body ? body : JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
}

// The same, but the request must succeed. Returns only the data.
async function send(...args) {
  const { status, data } = await request(...args);
  assert.ok(status < 300, `${args[1]} ${args[2]} -> ${status}: ${data.message}`);
  return data;
}

// A teacher creates a program with two skills, imports two questions and publishes it
async function publishProgram(teacher) {
  const draft = await send(teacher, 'POST', '/programs', {
    name: 'JavaScript',
    targetScore: 80,
    topics: [{ name: 'Basics', skills: [{ name: 'Functions' }, { name: 'Variables' }] }],
  });

  const form = new FormData();
  form.append('file', new Blob([questionsFile]), 'questions.json');
  await send(teacher, 'POST', `/programs/${draft._id}/topics/${draft.topics[0]._id}/questions`, form);

  return send(teacher, 'PUT', `/programs/${draft._id}`, { ...draft, published: true });
}

// The student takes the course quiz: "Functions" is answered right (0), "Variables" wrong (0, not 2)
async function takeQuiz(student, programId) {
  const quiz = { programId, type: QUIZ_TYPES.GENERAL };
  const { questions } = await send(student, 'POST', '/quizzes/start', quiz);
  const answers = questions.map((question) => ({ questionId: question._id, selected: 0 }));
  const result = await send(student, 'POST', '/quizzes/submit', { ...quiz, answers });
  return { questions, result };
}

// A published program, with a student who joined it
async function createCourse() {
  const teacher = await createUser(ROLES.TEACHER);
  const student = await createUser(ROLES.STUDENT);
  const program = await publishProgram(teacher);
  await send(student, 'POST', '/student/join', { joinCode: program.joinCode });
  return { teacher, student, program };
}

// ----- The features -----

test('a teacher creates a program, imports questions and publishes it', async () => {
  const teacher = await createUser(ROLES.TEACHER);
  await publishProgram(teacher);

  const programs = await send(teacher, 'GET', '/programs');
  assert.equal(programs.length, 1);
  assert.equal(programs[0].name, 'JavaScript');
  assert.equal(programs[0].published, true);
  assert.equal(programs[0].questionsCount, 2);
  assert.ok(programs[0].joinCode);
});

test('a student joins with the code and sees the course', async () => {
  const teacher = await createUser(ROLES.TEACHER);
  const student = await createUser(ROLES.STUDENT);
  const program = await publishProgram(teacher);

  const wrong = await request(student, 'POST', '/student/join', { joinCode: 'WRONG' });
  assert.equal(wrong.status, 404);

  await send(student, 'POST', '/student/join', { joinCode: program.joinCode });
  const { programs } = await send(student, 'GET', '/student/dashboard');
  assert.deepEqual(
    programs.map((p) => p._id),
    [program._id],
  );
});

test('a student takes a quiz and gets a score and the mistakes', async () => {
  const { student, program } = await createCourse();
  const { questions, result } = await takeQuiz(student, program._id);

  assert.equal(questions.length, 2);
  // The right answers must not reach the student before the quiz is submitted
  assert.ok(questions.every((question) => !('correctAnswer' in question)));

  assert.equal(result.score, 50);
  assert.equal(result.mistakes.length, 1);
  assert.equal(result.mistakes[0].selected, 0);
  assert.equal(result.mistakes[0].correctAnswer, 2);
});

test('after a quiz the student sees the progress and a recommendation', async () => {
  const { student, program } = await createCourse();
  await takeQuiz(student, program._id);

  const { summary, recommended } = await send(student, 'GET', '/student/dashboard');
  assert.equal(summary.average, 50);
  assert.equal(summary.quizzesCount, 1);
  assert.equal(summary.achievedSkills, 1);
  assert.equal(recommended.skill.name, 'Variables');
});

test('the teacher sees the result of the student', async () => {
  const { teacher, student, program } = await createCourse();
  await takeQuiz(student, program._id);

  const analytics = await send(teacher, 'GET', `/programs/${program._id}/analytics`);
  assert.equal(analytics.studentsCount, 1);
  assert.equal(analytics.average, 50);
  assert.equal(analytics.students[0]._id, student.id);
  assert.equal(analytics.students[0].weakestSkill.name, 'Variables');

  const report = await send(teacher, 'GET', `/programs/${program._id}/students/${student.id}`);
  assert.equal(report.average, 50);
});

test('users cannot open what is not theirs', async () => {
  const { student, program } = await createCourse();
  const otherTeacher = await createUser(ROLES.TEACHER);

  const cases = [
    ['not signed in', null, '/programs', 401],
    ['a student in the teacher area', student, '/programs', 403],
    ['a student in the class report', student, `/programs/${program._id}/analytics`, 403],
    ['another teacher in the program', otherTeacher, `/programs/${program._id}`, 403],
    ['another teacher in the report', otherTeacher, `/programs/${program._id}/analytics`, 403],
  ];
  for (const [who, user, path, expected] of cases) {
    const { status } = await request(user, 'GET', path);
    assert.equal(status, expected, who);
  }
});
