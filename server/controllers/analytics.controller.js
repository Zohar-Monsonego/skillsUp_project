// Owner: Dev C (ג)
import User from '../models/User.js';
import { ROLES } from '../constants.js';
import Result from '../models/Result.js';
import { calculateProgress, average, studentAverage } from '../services/progress.js';

// Number of students, class average, completed, a score for each topic,
// and one row for each student.
export async function getAnalytics(req, res) {
  const program = req.program;

  //finding all the student who assigned to this program and are students
  const studentInProgram = await User.find({ programs: program._id, role: ROLES.STUDENT });

  const resultsOfProgram = await Result.find({ program: program._id });

  const studentsAnalytics = studentInProgram.map((student) => {
    const studentResults = resultsOfProgram.filter((r) => r.student.equals(student._id));

    const studentProgress = calculateProgress(program, studentResults);

    const studentAvg = studentAverage(studentResults);

    const { achievedSkills, totalSkills, recommended } = studentProgress;

    return {
      _id: student._id,
      name: student.name,
      average: studentAvg,
      // % of skills achieved, a whole number
      mastery: totalSkills > 0 ? Math.round((achievedSkills / totalSkills) * 100) : 0,
      // the lowest skill below target, or null
      weakestSkill: recommended ? { _id: recommended._id, name: recommended.name } : null,
      // used below for "completed" and the topics, not sent
      achievedSkills,
      totalSkills,
      topics: studentProgress.topics,
    };
  });

  //calculating the whole class average
  const classAverage = average(studentsAnalytics.map((student_a) => student_a.average));

  //calculating the number of student who arrived at their goal at every skill
  const completed = studentsAnalytics.filter((student_a) => {
    return student_a.totalSkills > 0 && student_a.achievedSkills === student_a.totalSkills;
  }).length;

  const topics = program.topics.map((topic, i) => {
    const scores = studentsAnalytics.map((s) => s.topics[i].score);
    return { _id: topic._id, name: topic.name, score: average(scores) };
  });

  // The shape agreed in CONVENTIONS.md
  res.json({
    studentsCount: studentsAnalytics.length,
    average: classAverage,
    completedCount: completed,
    targetScore: program.targetScore,
    topics,
    students: studentsAnalytics.map(({ _id, name, average, mastery, weakestSkill }) => ({
      _id,
      name,
      average,
      mastery,
      weakestSkill,
    })),
  });
}

// Average, mastery and a score for each skill, for one student in this program.
export async function getStudentReport(req, res) {
  const program = req.program;
  const student = await User.findOne({
    _id: req.params.studentId,
    programs: program._id,
    role: ROLES.STUDENT,
  });

  if (!student) {
    return res.status(404).json({ message: 'Student not found in this program' });
  }

  const results = await Result.find({ program: program._id, student: student._id });

  const progress = calculateProgress(program, results);

  const avg = studentAverage(results);

  const { achievedSkills, totalSkills } = progress;
  const mastery = totalSkills > 0 ? Math.round((achievedSkills / totalSkills) * 100) : 0;

  const skills = progress.topics.flatMap((topic) => topic.skills);

  res.json({ _id: student._id, name: student.name, average: avg, mastery, skills });
}
