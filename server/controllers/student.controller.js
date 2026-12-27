// Owner: Dev C (ג)

import User from '../models/User.js';
import Program from '../models/Program.js';
import { SKILL_STATUS, QUIZ_TYPES } from '../constants.js';
import Result from '../models/Result.js';
import { calculateProgress, studentAverage } from '../services/progress.js';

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

  //---- calculations of the upper part of the student dashboard---

  //the number of all the achieved skills of one student in all his programs
  const achievedAll = programs.reduce((sum, program) => sum + program.achievedSkills, 0);

  //the number of all the skills of one student in all his programs
  const totalAll = programs.reduce((sum, program) => sum + program.totalSkills, 0);

  //calculating the total progress of the student to show in his dashboard
  const mastery = totalAll ? Math.round((achievedAll / totalAll) * 100) : null;

  //calculating the total average of the student of all its general tests
  const average = studentAverage(results);

  //count only the quizzes on the whole course, not the practices
  const quizzesCount = results.filter((result) => result.type === QUIZ_TYPES.GENERAL).length;

  //--- the part of the recommended topic to practice----
  //finding all the programs that has a recommended skill
  const withRecommended = programs.filter((program) => program.recommended);

  const lowest =
    withRecommended.length === 0
      ? null
      : withRecommended.reduce((low, program) =>
          program.recommended.score < low.recommended.score ? program : low,
        );

  const recommended = lowest && {
    programId: lowest._id,
    topicName: lowest.recommended.topicName,
    skill: { _id: lowest.recommended._id, name: lowest.recommended.name },
    score: lowest.recommended.score,
    targetScore: lowest.targetScore,
  };

  res.status(200).json({
    summary: { mastery, average, quizzesCount, achievedSkills: achievedAll, totalSkills: totalAll },
    recommended,
    programs,
  });
}
