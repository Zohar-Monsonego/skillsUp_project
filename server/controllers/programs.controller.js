// Owner: Dev B (ב)

import { randomInt } from 'node:crypto';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

// The logged-in teacher's programs, with their counts
export async function listPrograms(req, res) {
  const programs = await Program.find({ teacher: req.user.id }).lean();

  const result = await Promise.all(
    programs.map(async (program) => {
      const [studentsCount, questionsCount] = await Promise.all([
        User.countDocuments({ programs: program._id }),
        Question.countDocuments({ program: program._id }),
      ]);

      return {
        _id: program._id,
        name: program.name,
        joinCode: program.joinCode,
        published: program.published,
        studentsCount,
        topicsCount: program.topics.length,
        questionsCount,
      };
    })
  );

  res.json(result);
}

// No 0/O or 1/I, so the code is easy to copy by hand
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// For example "CYB-7K42": a prefix from the program name and 4 random characters
function makeJoinCode(name) {
  const prefix = name.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() || 'PRG';
  const suffix = Array.from({ length: 4 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
  return `${prefix}-${suffix}`;
}

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

// Creates a draft (published: false) with a unique joinCode
export async function createProgram(req, res) {
  const { name, description, targetScore = 80, topics = [] } = req.body ?? {};
  const score = Number(targetScore);

  if (typeof name !== 'string' || !name.trim()) throw badRequest('Program name is required');
  if (targetScore === '' || !Number.isFinite(score) || score < 0 || score > 100) {
    throw badRequest('Target score must be between 0 and 100');
  }
  if (!Array.isArray(topics)) throw badRequest('Topics must be a list');

  // Take only the fields the teacher is allowed to set
  const data = {
    teacher: req.user.id,
    name: name.trim(),
    description,
    targetScore: score,
    topics: topics.map((topic) => ({
      name: topic?.name,
      skills: (topic?.skills ?? []).map((skill) => ({ name: skill?.name })),
    })),
  };

  // The code is random, so on the rare duplicate we try another one
  let program;
  for (let attempt = 1; !program; attempt += 1) {
    try {
      program = await Program.create({ ...data, joinCode: makeJoinCode(data.name) });
    } catch (error) {
      const duplicateCode = error.code === 11000 && error.keyPattern?.joinCode;
      if (!duplicateCode || attempt === 5) throw error;
    }
  }

  const saved = program.toObject();
  res.status(201).json({
    _id: saved._id,
    name: saved.name,
    description: saved.description,
    targetScore: saved.targetScore,
    joinCode: saved.joinCode,
    published: saved.published,
    topics: saved.topics.map((topic) => ({ ...topic, questionsCount: 0 })),
  });
}

// TODO: Returns one program for editing (req.program).
export async function getProgram(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): getProgram' });
}

// TODO: Updates details, topics and published. Keep existing topic and skill ids.
// Removing a topic or skill that already has results -> 409.
export async function updateProgram(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): updateProgram' });
}

// TODO: Saves the file address in topic.pdfUrl.
export async function uploadTopicPdf(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): uploadTopicPdf' });
}

// TODO: Uses services/questionImport.js. One invalid question -> nothing is saved.
export async function importQuestions(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): importQuestions' });
}