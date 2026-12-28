// Owner: Dev B (ב)

import { randomInt } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PdfFile from '../models/PdfFile.js';
import Conversation from '../models/Conversation.js';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { parseQuestions, validateQuestion } from '../services/questionImport.js';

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
    }),
  );

  res.json(result);
}

const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

// "/api/files/6b2c..." -> "6b2c...". Old "/uploads/..." addresses (files on disk) -> null
function fileIdFromUrl(url) {
  const match = url?.match(/^\/api\/files\/([a-f0-9]{24})$/);
  return match ? match[1] : null;
}

// Deletes the PDF of a topic: from MongoDB, or from disk for files uploaded before the move
async function deleteTopicPdf(pdfUrl) {
  if (!pdfUrl) return;
  const fileId = fileIdFromUrl(pdfUrl);
  if (fileId) {
    await PdfFile.deleteOne({ _id: fileId });
  } else {
    await unlink(path.join(uploadsDir, path.basename(pdfUrl))).catch(() => {});
  }
}

// No 0/O or 1/I, so the code is easy to copy by hand
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// For example "CYB-7K42": a prefix from the program name and 4 random characters
function makeJoinCode(name) {
  const prefix =
    name
      .replace(/[^a-z]/gi, '')
      .slice(0, 3)
      .toUpperCase() || 'PRG';
  const suffix = Array.from({ length: 4 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
  return `${prefix}-${suffix}`;
}

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

// Checks the fields of a program and returns them in a safe form
function readDetails(body) {
  const { name, description, targetScore = 80, topics = [], published } = body ?? {};
  const score = Number(targetScore);

  if (typeof name !== 'string' || !name.trim()) throw badRequest('Program name is required');
  if (targetScore === '' || !Number.isFinite(score) || score < 0 || score > 100) {
    throw badRequest('Target score must be between 0 and 100');
  }
  if (!Array.isArray(topics)) throw badRequest('Topics must be a list');
  assertNames(topics);
  return { name: name.trim(), description, targetScore: score, topics, published };
}

function conflict(message) {
  const error = new Error(message);
  error.status = 409;
  return error;
}

// Every topic and skill needs a name. The message tells the teacher what to fix.
function assertNames(topics) {
  topics.forEach((topic) => {
    if (typeof topic?.name !== 'string' || !topic.name.trim())
      throw badRequest('Every topic needs a name');
    (topic.skills ?? []).forEach((skill) => {
      if (typeof skill?.name !== 'string' || !skill.name.trim()) {
        throw badRequest(`Every skill in "${topic.name.trim()}" needs a name`);
      }
    });
  });
}

// The program as the client expects it (see CONVENTIONS.md)
function toResponse(program, questionCounts = new Map()) {
  const data = program.toObject ? program.toObject() : program;
  return {
    _id: data._id,
    name: data.name,
    description: data.description,
    targetScore: data.targetScore,
    joinCode: data.joinCode,
    published: data.published,
    topics: data.topics.map((topic) => ({
      ...topic,
      questionsCount: questionCounts.get(String(topic._id)) ?? 0,
    })),
  };
}

async function countQuestionsByTopic(programId) {
  const rows = await Question.aggregate([
    { $match: { program: programId } },
    { $group: { _id: '$topicId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
}

// Creates a draft (published: false) with a unique joinCode
export async function createProgram(req, res) {
  const details = readDetails(req.body);

  // Take only the fields the teacher is allowed to set
  const data = {
    teacher: req.user.id,
    name: details.name,
    description: details.description,
    targetScore: details.targetScore,
    topics: details.topics.map((topic) => ({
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

  res.status(201).json(toResponse(program));
}

// Returns one program for editing. programOwner already loaded it into req.program
export async function getProgram(req, res) {
  res.json(toResponse(req.program, await countQuestionsByTopic(req.program._id)));
}

// A skill that students already answered cannot be deleted, because their progress points to it.
// Renaming is fine. Removing a topic removes its skills, so they are checked too.
async function assertNothingPracticed(programId, removedSkills) {
  if (removedSkills.length === 0) return;

  const practiced = new Set(
    (
      await Result.distinct('answers.skillId', {
        program: programId,
        'answers.skillId': { $in: removedSkills.map((skill) => skill._id) },
      })
    ).map(String),
  );
  const blocked = removedSkills.filter((skill) => practiced.has(String(skill._id)));
  if (blocked.length === 0) return;

  const [first, ...others] = blocked;
  const what = first.topicRemoved ? `the topic "${first.topic.name}"` : `the skill "${first.name}"`;
  const more = others.length ? ` (and ${others.length} more)` : '';
  throw conflict(
    `You cannot delete ${what}${more}, because students have already practiced it. You can rename it instead.`,
  );
}

// Questions and PDF files of removed topics and skills have no use any more
async function cleanUpRemoved(programId, removedTopics, removedSkills) {
  if (removedTopics.length === 0 && removedSkills.length === 0) return;

  await Question.deleteMany({
    program: programId,
    $or: [
      { topicId: { $in: removedTopics.map((topic) => topic._id) } },
      { skillId: { $in: removedSkills.map((skill) => skill._id) } },
    ],
  });
  await Promise.all(removedTopics.map((topic) => deleteTopicPdf(topic.pdfUrl)));
}

// A program can be published only with a topic, a skill and a question
async function assertCanPublish(program) {
  if (program.topics.length === 0) throw badRequest('Add at least one topic before publishing');
  if (!program.topics.some((topic) => topic.skills.length > 0)) {
    throw badRequest('Add at least one skill before publishing');
  }
  if ((await Question.countDocuments({ program: program._id })) === 0) {
    throw badRequest('Import at least one question before publishing');
  }
}

// Updates the details and the topics.
// Topics and skills that arrive with their _id keep it, because results point to skill ids.
// Ones without an _id are new. Ones that are missing from the request are removed.
// Blocking deletes of skills that have results is added on day 5.
export async function updateProgram(req, res) {
  const program = req.program;
  const details = readDetails(req.body);

  const findById = (list, id) =>
    id ? list.find((item) => String(item._id) === String(id)) : undefined;

  const kept = new Set(details.topics.map((topic) => String(topic?._id)));
  const keptSkills = new Set(
    details.topics.flatMap((topic) => (topic?.skills ?? []).map((skill) => String(skill?._id))),
  );
  const removedTopics = program.topics.filter((topic) => !kept.has(String(topic._id)));
  const removedSkills = program.topics.flatMap((topic) =>
    topic.skills
      .filter((skill) => !keptSkills.has(String(skill._id)))
      .map((skill) => ({
        _id: skill._id,
        name: skill.name,
        topic,
        topicRemoved: removedTopics.includes(topic),
      })),
  );
  await assertNothingPracticed(program._id, removedSkills);

  const topics = details.topics.map((incoming) => {
    const topic = findById(program.topics, incoming?._id);
    if (incoming?._id && !topic)
      throw badRequest('One of the topics does not exist in this program');

    const skillsIn = incoming?.skills ?? [];
    const skills = skillsIn.map((skillIn) => {
      const skill = findById(topic?.skills ?? [], skillIn?._id);
      if (skillIn?._id && !skill)
        throw badRequest('One of the skills does not exist in this topic');
      return skill ? { _id: skill._id, name: skillIn.name } : { name: skillIn?.name };
    });

    const text = typeof incoming?.text === 'string' ? incoming.text : topic?.text;
    return topic
      ? {
          _id: topic._id,
          name: incoming.name,
          text,
          pdfUrl: topic.pdfUrl,
          pdfName: topic.pdfName,
          skills,
        }
      : { name: incoming?.name, text, skills };
  });

  program.set({ name: details.name, targetScore: details.targetScore, topics });
  if (typeof details.description === 'string') program.description = details.description;
  if (typeof details.published === 'boolean') {
    if (details.published) await assertCanPublish(program);
    program.published = details.published;
  }
  await program.save();
  await cleanUpRemoved(program._id, removedTopics, removedSkills);

  res.json(toResponse(program, await countQuestionsByTopic(program._id)));
}

// Saves the PDF of a topic in MongoDB, and keeps its address and original name in the topic
export async function uploadTopicPdf(req, res) {
  const topic = req.program.topics.id(req.params.topicId);
  if (!topic) return res.status(404).json({ message: 'Topic not found' });

  // Multer reads the name as latin1, so a Hebrew file name has to be converted back
  const name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');

  const file = await PdfFile.create({
    name,
    contentType: 'application/pdf',
    size: req.file.size,
    data: req.file.buffer,
  });

  // A new upload always gets a new id (and address), so a cached old file is never shown
  const oldUrl = topic.pdfUrl;
  topic.pdfUrl = `/api/files/${file._id}`;
  topic.pdfName = name;
  await req.program.save();

  await deleteTopicPdf(oldUrl);
  res.json({ pdfUrl: topic.pdfUrl, pdfName: topic.pdfName });
}

// Saves the questions of a JSON file in one topic. One invalid question -> nothing is saved.
// The questions are added to the ones the topic already has.
export async function importQuestions(req, res) {
  const topic = req.program.topics.id(req.params.topicId);
  if (!topic) return res.status(404).json({ message: 'Topic not found' });

  const questions = parseQuestions(req.file.buffer, topic);
  await Question.insertMany(
    questions.map((question) => ({ ...question, program: req.program._id, topicId: topic._id })),
  );

  res.status(201).json({ imported: questions.length });
}

// ----- The question editor (client: ProgramBuilder/QuestionEditor.jsx) -----

// The fields that are only stored when used (see validateQuestion)
const OPTIONAL_FIELDS = ['code', 'language', 'codeOptions'];

// A question as the editor reads and sends it: the skill by name, like in a questions file
function toEditorQuestion(question, topic) {
  const skill = topic.skills.find((item) => item._id.equals(question.skillId));
  return {
    _id: question._id,
    skill: skill?.name ?? '',
    question: question.question,
    code: question.code ?? '',
    language: question.language ?? null,
    options: question.options,
    codeOptions: question.codeOptions ?? null,
    correctAnswer: question.correctAnswer,
  };
}

async function topicQuestions(program, topic) {
  const questions = await Question.find({ program: program._id, topicId: topic._id })
    .sort({ _id: 1 }) // the order they were added
    .lean();
  return questions.map((question) => toEditorQuestion(question, topic));
}

// GET /api/programs/:id/topics/:topicId/questions - every question of the topic, with its answer
export async function listTopicQuestions(req, res) {
  const topic = req.program.topics.id(req.params.topicId);
  if (!topic) return res.status(404).json({ message: 'Topic not found' });
  res.json(await topicQuestions(req.program, topic));
}

// PUT /api/programs/:id/topics/:topicId/questions
// body: { questions: [...], deleted: [ids] }. questions holds only the new questions (no _id)
// and the changed ones (with their _id). Like the import: one invalid question -> nothing is saved.
// Answers with the topic's questions after the save.
export async function saveTopicQuestions(req, res) {
  const topic = req.program.topics.id(req.params.topicId);
  if (!topic) return res.status(404).json({ message: 'Topic not found' });

  const { questions = [], deleted = [] } = req.body ?? {};
  if (!Array.isArray(questions) || !Array.isArray(deleted)) {
    throw badRequest('questions and deleted must be lists');
  }

  // Every id must be a question of this topic, and appear only once
  const ids = [...questions.filter((item) => item?._id).map((item) => item._id), ...deleted];
  if (!ids.every((id) => mongoose.isObjectIdOrHexString(id))) throw badRequest('Invalid question id');
  if (new Set(ids.map(String)).size !== ids.length) throw badRequest('A question appears twice');

  // All are checked before anything is written. The label is the question's number in the editor.
  const checked = questions.map((item) => ({
    _id: item?._id,
    data: validateQuestion(item, topic, `Question ${item?.number ?? ''}`.trim()),
  }));

  const scope = { program: req.program._id, topicId: topic._id };
  if (ids.length > 0) {
    const found = await Question.countDocuments({ ...scope, _id: { $in: ids } });
    if (found !== ids.length) throw badRequest('Some questions are not in this topic');
  }

  const operations = checked.map(({ _id, data }) => {
    if (!_id) return { insertOne: { document: { ...data, ...scope } } };
    // A field the question no longer uses (code removed, answers back to text) is removed
    const unset = Object.fromEntries(
      OPTIONAL_FIELDS.filter((field) => !(field in data)).map((field) => [field, '']),
    );
    const update = { $set: data };
    if (Object.keys(unset).length > 0) update.$unset = unset;
    return { updateOne: { filter: { ...scope, _id }, update } };
  });
  if (deleted.length > 0) {
    operations.push({ deleteMany: { filter: { ...scope, _id: { $in: deleted } } } });
  }
  if (operations.length > 0) await Question.bulkWrite(operations);

  res.json(await topicQuestions(req.program, topic));
}

// Deletes a program and everything that belongs to it:
// its questions, results, AI chats and PDF files, and its place in every student's list.
export async function deleteProgram(req, res) {
  const program = req.program;
  const pdfUrls = program.topics.map((topic) => topic.pdfUrl);

  // The program first, so nobody can open or join it while the rest is cleaned up
  await program.deleteOne();

  await Promise.all([
    Question.deleteMany({ program: program._id }),
    Result.deleteMany({ program: program._id }),
    Conversation.deleteMany({ program: program._id }),
    User.updateMany({ programs: program._id }, { $pull: { programs: program._id } }),
    ...pdfUrls.map((pdfUrl) => deleteTopicPdf(pdfUrl)),
  ]);

  res.json({ message: 'Program deleted' });
}
