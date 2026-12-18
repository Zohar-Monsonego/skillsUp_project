// Owner: Dev B (ב)
// Also used by Dev C in analytics.routes.js.

import Program from '../models/Program.js';

// Runs after requireAuth: only the teacher who created the program may continue
export async function programOwner(req, res, next) {
  const program = await Program.findById(req.params.id);

  if (!program) {
    return res.status(404).json({ message: 'Program not found' });
  }
  if (!program.teacher.equals(req.user.id)) {
    return res.status(403).json({ message: 'You do not have access to this program' });
  }

  req.program = program;
  next();
}