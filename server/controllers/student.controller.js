// Owner: Dev C (ג)

import User from '../models/User.js';
import Program from '../models/Program.js';
import { SKILL_STATUS } from '../constants.js';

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

  const programs = student.programs.map((program) => {
    return {
      _id: program._id,
      name: program.name,
      achievedSkills: 0,
      totalSkills: program.topics.reduce((sum, topic) => sum + topic.skills.length, 0),
      topics: program.topics.map((topic) => {
        return {
          _id: topic._id,
          name: topic.name,
          score: null,
          status: SKILL_STATUS.NOT_TESTED,
          text: topic.text,
          pdfUrl: topic.pdfUrl,
        };
      }),
    };
  });

  console.log(programs);

  res.status(200).json({ programs });
}
