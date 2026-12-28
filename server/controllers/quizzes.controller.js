// Owner: Dev D (ד)
import mongoose from 'mongoose';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import User from '../models/User.js';

import {
  OPTIONS_PER_QUESTION,
  MAX_QUIZ_QUESTIONS,
  GENERAL_QUIZ_SHARE,
  MIN_GENERAL_QUIZ_QUESTIONS,
  QUIZ_TYPES,
} from '../constants.js';

// The most answers a submit may carry. Every answer must still be a real question of the
// program, with no question twice, so a course quiz can never send more than it has.
const MAX_ANSWERS = 500;

// How many questions a quiz gets, out of `available` that match it
function quizSize(type, available) {
  if (type === QUIZ_TYPES.GENERAL) {
    const share = Math.round(available * GENERAL_QUIZ_SHARE);
    return Math.min(available, Math.max(MIN_GENERAL_QUIZ_QUESTIONS, share));
  }
  return Math.min(available, MAX_QUIZ_QUESTIONS);
}

// Checks that the student is enrolled in the program. Returns an error to send, or null.
async function enrollmentError(studentId, programId) {
  const student = await User.findById(studentId);
  if (!student) return { status: 401, message: 'Student not found' };
  if (!student.programs.some((id) => id.equals(programId))) {
    return { status: 403, message: 'Student is not enrolled in the program' };
  }
  return null;
}

const isMissing = (value) => value === undefined || value === null;

// What the quiz is about, by type:
// general = the whole course (no topicId, no skillId)
// topic   = one topic (topicId only)
// focused = one skill (skillId only)
// Returns the question field and value to filter by (field: null = the whole course), or an error message.
function getQuizTarget(type, topicId, skillId) {
  if (type === QUIZ_TYPES.GENERAL) {
    if (!isMissing(topicId) || !isMissing(skillId)) {
      return { error: 'A general quiz does not take a topic ID or a skill ID' };
    }
    return { field: null };
  }

  if (type === QUIZ_TYPES.TOPIC) {
    if (!isMissing(skillId)) {
      return { error: 'A topic quiz does not take a skill ID' };
    }
    if (!mongoose.isObjectIdOrHexString(topicId)) {
      return { error: 'Valid topic ID is required' };
    }
    return { field: 'topicId', id: new mongoose.Types.ObjectId(topicId) };
  }

  // focused
  if (!isMissing(topicId)) {
    return { error: 'A focused quiz does not take a topic ID' };
  }
  if (!mongoose.isObjectIdOrHexString(skillId)) {
    return { error: 'Valid skill ID is required' };
  }
  return { field: 'skillId', id: new mongoose.Types.ObjectId(skillId) };
}

// Checks that the topic or the skill of the quiz belongs to the program
function targetInProgram(program, target) {
  if (target.field === 'topicId') {
    return program.topics.some((topic) => topic._id.equals(target.id));
  }
  if (target.field === 'skillId') {
    return program.topics.some((topic) =>
      topic.skills.some((skill) => skill._id.equals(target.id)),
    );
  }
  return true;
}

const targetNotFound = (target) =>
  target.field === 'topicId' ? 'Topic not found in program' : 'Skill not found in program';

const NO_QUESTIONS = {
  [QUIZ_TYPES.GENERAL]: 'This course has no questions yet',
  [QUIZ_TYPES.TOPIC]: 'This topic has no questions yet',
  [QUIZ_TYPES.FOCUSED]: 'This skill has no questions yet',
};

// Random order (Fisher-Yates)
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Takes up to `max` questions, one skill at a time in turn, so that a quiz on
// several skills is spread over all of them and not filled by one skill.
// Inside each skill the questions are random.
function pickAcrossSkills(questions, max) {
  const bySkill = new Map();
  for (const question of shuffle(questions)) {
    const key = question.skillId.toString();
    if (!bySkill.has(key)) bySkill.set(key, []);
    bySkill.get(key).push(question);
  }

  const groups = shuffle([...bySkill.values()]);
  const picked = [];

  while (picked.length < max && groups.some((group) => group.length > 0)) {
    for (const group of groups) {
      if (picked.length === max) break;
      if (group.length > 0) picked.push(group.pop());
    }
  }

  return shuffle(picked);
}

