import { test } from 'node:test';
import assert from 'node:assert/strict';
import { average, calculateProgress, studentAverage } from '../services/progress.js';
import { QUIZ_TYPES, SKILL_STATUS } from '../constants.js';

const program = {
  _id: 'p1',
  name: 'JavaScript',
  targetScore: 80,
  topics: [
    {
      _id: 't1',
      name: 'Basics',
      skills: [
        { _id: 's1', name: 'Variables' },
        { _id: 's2', name: 'Functions' },
      ],
    },
    { _id: 't2', name: 'Advanced', skills: [{ _id: 's3', name: 'Promises' }] },
  ],
};

// A quiz result with `correct` right answers out of `total` on one skill
const result = (skillId, correct, total) => ({
  answers: Array.from({ length: total }, (_, i) => ({ skillId, isCorrect: i < correct })),
});

test('average ignores null scores and rounds', () => {
  assert.equal(average([100, null, 51]), 76);
});

test('average is null, not 0, when there are no scores', () => {
  assert.equal(average([]), null);
  assert.equal(average([null, null]), null);
});

test('studentAverage counts only general quizzes', () => {
  const results = [
    { type: QUIZ_TYPES.GENERAL, score: 90 },
    { type: QUIZ_TYPES.GENERAL, score: 70 },
    { type: QUIZ_TYPES.TOPIC, score: 0 },
    { type: QUIZ_TYPES.FOCUSED, score: 0 },
  ];
  assert.equal(studentAverage(results), 80);
});

test('without results everything is not tested and nothing is recommended', () => {
  const progress = calculateProgress(program, []);
  for (const topic of progress.topics) {
    assert.equal(topic.score, null);
    assert.equal(topic.status, SKILL_STATUS.NOT_TESTED);
    for (const skill of topic.skills) {
      assert.equal(skill.score, null);
      assert.equal(skill.status, SKILL_STATUS.NOT_TESTED);
    }
  }
  assert.equal(progress.recommended, null);
  assert.equal(progress.achievedSkills, 0);
  assert.equal(progress.totalSkills, 3);
});

test('the skill status changes exactly at the target and at 60', () => {
  const cases = [
    [80, SKILL_STATUS.ACHIEVED],
    [79, SKILL_STATUS.PRACTICE],
    [60, SKILL_STATUS.PRACTICE],
    [59, SKILL_STATUS.REINFORCEMENT],
    [0, SKILL_STATUS.REINFORCEMENT],
  ];
  for (const [score, status] of cases) {
    const [skill] = calculateProgress(program, [result('s1', score, 100)]).topics[0].skills;
    assert.equal(skill.score, score);
    assert.equal(skill.status, status, `score ${score}`);
  }
});

test('answers from several quizzes are added up per skill', () => {
  const progress = calculateProgress(program, [result('s1', 1, 1), result('s1', 0, 3)]);
  assert.equal(progress.topics[0].skills[0].score, 25);
});

test('a topic score is the average of its tested skills only', () => {
  const both = calculateProgress(program, [result('s1', 10, 10), result('s2', 5, 10)]);
  assert.equal(both.topics[0].score, 75);

  const one = calculateProgress(program, [result('s1', 10, 10)]);
  assert.equal(one.topics[0].score, 100);
});

test('the weakest tested skill that is below the target is recommended', () => {
  const progress = calculateProgress(program, [
    result('s1', 10, 10),
    result('s2', 7, 10),
    result('s3', 4, 10),
  ]);
  assert.equal(progress.recommended._id, 's3');
  assert.equal(progress.recommended.topicName, 'Advanced');
  assert.equal(progress.achievedSkills, 1);
});
