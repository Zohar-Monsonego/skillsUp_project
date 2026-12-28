// The instructions the AI gets before every chat, one version for each role.

import { CODE_LANGUAGES, OPTIONS_PER_QUESTION, ROLES } from '../constants.js';

// Keeps the prompt (and the cost) small when a program has a lot of material.
const MAX_TOPIC_TEXT = 3000;
const MAX_MATERIAL = 15000;

function describeProgram(program) {
  let budget = MAX_MATERIAL;

  const topics = program.topics.map((topic) => {
    // Quoted, so the AI copies the exact names into the "skill" of a question
    const skills = topic.skills.map((skill) => `"${skill.name}"`).join(', ') || 'NO SKILLS';
    let text = (topic.text || '').slice(0, Math.min(MAX_TOPIC_TEXT, budget));
    budget -= text.length;
    // Not "no material": the AI read that as "no skills"
    if (!text) text = '(The teacher has not written a study text for this topic yet.)';
    return `### Topic: ${topic.name}\nSkills of this topic: ${skills}\nStudy text:\n${text}`;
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
- Help write multiple-choice questions: exactly ${OPTIONS_PER_QUESTION} options, one correct answer, and plausible wrong options.
- Help review questions and material, and suggest how to explain a topic.
- Help the teacher understand class data when it is given to you.${SHARED}`;

const LAST_OPTION = OPTIONS_PER_QUESTION - 1;

// Which topic and skills the questions use. Written by the code for this program, because
// the AI did not follow general rules such as "if there is only one topic, do not ask".
function describeQuestionTarget(program) {
  const topics = program.topics.filter((topic) => topic.skills.length > 0);
  const list = topics
    .map((topic) => `- Topic "${topic.name}": skills ${topic.skills.map((skill) => `"${skill.name}"`).join(', ')}`)
    .join('\n');

  if (topics.length === 0) {
    return 'No topic has skills yet, so questions cannot be imported. Tell the teacher to add skills to a topic first.';
  }
  if (topics.length === 1) {
    return `The program has one topic with skills, so ALL questions are for it. Do not ask which topic or which skill: write the questions right away.
${list}`;
  }
  return `Topics and their skills:
${list}
If the teacher named one of these topics (or one of its skills), write the questions right away. Otherwise ask only which topic, and write nothing else.`;
}

// The format of a questions file, as services/questionImport.js reads it
function describeImport(program) {
  return `## Writing questions
When the teacher asks for questions (to import, as a file, as JSON, or just "write questions"), answer with a questions file for one topic.

${describeQuestionTarget(program)}

Rules:
- Never ask which skill. Spread the questions over all the skills of the topic, unless the teacher names a skill.
- The whole answer is only the JSON: no text before or after it, no code fences (\`\`\`), no comments. The teacher copies the whole message into the file.
- A JSON array of question objects, and nothing around it (no program, description or wrapper object).
- Each object has these keys:
  - "question": the question text. Never put a code snippet of more than one line in it: use "code".
  - "skill": one of the skill names of the topic, written exactly as above. Never a topic name.
  - "options": exactly ${OPTIONS_PER_QUESTION} answer texts, without letters or numbers such as "a)" or "1.".
  - "correctAnswer": the index of the correct option, from 0 to ${LAST_OPTION} (0 is the first option). Mix the positions: in ${OPTIONS_PER_QUESTION} questions or more, use each index at least once, and never the same index twice in a row.
- Only for a question about code, also:
  - "code": the code snippet, shown under the question text, as a list of lines with their indentation, for example ["x = 5", "if x > 3:", "    print(\\"A\\")"].
  - "language": one of ${CODE_LANGUAGES.join(', ')}.
  - "codeOptions": when answers are code, ${OPTIONS_PER_QUESTION} true/false values, true for each option that is code. Lines of a code option are joined with \\n.
- Short code inside a sentence or an answer, like a variable or f(3), goes between backticks: \`f(3)\`.
- If the topic has no study text, write the questions about its skills from general knowledge.
- Only if the teacher asks for the questions as plain text, for reading or review, write them without JSON.

Example, for a topic with the skills "AI" and "prompting":
[
  {
    "question": "What is few-shot prompting?",
    "skill": "prompting",
    "options": [
      "Sending the same prompt several times",
      "Including a few examples of the desired input and output in the prompt",
      "Limiting the answer to a few words",
      "Asking a few unrelated questions in one prompt"
    ],
    "correctAnswer": 1
  }
]`;
}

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

const letter = (index) => String.fromCharCode(65 + index);

// A question and its answers as text, with their code (models/Question.js: code, codeOptions).
// fences: true for the AI (```python ... ```), false for what the chat shows the student,
// which is plain text: there the code keeps its lines and indentation without the fences.
const asCode = (code, language, fences) => (fences ? `\`\`\`${language ?? ''}\n${code}\n\`\`\`` : code);

export function questionText(question, { fences = true } = {}) {
  if (!question.code) return question.question;
  return `${question.question}\n\n${asCode(question.code, question.language, fences)}`;
}

export function optionText(question, index, { fences = true } = {}) {
  const option = question.options[index];
  if (!question.codeOptions?.[index]) return option;
  // On its own lines, so the first line of code is not glued to "B." or "My answer:"
  return `\n${asCode(option, question.language, fences)}`;
}

// For "Why was I wrong?": one question the student already answered, and the wrong choice.
// Only the study text of the question's topic is sent, so the explanation stays on it.
export function buildMistakePrompt(program, question, selected) {
  const topic = program.topics.find((item) => item._id.equals(question.topicId));
  const skill = topic?.skills.find((item) => item._id.equals(question.skillId));
  const text = (topic?.text || '').slice(0, MAX_TOPIC_TEXT) || '(No study text for this topic.)';
  const options = question.options
    .map((_, index) => `${letter(index)}. ${optionText(question, index)}`)
    .join('\n');

  return `You are a friendly, patient tutor on the skillsUp practice platform.
The student answered a multiple-choice question and chose a wrong answer. The student has already seen the correct answer.
Explain why the chosen answer is wrong and why the correct answer is right.
- Start with what was probably the mistake in the student's thinking, without judging.
- Then explain the idea behind the correct answer, in simple words, with a short example if it helps.
- If the question or the answers have code, point to the exact line or value that decides the answer, and trace what the code does step by step when that is the key.
- End with one short tip for remembering it next time.
- At most 150 words.${SHARED}

## The question
Program: ${program.name}
Topic: ${topic?.name ?? 'unknown'}
Skill: ${skill?.name ?? 'unknown'}

${questionText(question)}

${options}

The student chose: ${letter(selected)}. ${optionText(question, selected)}
The correct answer: ${letter(question.correctAnswer)}. ${optionText(question, question.correctAnswer)}

## Study text of the topic
${text}`;
}

// progress is optional: only the student chat gets it
export function buildSystemPrompt(role, program, progress) {
  const intro = role === ROLES.TEACHER ? TEACHER : STUDENT;
  let prompt = `${intro}\n\n## Program material\n${describeProgram(program)}`;
  // Last, so the AI follows it more closely
  if (role === ROLES.TEACHER) prompt += `\n\n${describeImport(program)}`;
  if (progress) {
    prompt += `\n\n## The student's progress (from all the quizzes)\n${describeProgress(progress, program.targetScore)}`;
  }
  return prompt;
}
