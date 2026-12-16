// Owner: Dev B (ב)
// The form field is called "file" in both uploads.

// TODO day 4: Multer, disk storage in server/uploads, PDF only, with a size limit.
export function uploadPdf(req, res, next) {
  res.status(501).json({ message: 'TODO (Dev B): uploadPdf' });
}

// TODO day 3: Multer, memory storage, JSON only. The content is in req.file.buffer.
export function uploadJson(req, res, next) {
  res.status(501).json({ message: 'TODO (Dev B): uploadJson' });
}
