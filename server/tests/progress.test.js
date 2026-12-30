import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateProgress } from '../services/progress.js';
import { SKILL_STATUS } from '../constants.js';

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
