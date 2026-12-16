// Owner: Dev D (ד)

import { Router } from 'express';
import { ROLES } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  startQuiz,
  submitQuiz,
} from '../controllers/quizzes.controller.js';

const router = Router();

const student = [requireAuth, requireRole(ROLES.STUDENT)];

router.post('/start', student, startQuiz);
router.post('/submit', student, submitQuiz);

export default router;
