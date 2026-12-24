// Owner: Dev A (א)
// All routes are already registered here, so nobody else needs to edit this file.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import authRoutes from './routes/auth.routes.js';
import programsRoutes from './routes/programs.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import studentRoutes from './routes/student.routes.js';
import quizzesRoutes from './routes/quizzes.routes.js';
import chatRoutes from './routes/chat.routes.js';
import filesRoutes from './routes/files.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const serverDir = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(serverDir, 'uploads');
// The built React app (client/dist), served by this server in production
const clientDist = path.join(serverDir, '../client/dist');

app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/programs', programsRoutes);
app.use('/api/programs', analyticsRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/files', filesRoutes);

// The client: its files, and index.html for every other non-API path (react-router handles it)
app.use(express.static(clientDist));
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (err) => err && next());
});

app.use(notFound);
app.use(errorHandler);

export default app;
