// Owner: Dev D (ד)
// Run with: npm run seed

import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

async function seed() {
  // TODO day 1: a teacher, five students, a published program,
  // questions for every skill, and results.
  // Include a student without results and a student who reached every target.
  // Hash the passwords with bcrypt.
  console.log('TODO (Dev D): nothing was added yet');
}

try {
  await connectDB();
  await seed();
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
