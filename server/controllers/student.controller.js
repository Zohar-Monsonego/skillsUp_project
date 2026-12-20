// Owner: Dev C (ג)

import User from '../models/User.js';
import Program from '../models/Program.js';
import { SKILL_STATUS } from '../constants.js';
import Result from '../models/Result.js';
import { calculateProgress } from '../services/progress.js';

export async function joinProgram(req, res) {
  //the user's id who wants to add a course
  const userId = req.user.id;

  //the course code the user filled
  const { joinCode } = req.body;

  //checking if there is no code received
  if (!joinCode) {
    return res.status(400).json({ message: 'No join code received' });
  }

  //finding the program with the 'joinCode' the user sent
  const program = await Program.findOne({
    joinCode: joinCode.trim().toUpperCase(),
    published: true,
  });

  if (!program) {
    return res.status(404).json({ message: 'Wrong program join code' });
  }

  const resultOfAddingProgram = await User.updateOne(
    { _id: userId, programs: { $ne: program._id } },
    { $push: { programs: program._id } },
  );

  if (resultOfAddingProgram.matchedCount === 0) {
    return res.status(409).json({ message: 'You already joined this course' });
  }

  res.status(201).json({ program: { _id: program._id, name: program.name } });
}

// only for the logged-in student. Uses services/progress.js.
export async function getDashboard(req, res) {
  const userId = req.user.id;

  const student = await User.findById(userId).populate('programs');

  //the results of all the student tests
  const results = await Result.find({ student: userId });

  const programs = student.programs.map((program) => {
    //filtering only the tests of this program and calculating the results for this program
    const programResults = results.filter((r) => r.program.equals(program._id));
    return calculateProgress(program, programResults);
  });

  res.status(200).json({ programs });
}