export async function startQuiz(req, res, next) {
  try {
    const { programId, type, topicId, skillId } = req.body || {};
    const studentId = req.user.id;

    // Validate program ID
    if (!mongoose.isObjectIdOrHexString(programId)) {
      return res.status(400).json({
        message: 'Invalid program ID',
      });
    }

    // Validate quiz type
    if (!Object.values(QUIZ_TYPES).includes(type)) {
      return res.status(400).json({
        message: 'Invalid quiz type',
      });
    }

    // Validate topicId / skillId for this quiz type
    const target = getQuizTarget(type, topicId, skillId);

    if (target.error) {
      return res.status(400).json({
        message: target.error,
      });
    }

    // Check if the program exists
    const program = await Program.findById(programId);

    if (!program) {
      return res.status(404).json({
        message: 'Program not found',
      });
    }

    // Check if the student exists
    const student = await User.findById(studentId);

    if (!student) {
      return res.status(401).json({
        message: 'Student not found',
      });
    }

    // Check enrollment
    const isEnrolled = student.programs.some((id) => id.equals(programId));

    if (!isEnrolled) {
      return res.status(403).json({
        message: 'Student is not enrolled in the program',
      });
    }

    // The topic or the skill must belong to this program
    if (!targetInProgram(program, target)) {
      return res.status(404).json({
        message: targetNotFound(target),
      });
    }

    // Create filter object: the whole course (general), one topic (topic) or one skill (focused)
    const filter = { program: program._id };

    if (target.field) {
      filter[target.field] = target.id;
    }

    // All the matching questions, without correct answers
    const pool = await Question.find(filter).select('-correctAnswer').lean();

    // Check if there are no questions
    if (pool.length === 0) {
      return res.status(404).json({
        message: NO_QUESTIONS[type],
      });
    }

    // Random questions, spread over the skills: 60% of the course for a general quiz,
    // up to 10 for a topic or a skill
    const questions = pickAcrossSkills(pool, quizSize(type, pool.length));

    // Return questions to client
    return res.status(200).json({
      message: 'Quiz started successfully',
      type,
      questions,
    });
  } catch (error) {
    next(error);
  }
}

