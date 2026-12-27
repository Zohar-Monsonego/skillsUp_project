// Owner: Dev B (ב)

import { CODE_LANGUAGES, MAX_CODE_LENGTH, OPTIONS_PER_QUESTION } from '../constants.js';

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isMissing = (value) => value === undefined || value === null;

// Code keeps its indentation: only Windows line ends, blank lines before it and spaces after it go
const cleanCode = (code) => code.replace(/\r\n?/g, '\n').replace(/^(?:[ \t]*\n)+/, '').trimEnd();

// "code" may be one string with \n, or a list of lines (easier to write by hand in JSON)
function readCode(value, label) {
  if (isMissing(value)) return undefined;
  const lines = Array.isArray(value) && value.every((line) => typeof line === 'string');
  if (typeof value !== 'string' && !lines) {
    throw invalid(`${label}: "code" must be text or a list of lines`);
  }
  const code = cleanCode(lines ? value.join('\n') : value);
  if (code.length > MAX_CODE_LENGTH) {
    throw invalid(`${label}: the code is longer than ${MAX_CODE_LENGTH} characters`);
  }
  return code || undefined; // empty code = a question without code
}

function readLanguage(value, label) {
  if (isMissing(value)) return undefined;
  const language = typeof value === 'string' ? value.trim().toLowerCase() : value;
  if (!CODE_LANGUAGES.includes(language)) {
    throw invalid(`${label}: "language" must be one of: ${CODE_LANGUAGES.join(', ')}`);
  }
  return language;
}

function readCodeOptions(value, label) {
  if (isMissing(value)) return undefined;
  if (
    !Array.isArray(value) ||
    value.length !== OPTIONS_PER_QUESTION ||
    !value.every((flag) => typeof flag === 'boolean')
  ) {
    throw invalid(`${label}: "codeOptions" must be a list of ${OPTIONS_PER_QUESTION} true/false values`);
  }
  return value;
}

// Checks one question: from a questions file, and (later) from the question editor.
// Returns it ready to save, or throws a 400 that says what is wrong.
// label starts every error message, for example "Question 3".
export function validateQuestion(item, topic, label = 'The question') {
  if (typeof item !== 'object' || item === null || Array.isArray(item)) {
    throw invalid(`${label}: must be an object`);
  }
  if (!isText(item.question)) throw invalid(`${label}: the question text is missing`);

  const skillName = isText(item.skill) ? item.skill.trim().toLowerCase() : '';
  const skill = topic.skills.find((s) => s.name.trim().toLowerCase() === skillName);
  if (!skill) {
    throw invalid(`${label}: the skill "${item.skill ?? ''}" does not exist in the topic "${topic.name}"`);
  }

  const { options, correctAnswer } = item;
  if (!Array.isArray(options) || options.length !== OPTIONS_PER_QUESTION || !options.every(isText)) {
    throw invalid(`${label}: it needs exactly ${OPTIONS_PER_QUESTION} answers, and none of them can be empty`);
  }
  if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= OPTIONS_PER_QUESTION) {
    throw invalid(`${label}: correctAnswer must be a number from 0 to ${OPTIONS_PER_QUESTION - 1}`);
  }

  const code = readCode(item.code, label);
  const codeOptions = readCodeOptions(item.codeOptions, label);
  const isCodeOption = (index) => Boolean(codeOptions?.[index]);
  if (options.some((option, index) => isCodeOption(index) && option.length > MAX_CODE_LENGTH)) {
    throw invalid(`${label}: an answer is longer than ${MAX_CODE_LENGTH} characters`);
  }

  const question = {
    skillId: skill._id,
    question: item.question.trim(),
    options: options.map((option, index) => (isCodeOption(index) ? cleanCode(option) : option.trim())),
    correctAnswer,
  };
  // Only stored when used, so a plain question looks exactly as before
  if (code) {
    question.code = code;
    const language = readLanguage(item.language, label);
    if (language) question.language = language;
  }
  if (codeOptions?.some(Boolean)) question.codeOptions = codeOptions;
  return question;
}

// Checks a questions file before anything is saved.
// Returns the questions ready to save, or throws a 400 that says which question is wrong and why.
export function parseQuestions(buffer, topic) {
  let list;
  try {
    // A leading BOM (added by some editors) is not part of the JSON
    list = JSON.parse(buffer.toString('utf8').replace(/^﻿/, ''));
  } catch {
    throw invalid('The file is not valid JSON');
  }
  if (!Array.isArray(list) || list.length === 0) {
    throw invalid('The file must contain a list of questions');
  }

  return list.map((item, index) => validateQuestion(item, topic, `Question ${index + 1}`));
}
