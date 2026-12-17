// Owner: Dev A (א)

import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  googleLogin,
  googleRegister,
  me,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/google', googleLogin);
router.post('/google/register', googleRegister);
router.get('/me', requireAuth, me);

export default router;
