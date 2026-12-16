// Owner: Dev D (ד)

// TODO: Body: { programId, type: 'general' | 'focused', skillId? }
// Up to 10 random questions, WITHOUT correctAnswer. Joined students only.
export async function startQuiz(req, res) {
  res.status(501).json({ message: 'TODO (Dev D): startQuiz' });
}

// TODO: Body: { programId, type, answers: [{ questionId, selected }] }
// Check that all questions belong to the program and none repeats.
// Calculates the score, saves a Result, returns score, skills and mistakes.
export async function submitQuiz(req, res) {
  res.status(501).json({ message: 'TODO (Dev D): submitQuiz' });
}
