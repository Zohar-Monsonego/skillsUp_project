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

    return {
      _id: student._id,
      name: student.name,
      average: studentAvg,
      achievedSkills: studentProgress.achievedSkills,
      totalSkills: studentProgress.totalSkills,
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

  res.json({
    studentsCount: studentsAnalytics.length,
    classAverage,
    completed,
    topics,
    students: studentsAnalytics.map(({ topics, ...rest }) => rest),
  });
}

// TODO: Average, mastery and a score for each skill, for one student in this program.
export async function getStudentReport(req, res) {
  res.status(501).json({ message: 'TODO (Dev C): getStudentReport' });
}
