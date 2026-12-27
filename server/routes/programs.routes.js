// Owner: Dev B (ב)

import { Router } from 'express';
import { ROLES } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { programOwner } from '../middleware/programOwner.js';
import { uploadPdf, uploadJson } from '../middleware/upload.js';
import {
  listPrograms,
  createProgram,
  getProgram,
  updateProgram,
  deleteProgram,
  uploadTopicPdf,
  importQuestions,
} from '../controllers/programs.controller.js';

const router = Router();

const teacher = [requireAuth, requireRole(ROLES.TEACHER)];
const owner = [...teacher, programOwner];

router.get('/', teacher, listPrograms);
router.post('/', teacher, createProgram);
router.get('/:id', owner, getProgram);
router.put('/:id', owner, updateProgram);
router.delete('/:id', owner, deleteProgram);
router.post('/:id/topics/:topicId/pdf', owner, uploadPdf, uploadTopicPdf);
router.post('/:id/topics/:topicId/questions', owner, uploadJson, importQuestions);

export default router;
