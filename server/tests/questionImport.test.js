import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateQuestion } from '../services/questionImport.js';

const topic = {
  name: 'Basics',
  skills: [
    { _id: 's1', name: 'Functions' },
    { _id: 's2', name: 'Variables' },
  ],
};

const seedFile = (name) => readFileSync(new URL(`../seed/${name}`, import.meta.url));

// Every problem must be a 400 with a message that explains it
const rejects = (action, message) =>
  assert.throws(action, (error) => {
    assert.equal(error.status, 400);
    assert.match(error.message, message);
    return true;
  });

test('each question in the invalid example file is rejected for its own reason', () => {
  const items = JSON.parse(seedFile('invalid-questions.json'));
  const messages = [/exactly 4 answers/, /does not exist in the topic/, /from 0 to 3/];
  assert.equal(items.length, messages.length);
  items.forEach((item, i) => rejects(() => validateQuestion(item, topic), messages[i]));
});
