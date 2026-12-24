// Owner: Dev B (ב)
// Deletes programs with their questions, results and PDF files. User accounts stay.
//
//   --email=teacher@example.com   only the programs of this teacher
//   --all                         the programs of ALL teachers (the whole team shares the database!)
//   --yes                         really delete. Without it the script only shows what it would delete.
//
//   node seed/resetTeacherPrograms.js --email=teacher@example.com
//   node seed/resetTeacherPrograms.js --email=teacher@example.com --yes
//   node seed/resetTeacherPrograms.js --all
//   node seed/resetTeacherPrograms.js --all --yes

import 'dotenv/config';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { ROLES } from '../constants.js';
import Program from '../models/Program.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import User from '../models/User.js';

const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

export async function resetTeacherPrograms({ email, all = false, yes = false }, log = console.log) {
  if (!all && !email) throw new Error('Choose --email=... or --all');

  let filter = {}; // the programs to delete
  if (all) {
    log('ALL programs of ALL teachers.');
  } else {
    const teacher = await User.findOne({
      email: String(email).trim().toLowerCase(),
      role: ROLES.TEACHER,
    });
    if (!teacher) throw new Error(`No teacher with the email "${email}"`);
    filter = { teacher: teacher._id };
    log(`Teacher: ${teacher.name} (${teacher.email})`);
  }

  const programs = await Program.find(filter).populate('teacher', 'name email').lean();
  const ids = programs.map((program) => program._id);
  const files = programs
    .flatMap((program) => program.topics.map((topic) => topic.pdfUrl))
    .filter(Boolean);
  const byProgram = { program: { $in: ids } };

  const [questions, results, students] = await Promise.all([
    Question.countDocuments(all ? {} : byProgram),
    Result.countDocuments(all ? {} : byProgram),
    User.countDocuments({ programs: { $in: ids } }),
  ]);

  programs.forEach((program) =>
    log(
      `  - ${program.name} (${program.joinCode}), teacher: ${program.teacher?.email ?? 'unknown'}`,
    ),
  );
  log(
    `Will delete: ${programs.length} programs, ${questions} questions, ${results} results, ${files.length} PDF files.`,
  );
  log(`${students} students will be removed from these programs. Their accounts stay.`);

  const summary = {
    deleted: false,
    programs: programs.length,
    questions,
    results,
    students,
    files: files.length,
  };
  if (!yes) {
    log('Nothing was deleted. Run again with --yes to delete.');
    return summary;
  }

  await Question.deleteMany(all ? {} : byProgram); // with --all also questions and results with no program left
  await Result.deleteMany(all ? {} : byProgram);
  await User.updateMany({ programs: { $in: ids } }, { $pull: { programs: { $in: ids } } });
  await Program.deleteMany(all ? {} : { _id: { $in: ids } });
  await Promise.all(
    files.map((file) => unlink(path.join(uploadsDir, path.basename(file))).catch(() => {})),
  );

  log('Done.');
  return { ...summary, deleted: true };
}

// Runs only when started from the command line, not when imported
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const email = process.argv.find((arg) => arg.startsWith('--email='))?.slice('--email='.length);
  const all = process.argv.includes('--all');
  if (!email && !all) {
    console.error(
      'Usage: node seed/resetTeacherPrograms.js (--email=teacher@example.com | --all) [--yes]',
    );
    process.exit(1);
  }
  try {
    await connectDB();
    await resetTeacherPrograms({ email, all, yes: process.argv.includes('--yes') });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
