// Owner: Dev B (ב)
import Program from '../models/Program.js';
// TODO: The logged-in teacher's programs only.
// Each one with joinCode and the number of students, topics and questions.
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
    })
  );

  res.json(result);


}

// TODO: Creates a draft (published: false) with a unique joinCode.
export async function createProgram(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): createProgram' });
}

// TODO: Returns one program for editing (req.program).
export async function getProgram(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): getProgram' });
}

// TODO: Updates details, topics and published. Keep existing topic and skill ids.
// Removing a topic or skill that already has results -> 409.
export async function updateProgram(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): updateProgram' });
}

// TODO: Saves the file address in topic.pdfUrl.
export async function uploadTopicPdf(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): uploadTopicPdf' });
}

// TODO: Uses services/questionImport.js. One invalid question -> nothing is saved.
export async function importQuestions(req, res) {
  res.status(501).json({ message: 'TODO (Dev B): importQuestions' });
}
