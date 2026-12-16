// Owner: Dev A (א)
// Temporary, for development only: until teachers can create programs,
// this adds one published program so that a student can sign up with its join code.
// Run with: npm run seed:dev   (sign up as a teacher first)
// Safe to run again: it updates the same program instead of adding another one.

import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Program from '../models/Program.js';
import { ROLES } from '../constants.js';

const JOIN_CODE = 'TEST01';

async function createDevProgram() {
  const teacher = await User.findOne({ role: ROLES.TEACHER }).sort({ createdAt: 1 });
  if (!teacher) {
    throw new Error('No teacher found. Sign up as a teacher in the app first, then run this again.');
  }

  const program = await Program.findOneAndUpdate(
    { joinCode: JOIN_CODE },
    {
      $set: { teacher: teacher._id, published: true },
      $setOnInsert: {
        name: 'Test Program',
        description: 'A program for testing student sign-up',
        topics: [
          {
            name: 'Getting started',
            text: 'A sample topic.',
            skills: [{ name: 'Sample skill' }],
          },
        ],
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
  );

  console.log(`Program "${program.name}" is ready, teacher: ${teacher.name}`);
  console.log(`Join code for students: ${program.joinCode}`);
}

try {
  await connectDB();
  await createDevProgram();
} catch (err) {
  console.error('Dev seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