// TODO: Submit quiz, calculate score and save result
export async function submitQuiz(req, res, next) {
  try {
    const { programId, type, topicId, skillId, answers } = req.body || {};
    const studentId = req.user.id;

    // Step 1: Validate input
    // Validate program ID
    if (!mongoose.isObjectIdOrHexString(programId)) {
      return res.status(400).json({
        message: 'Invalid program ID',
      });
    }

    // Validate quiz type
    if (!Object.values(QUIZ_TYPES).includes(type)) {
      return res.status(400).json({
        message: 'Invalid quiz type',
      });
    }

    // Validate topicId / skillId for this quiz type
    const target = getQuizTarget(type, topicId, skillId);

    if (target.error) {
      return res.status(400).json({
        message: target.error,
      });
    }

    if (!Array.isArray(answers) || answers.length === 0 || answers.length > MAX_ANSWERS) {
      return res.status(400).json({
        message: 'Invalid answers array',
      });
    }

    const validAnswers = answers.every(
      (answer) =>
        answer !== null &&
        typeof answer === 'object' &&
        mongoose.isObjectIdOrHexString(answer.questionId) &&
        Number.isInteger(answer.selected) &&
        answer.selected >= 0 &&
        answer.selected < OPTIONS_PER_QUESTION,
    );

    if (!validAnswers) {
      return res.status(400).json({
        message: 'Invalid answer format',
      });
    }

    // Step 2: Check enrollment

    const program = await Program.findById(programId);

    if (!program) {
      return res.status(404).json({
        message: 'Program not found',
      });
    }

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(401).json({
        message: 'Student not found',
      });
    }

    const isEnrolled = student.programs.some((id) => id.equals(programId));

    if (!isEnrolled) {
      return res.status(403).json({
        message: 'Student is not enrolled in the program',
      });
    }

    // The topic or the skill must belong to this program
    if (!targetInProgram(program, target)) {
      return res.status(404).json({
        message: targetNotFound(target),
      });
    }

    //step3-check question duplicates

    const questionIds = answers.map((answer) => answer.questionId.toLowerCase());
    const uniqueQuestionIds = new Set(questionIds);
    if (uniqueQuestionIds.size !== questionIds.length) {
      return res.status(400).json({
        message: 'Duplicate question IDs found in answers',
      });
    }

    // Step 4: Fetch questions

    const questions = await Question.find({
      _id: { $in: questionIds },
      program: programId,
    });

    if (questions.length !== answers.length) {
      return res.status(400).json({
        message: 'Some questions are invalid or do not belong to the program',
      });
    }

    // Every question must belong to the quiz's topic (topic) or skill (focused)
    const allInTarget = !target.field || questions.every((q) => q[target.field].equals(target.id));

    if (!allInTarget) {
      return res.status(400).json({
        message:
          target.field === 'topicId'
            ? 'All questions must belong to the selected topic'
            : 'All questions must belong to the selected skill',
      });
    }
    // Step 5: Check answers

    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

    const checkedAnswers = answers.map((answer) => {
      const question = questionMap.get(answer.questionId.toLowerCase());

      return {
        question: question._id,
        skillId: question.skillId,
        selected: answer.selected,
        isCorrect: answer.selected === question.correctAnswer,
      };
    });
    // Step 6: Calculate score
    const totalQuestions = checkedAnswers.length;
    const correctCount = checkedAnswers.filter((a) => a.isCorrect).length;
    const score = Math.round((correctCount / totalQuestions) * 100);

    // Step 7: Calculate skill results

    const skillNames = new Map();

    for (const topic of program.topics) {
      for (const skill of topic.skills) {
        skillNames.set(skill._id.toString(), skill.name);
      }
    }

    const skillMap = new Map();

    for (const answer of checkedAnswers) {
      const skillId = answer.skillId.toString();

      if (!skillMap.has(skillId)) {
        skillMap.set(skillId, {
          skillId,
          skillName: skillNames.get(skillId) || 'Unknown skill',
          total: 0,
          correct: 0,
        });
      }

      const skill = skillMap.get(skillId);

      skill.total++;

      if (answer.isCorrect) {
        skill.correct++;
      }
    }

    const skills = Array.from(skillMap.values()).map((skill) => ({
      ...skill,
      score: Math.round((skill.correct / skill.total) * 100),
    }));
    // Step 8: Save result

    const result = await Result.create({
      student: studentId,
      program: programId,
      type,
      score,
      answers: checkedAnswers,
    });

    // Step 9: Return response
    const mistakes = checkedAnswers
      .filter((answer) => !answer.isCorrect)
      .map((answer) => {
        const question = questionMap.get(answer.question.toString());

        return {
          questionId: question._id,
          question: question.question,
          code: question.code,
          language: question.language,
          skillId: question.skillId,
          options: question.options,
          codeOptions: question.codeOptions,
          selected: answer.selected,
          correctAnswer: question.correctAnswer,
        };
      });

    // Step 9: Return response

    return res.status(201).json({
      message: 'Quiz submitted successfully',
      resultId: result._id,
      score,
      totalQuestions,
      correctCount,
      skills,
      mistakes,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/quizzes/check - practice mode (a topic quiz): checks one answer right away,
// so the student sees at once if it is right and which answer is. Saves nothing:
// the whole practice is saved at the end, with submit, like every quiz.
export async function checkAnswer(req, res, next) {
  try {
    const { programId, questionId, selected } = req.body || {};

    if (!mongoose.isObjectIdOrHexString(programId)) {
      return res.status(400).json({ message: 'Invalid program ID' });
    }
    if (!mongoose.isObjectIdOrHexString(questionId)) {
      return res.status(400).json({ message: 'Invalid question ID' });
    }
    if (!Number.isInteger(selected) || selected < 0 || selected >= OPTIONS_PER_QUESTION) {
      return res.status(400).json({ message: 'Invalid answer' });
    }

    const notEnrolled = await enrollmentError(req.user.id, programId);
    if (notEnrolled) {
      return res.status(notEnrolled.status).json({ message: notEnrolled.message });
    }

    const question = await Question.findOne({ _id: questionId, program: programId })
      .select('correctAnswer')
      .lean();

    if (!question) {
      return res.status(404).json({ message: 'Question not found in program' });
    }

    return res.status(200).json({
      isCorrect: selected === question.correctAnswer,
      correctAnswer: question.correctAnswer,
    });
  } catch (error) {
    next(error);
  }
}
