// Owner: Dev B (ב)

import { Router } from 'express';
import mongoose from 'mongoose';
import PdfFile from '../models/PdfFile.js';

const router = Router();

// GET /api/files/:id - sends a PDF so the browser can open it in a new tab.
// No requireAuth: a link opened in a new tab does not carry the token.
// A file never changes after upload (a new upload gets a new id), so the browser may keep it.
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'File not found' });
  }

  // The browser already has this file: answer "not modified" without reading MongoDB
  const etag = `"${id}"`;
  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  const file = await PdfFile.findById(id);
  if (!file) {
    return res.status(404).json({ message: 'File not found' });
  }

  res.set({
    'Content-Type': file.contentType,
    'Content-Length': file.size,
    'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
    'Cache-Control': 'private, max-age=31536000, immutable',
    ETag: etag,
  });
  res.send(file.data);
});

export default router;
