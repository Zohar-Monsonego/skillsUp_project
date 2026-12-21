// Owner: Dev D (ד)
import mongoose from 'mongoose';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import User from '../models/User.js';

import { OPTIONS_PER_QUESTION, MAX_QUIZ_QUESTIONS, QUIZ_TYPES } from '../constants.js';

export async function startQuiz(req, res, next) {
  try {
    const { programId, type, skillId } = req.body || {};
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

    // Validate focused quiz
    if (type === QUIZ_TYPES.FOCUSED && !mongoose.isObjectIdOrHexString(skillId)) {
      return res.status(400).json({
        message: 'Valid skill ID is required',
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

    // Create filter object
    const filter = {
      program: new mongoose.Types.ObjectId(programId),
    };

    if (type === QUIZ_TYPES.FOCUSED) {
      filter.skillId = new mongoose.Types.ObjectId(skillId);
    }

    // Get random questions without correct answers
    const questions = await Question.aggregate([
      { $match: filter },
      { $sample: { size: MAX_QUIZ_QUESTIONS } },
      { $project: { correctAnswer: 0 } },
    ]);

    // Check if questions array is empty
    if (questions.length === 0) {
      return res.status(404).json({
        message: 'No questions found for the given criteria',
      });
    }

    // Return questions to client
    return res.status(200).json({
      message: 'Quiz started successfully',
      questions,
    });
  } catch (error) {
    next(error);
  }
}

// TODO: Submit quiz, calculate score and save result
export async function submitQuiz(req, res, next) {
  try {
    const { programId, type, answers } = req.body || {};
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
    if (!Array.isArray(answers) || answers.length === 0 || answers.length > MAX_QUIZ_QUESTIONS) {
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

    if (type === QUIZ_TYPES.FOCUSED) {
      const skillIds = new Set(questions.map((q) => q.skillId.toString()));

      if (skillIds.size !== 1) {
        return res.status(400).json({
          message: 'Focused quiz must contain questions from one skill',
        });
      }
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
          skillId: question.skillId,
          options: question.options,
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
