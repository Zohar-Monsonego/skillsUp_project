// Owner: Dev C (ג)

import User from "../models/User.js";
import Program from "../models/Program.js";

export async function joinProgram(req, res) {
  //the user's id who wants to add a course
  const userId = req.user.id;

  //the course code the user filled
  const { joinCode } = req.body;

  //checking if there is no code received
  if (!joinCode) {
    return res.status(400).json({ message: "No join code received" });
  }

  //finding the program with the 'joinCode' the user sent
  const program = await Program.findOne({
    joinCode: joinCode.trim().toUpperCase(),
    published: true,
  });

  if (!program) {
    return res.status(404).json({ message: "Wrong program join code" });
  }

  const resultOfAddingProgram = await User.updateOne(
    { _id: userId, programs: { $ne: program._id } },
    { $push: { programs: program._id } },
  );

  if (resultOfAddingProgram.matchedCount === 0) {
    return res.status(409).json({ message: "You already joined this course" });
  }

  res.status(201).json({ program: { _id: program._id, name: program.name } });
}

// TODO: Returns courses, summary, progress by skill and the recommended skill,
// only for the logged-in student. Uses services/progress.js.
export async function getDashboard(req, res) {
  res.status(501).json({ message: "TODO (Dev C): getDashboard" });
}
