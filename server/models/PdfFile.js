// Owner: Dev B (ב)

import mongoose from 'mongoose';

// The PDF of a topic. It lives apart from the program, so loading a program stays light:
// the topic keeps only pdfUrl ("/api/files/<this _id>") and pdfName.
// A file never changes after it is saved. A new upload is a new document with a new _id.
const pdfFileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export default mongoose.model('PdfFile', pdfFileSchema);
