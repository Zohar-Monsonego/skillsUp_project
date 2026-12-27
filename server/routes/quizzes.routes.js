// Owner: Dev D (ד)

import { Router } from 'express';
import { ROLES } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { startQuiz, submitQuiz, checkAnswer } from '../controllers/quizzes.controller.js';

const router = Router();

const student = [requireAuth, requireRole(ROLES.STUDENT)];

router.post('/start', student, startQuiz);
router.post('/submit', student, submitQuiz);
// Practice mode: one answer at a time, right after the student picks it
router.post('/check', student, checkAnswer);

export default router;
