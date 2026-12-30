import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseQuestions, validateQuestion } from '../services/questionImport.js';

const topic = {
  name: 'Basics',
  skills: [
    { _id: 's1', name: 'Functions' },
    { _id: 's2', name: 'Variables' },
  ],
};

const seedFile = (name) => readFileSync(new URL(`../seed/${name}`, import.meta.url));

const question = (changes = {}) => ({
  skill: 'Functions',
  question: 'What is a function?',
  options: ['A', 'B', 'C', 'D'],
  correctAnswer: 0,
  ...changes,
});

// Every problem must be a 400 with a message that explains it
const rejects = (action, message) =>
  assert.throws(action, (error) => {
    assert.equal(error.status, 400);
    assert.match(error.message, message);
    return true;
  });

test('the valid example file is accepted', () => {
  const questions = parseQuestions(seedFile('valid-questions.json'), topic);
  assert.deepEqual(
    questions.map((q) => [q.skillId, q.correctAnswer]),
    [
      ['s1', 0],
      ['s2', 2],
    ],
  );
});

test('each question in the invalid example file is rejected for its own reason', () => {
  const items = JSON.parse(seedFile('invalid-questions.json'));
  const messages = [/exactly 4 answers/, /does not exist in the topic/, /from 0 to 3/];
  assert.equal(items.length, messages.length);
  items.forEach((item, i) => rejects(() => validateQuestion(item, topic), messages[i]));
});

test('the error says which question is wrong', () => {
  const file = Buffer.from(JSON.stringify([question(), question({ question: ' ' })]));
  rejects(() => parseQuestions(file, topic), /^Question 2:/);
});

test('a file that is not a list of questions is rejected', () => {
  rejects(() => parseQuestions(Buffer.from('not json'), topic), /not valid JSON/);
  rejects(() => parseQuestions(Buffer.from('[]'), topic), /list of questions/);
  rejects(() => parseQuestions(Buffer.from('{}'), topic), /list of questions/);
});

test('a file that starts with a BOM is accepted', () => {
  const file = Buffer.from(`\uFEFF${JSON.stringify([question()])}`);
  assert.equal(parseQuestions(file, topic).length, 1);
});

test('the skill name ignores case and outer spaces', () => {
  assert.equal(validateQuestion(question({ skill: ' vARIABLES ' }), topic).skillId, 's2');
});

test('a plain question is saved without code fields', () => {
  assert.deepEqual(validateQuestion(question(), topic), {
    skillId: 's1',
    question: 'What is a function?',
    options: ['A', 'B', 'C', 'D'],
    correctAnswer: 0,
  });
});

test('code can be a list of lines and keeps its indentation', () => {
  const saved = validateQuestion(
    question({ code: ['def f():', '    return 1', ''], language: 'Python' }),
    topic,
  );
  assert.equal(saved.code, 'def f():\n    return 1');
  assert.equal(saved.language, 'python');
});

test('an unknown code language is rejected', () => {
  rejects(() => validateQuestion(question({ code: 'x', language: 'cobol' }), topic), /"language"/);
});
