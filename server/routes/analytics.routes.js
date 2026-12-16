// Owner: Dev C (ג)

import { Router } from 'express';
import { ROLES } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { programOwner } from '../middleware/programOwner.js';
import {
  getAnalytics,
  getStudentReport,
} from '../controllers/analytics.controller.js';

const router = Router();

// Mounted under /api/programs in app.js
const owner = [requireAuth, requireRole(ROLES.TEACHER), programOwner];

router.get('/:id/analytics', owner, getAnalytics);
router.get('/:id/students/:studentId', owner, getStudentReport);

export default router;
