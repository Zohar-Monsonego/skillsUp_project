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
  listTopicQuestions,
  saveTopicQuestions,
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
// The question editor: read the topic's questions, and save the new, changed and deleted ones
router.get('/:id/topics/:topicId/questions', owner, listTopicQuestions);
router.put('/:id/topics/:topicId/questions', owner, saveTopicQuestions);

export default router;
