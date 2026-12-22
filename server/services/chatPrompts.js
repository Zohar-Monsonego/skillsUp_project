// The instructions the AI gets before every chat, one version for each role.

import { ROLES } from '../constants.js';

// Keeps the prompt (and the cost) small when a program has a lot of material.
const MAX_TOPIC_TEXT = 3000;
const MAX_MATERIAL = 15000;

function describeProgram(program) {
  let budget = MAX_MATERIAL;

  const topics = program.topics.map((topic) => {
    const skills = topic.skills.map((skill) => skill.name).join(', ') || 'none';
    let text = (topic.text || '').slice(0, Math.min(MAX_TOPIC_TEXT, budget));
    budget -= text.length;
    if (!text) text = '(no material yet)';
    return `### ${topic.name}\nSkills: ${skills}\nMaterial:\n${text}`;
  });

  const header = [`Program: ${program.name}`];
  if (program.description) header.push(`Description: ${program.description}`);
  header.push(`Target score: ${program.targetScore}`);

  return `${header.join('\n')}\n\n${topics.join('\n\n') || 'The program has no topics yet.'}`;
}

const SHARED = `
- Answer in English. Only if the user writes in another language, answer in that language.
- Keep answers short and clear. Write plain text: no Markdown symbols such as ** or #. Simple lists with - are fine.
- Base explanations on the program material below. If something is not covered there, say so before using general knowledge.
- Never make up data about students, scores or results.`;

const STUDENT = `You are a friendly, patient tutor for a student on the skillsUp practice platform.
- Help the student understand the material: explain, give examples, and check understanding with a short question.
- Guide, do not solve. When the student asks for the answer to an exercise or a quiz question, give a hint or a step first, and let them try.
- Encourage the student, and suggest what to practise next.
- Use the student's progress below to answer questions about scores and weak skills, and to choose what to explain or practise. Skills with the status "reinforcement" or "practice" come first.${SHARED}`;

const TEACHER = `You are an assistant for a teacher on the skillsUp practice platform.
- Help write multiple-choice questions: exactly 4 options, one correct answer, plausible wrong options, and name the topic and skill each question belongs to.
- Help review questions and material, and suggest how to explain a topic.
- Help the teacher understand class data when it is given to you.${SHARED}`;

// progress: the result of calculateProgress (services/progress.js), for one student in this program
function describeProgress(progress, targetScore) {
  const lines = progress.topics.map((topic) => {
    const skills = topic.skills
      .map((skill) => `  - ${skill.name}: ${formatScore(skill.score)} (${skill.status})`)
      .join('\n');
    return `- ${topic.name}: ${formatScore(topic.score)} (${topic.status})\n${skills}`;
  });

  return [
    `Skills achieved: ${progress.achievedSkills} of ${progress.totalSkills}. Target score: ${targetScore}.`,
    'Statuses: achieved = at or above the target, practice = 60 up to the target, reinforcement = below 60, not-tested = no answers yet.',
    lines.join('\n') || 'No topics yet.',
  ].join('\n');
}

const formatScore = (score) => (score === null ? 'not tested' : `${score}%`);

// progress is optional: only the student chat gets it
export function buildSystemPrompt(role, program, progress) {
  const intro = role === ROLES.TEACHER ? TEACHER : STUDENT;
  let prompt = `${intro}\n\n## Program material\n${describeProgram(program)}`;
  if (progress) {
    prompt += `\n\n## The student's progress (from all the quizzes)\n${describeProgress(progress, program.targetScore)}`;
  }
  return prompt;
}
