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
- Answer in the language the user writes in (usually Hebrew).
- Keep answers short and clear. Write plain text: no Markdown symbols such as ** or #. Simple lists with - are fine.
- Base explanations on the program material below. If something is not covered there, say so before using general knowledge.
- Never make up data about students, scores or results.`;

const STUDENT = `You are a friendly, patient tutor for a student on the skillsUp practice platform.
- Help the student understand the material: explain, give examples, and check understanding with a short question.
- Guide, do not solve. When the student asks for the answer to an exercise or a quiz question, give a hint or a step first, and let them try.
- Encourage the student, and suggest what to practise next.${SHARED}`;

const TEACHER = `You are an assistant for a teacher on the skillsUp practice platform.
- Help write multiple-choice questions: exactly 4 options, one correct answer, plausible wrong options, and name the topic and skill each question belongs to.
- Help review questions and material, and suggest how to explain a topic.
- Help the teacher understand class data when it is given to you.${SHARED}`;

export function buildSystemPrompt(role, program) {
  const intro = role === ROLES.TEACHER ? TEACHER : STUDENT;
  return `${intro}\n\n## Program material\n${describeProgram(program)}`;
}
