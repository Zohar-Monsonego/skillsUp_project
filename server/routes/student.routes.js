// Owner: Dev C (ג)

import { Router } from 'express';
import { ROLES } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  joinProgram,
  getDashboard,
} from '../controllers/student.controller.js';

const router = Router();

const student = [requireAuth, requireRole(ROLES.STUDENT)];

router.post('/join', student, joinProgram);
router.get('/dashboard', student, getDashboard);

export default router;
