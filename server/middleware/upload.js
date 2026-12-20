// Owner: Dev B (ב)

import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
// The form field is called "file" in both uploads.

// Saved in server/uploads under a name we choose, so two files never collide
const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

const pdfUpload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${randomUUID()}.pdf`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.toLowerCase().endsWith('.pdf')) {
      const error = new Error('Only .pdf files are allowed');
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  },
}).single('file');

export function uploadPdf(req, res, next) {
  pdfUpload(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF file' });
    next();
  });
}

// Memory storage, JSON only. The content is in req.file.buffer.
const jsonUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.toLowerCase().endsWith('.json')) {
      const error = new Error('Only .json files are allowed');
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  },
}).single('file');

export function uploadJson(req, res, next) {
  jsonUpload(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return res.status(400).json({ message: 'Choose a JSON file' });
    next();
  });
}