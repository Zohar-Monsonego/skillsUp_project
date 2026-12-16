// Owner: Dev A (א)

import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 4000;

const missing = ['MONGODB_URI', 'JWT_SECRET', 'GOOGLE_CLIENT_ID'].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing in server/.env: ${missing.join(', ')}. Copy .env.example to .env first.`);
  process.exit(1);
}

try {
  await connectDB();
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}

app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
