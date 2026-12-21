// Owner: Dev D (ד)
import mongoose from 'mongoose';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import User from '../models/User.js';

import {
  OPTIONS_PER_QUESTION,
  MAX_QUIZ_QUESTIONS,
  QUIZ_TYPES
} from '../constants.js';

export async function startQuiz(req, res, next) {
  try {
    const { programId, type, skillId } = req.body || {};
    const studentId = req.user.id;

    // Validate program ID
    if (!mongoose.isObjectIdOrHexString(programId)) {
      return res.status(400).json({
        message: 'Invalid program ID'
      });
    }

    // Validate quiz type
    if (!Object.values(QUIZ_TYPES).includes(type)) {
      return res.status(400).json({
        message: 'Invalid quiz type'
      });
    }

    // Validate focused quiz
    if (
      type === QUIZ_TYPES.FOCUSED &&
      !mongoose.isObjectIdOrHexString(skillId)
    ) {
      return res.status(400).json({
        message: 'Valid skill ID is required'
      });
    }

    // Check if the program exists
    const program = await Program.findById(programId);

    if (!program) {
      return res.status(404).json({
        message: 'Program not found'
      });
    }

    // Check if the student exists
    const student = await User.findById(studentId);

    if (!student) {
      return res.status(401).json({
        message: 'Student not found'
      });
    }

    // Check enrollment
    const isEnrolled = student.programs.some(
      id => id.equals(programId)
    );

    if (!isEnrolled) {
      return res.status(403).json({
        message: 'Student is not enrolled in the program'
      });
    }

    // Create filter object
    const filter = {
      program: new mongoose.Types.ObjectId(programId)
    };

    if (type === QUIZ_TYPES.FOCUSED) {
      filter.skillId = new mongoose.Types.ObjectId(skillId);
    }

    // Get random questions without correct answers
    const questions = await Question.aggregate([
      { $match: filter },
      { $sample: { size: MAX_QUIZ_QUESTIONS } },
      { $project: { correctAnswer: 0 } }
    ]);

    // Check if questions array is empty
    if (questions.length === 0) {
      return res.status(404).json({
        message: 'No questions found for the given criteria'
      });
    }

    // Return questions to client
    return res.status(200).json({
      message: 'Quiz started successfully',
      questions
    });

  } catch (error) {
    next(error);
  }
}

// TODO: Submit quiz, calculate score and save result
export async function submitQuiz(req, res) {
  res.status(501).json({
    message: 'TODO (Dev D): submitQuiz'
  });
}