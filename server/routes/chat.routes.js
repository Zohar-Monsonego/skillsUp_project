import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getConversation, sendMessage, clearConversation } from '../controllers/chat.controller.js';

const router = Router();

// Both roles. The controller checks that the user belongs to the program.
router.get('/:programId', requireAuth, getConversation);
router.post('/:programId', requireAuth, sendMessage);
router.delete('/:programId', requireAuth, clearConversation);

export default router;
