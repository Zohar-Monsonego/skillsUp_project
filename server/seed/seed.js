// Owner: Dev D (ד)
// Run with: npm run seed

import 'dotenv/config';
import mongoose from 'mongoose';

import { connectDB } from '../config/db.js';

import User from '../models/User.js';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';

import {ROLES,QUIZ_TYPES} from '../constants.js';

async function seed() {

  await Promise.all([
  Result.deleteMany({}),
  Question.deleteMany({}),
  Program.deleteMany({}),
  User.deleteMany({})
]);

const teacher = await User.create({
  name: 'Demo Teacher',
  email: 'teacher@skillsup.com',
  googleId: 'seed-teacher-1',
  role: ROLES.TEACHER
});
console.log('Teacher created:', teacher.email);
//create a program with topics and skills
const program = await Program.create({
  teacher: teacher._id,
  name: 'Cyber Training',
  description: 'Practice programming, cyber security and networks',
  targetScore: 80,
  joinCode: 'CYB-7K42',
  published: true,

 topics: [
  {
    name: 'Programming',
    text: 'Learn programming fundamentals including variables, functions and arrays.',
    skills: [
      { name: 'Variables' },
      { name: 'Functions' },
      { name: 'Arrays' }
    ]
  },
  {
    name: 'Cyber Security',
    text: 'Learn how to protect information using encryption and authentication.',
    skills: [
      { name: 'Encryption' },
      { name: 'Authentication' }
    ]
  },
  {
    name: 'Networks',
    text: 'Learn how computers communicate using DNS, TCP/IP and HTTP.',
    skills: [
      { name: 'DNS' },
      { name: 'TCP/IP' },
      { name: 'HTTP' }
    ]
  }
]
});

console.log('Program created:', program.name);
console.log('Program ID:', program._id);

// Create questions for the program
const questionBank = {
  Variables: [
    ['Which keyword declares a constant?', ['var', 'let', 'const', 'if'], 2],
    ['Which type represents true or false?', ['String', 'Boolean', 'Number', 'Array'], 1],
    ['What is the value of 5 + 3?', ['8', '53', '2', '15'], 0]
  ],

  Functions: [
    ['Which keyword returns a value?', ['break', 'let', 'continue', 'return'], 3],
    ['Which keyword declares a regular function?', ['function', 'array', 'const', 'class'], 0],
    ['What is a function parameter?', ['A loop', 'An input to a function', 'A database', 'An error'], 1]
  ],

  Arrays: [
    ['What is the first array index?', ['1', '2', '0', '-1'], 2],
    ['Which method adds an item to the end?', ['pop()', 'push()', 'shift()', 'slice()'], 1],
    ['Which property returns the array size?', ['size', 'count', 'index', 'length'], 3]
  ],

  Encryption: [
    ['What is the purpose of encryption?', ['Protect data confidentiality', 'Delete data', 'Sort data', 'Compress data'], 0],
    ['Which encryption uses the same key for encryption and decryption?', ['Asymmetric', 'Symmetric', 'Hashing', 'Encoding'], 1],
    ['What does AES stand for?', ['Advanced Email System', 'Automatic Encoding Service', 'Advanced Encryption Standard', 'Access Entry System'], 2]
  ],

  Authentication: [
    ['What does authentication verify?', ['Network speed', 'File size', 'Permissions', 'User identity'], 3],
    ['What does MFA stand for?', ['Multi-Factor Authentication', 'Main File Access', 'Multiple File Arrays', 'Managed Firewall Application'], 0],
    ['How should passwords be stored?', ['Plain text', 'Secure hashes', 'Public files', 'URLs'], 1]
  ],

  DNS: [
    ['What does DNS do?', ['Encrypts files', 'Creates passwords', 'Resolves domain names to IP addresses', 'Deletes cookies'], 2],
    ['What is the standard DNS port?', ['80', '443', '22', '53'], 3],
    ['Which DNS record maps a name to an IPv4 address?', ['A', 'MX', 'TXT', 'AAAA'], 0]
  ],

  'TCP/IP': [
    ['Which protocol provides reliable delivery?', ['UDP', 'TCP', 'DNS', 'ARP'], 1],
    ['What does IP stand for?', ['Internal Password', 'Internet Page', 'Internet Protocol', 'Input Process'], 2],
    ['How many steps are in the TCP handshake?', ['1', '2', '4', '3'], 3]
  ],

  HTTP: [
    ['Which method retrieves data?', ['GET', 'POST', 'DELETE', 'PATCH'], 0],
    ['Which status code means OK?', ['404', '200', '500', '401'], 1],
    ['Which status code means Not Found?', ['200', '201', '404', '500'], 2]
  ]
};
//connect questions to the program
const questionsData = [];

for (const topic of program.topics) {
  for (const skill of topic.skills) {

    const skillQuestions = questionBank[skill.name];

    for (const [question, options, correctAnswer] of skillQuestions) {

      questionsData.push({
        program: program._id,
        topicId: topic._id,
        skillId: skill._id,
        question,
        options,
        correctAnswer
      });

    }
  }
}

const questions = await Question.insertMany(questionsData);

console.log('Questions created:', questions.length);

//create a 5 student users and enroll them in the program
const studentNames = ['Shilat', 'Zoar', 'Hodaya', 'Tair', 'Shira'];

const students = await User.insertMany(
  studentNames.map((name, index) => ({
    name,
    email: `${name.toLowerCase()}@skillsup.com`,
    googleId: `seed-student-${index + 1}`,
    role: ROLES.STUDENT,
    programs: [program._id]
  }))
);


console.log('Students created:', students.length);


//function to create random results for students
function makeResult(student, quizQuestions, shouldBeCorrect) {

  const answers = quizQuestions.map((q, index) => {

    const selected = shouldBeCorrect(q, index)
      ? q.correctAnswer
      : (q.correctAnswer + 1) % 4;

    return {
      question: q._id,
      skillId: q.skillId,
      selected,
      isCorrect: selected === q.correctAnswer
    };
  });

  const correctCount = answers.filter(
    answer => answer.isCorrect
  ).length;

  const score = Math.round(
    (correctCount / answers.length) * 100
  );

  return {
    student: student._id,
    program: program._id,
    type: QUIZ_TYPES.GENERAL,
    score,
    answers
  };
}
console.log('Demo users are for testing reports only.');
console.log('Authentication requires a real Google account.');
// Get DNS skill ID
const dnsId = program.topics[2].skills[0]._id;

// Divide questions into quizzes of up to 10 questions
const quiz1 = questions.slice(0, 10);
const quiz2 = questions.slice(10, 20);
const quiz3 = questions.slice(20, 24);

// Create results for students
const results = await Result.insertMany([

  // Shilat - all skills mastered
  makeResult(students[0], quiz1, () => true),
  makeResult(students[0], quiz2, () => true),
  makeResult(students[0], quiz3, () => true),

  // Zoar - weak only in DNS
  makeResult(students[1], quiz1, q => !q.skillId.equals(dnsId)),
  makeResult(students[1], quiz2, q => !q.skillId.equals(dnsId)),
  makeResult(students[1], quiz3, q => !q.skillId.equals(dnsId)),

  // Hodaya - mixed results
  makeResult(students[2], quiz1, (q, index) => index % 3 !== 0),
  makeResult(students[2], quiz2, (q, index) => index % 2 === 0),

  // Tair - lower results
  makeResult(students[3], quiz1, (q, index) => index % 3 === 0),
  makeResult(students[3], quiz2, (q, index) => index < 2)

  // Shira - no results
]);
//print out the results of the seed
console.log('\n===== SEED COMPLETED =====');

console.log('Teacher:', teacher.email);

students.forEach(student => {
  console.log('Student:', student.email);
});

console.log('Demo password:', PASSWORD);
console.log('Join code:', program.joinCode);
console.log('Results created:', results.length);

}

try {
  await connectDB();
  await seed();
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
