// Owner: Dev B (ב)

import { OPTIONS_PER_QUESTION } from '../constants.js';

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';

// Checks a questions file before anything is saved.
// Returns the questions ready to save, or throws a 400 that says which question is wrong and why.
export function parseQuestions(buffer, topic) {
  let list;
  try {
    // A leading BOM (added by some editors) is not part of the JSON
    list = JSON.parse(buffer.toString('utf8').replace(/^\uFEFF/, ''));
  } catch {
    throw invalid('The file is not valid JSON');
  }
  if (!Array.isArray(list) || list.length === 0) {
    throw invalid('The file must contain a list of questions');
  }

  const skillIds = new Map(topic.skills.map((skill) => [skill.name.trim().toLowerCase(), skill._id]));

  return list.map((item, index) => {
    const label = `Question ${index + 1}`;
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw invalid(`${label}: must be an object`);
    }
    if (!isText(item.question)) throw invalid(`${label}: the question text is missing`);

    const skillId = isText(item.skill) ? skillIds.get(item.skill.trim().toLowerCase()) : undefined;
    if (!skillId) {
      throw invalid(`${label}: the skill "${item.skill ?? ''}" does not exist in the topic "${topic.name}"`);
    }

    const { options, correctAnswer } = item;
    if (!Array.isArray(options) || options.length !== OPTIONS_PER_QUESTION || !options.every(isText)) {
      throw invalid(`${label}: it needs exactly ${OPTIONS_PER_QUESTION} answers, and none of them can be empty`);
    }
    if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= OPTIONS_PER_QUESTION) {
      throw invalid(`${label}: correctAnswer must be a number from 0 to ${OPTIONS_PER_QUESTION - 1}`);
    }

    return { skillId, question: item.question.trim(), options: options.map((o) => o.trim()), correctAnswer };
  });
}
