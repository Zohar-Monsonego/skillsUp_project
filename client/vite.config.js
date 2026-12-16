import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Requests to /api and /uploads go to the server, so the client never needs its address.
const server = 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': server, '/uploads': server } },
});
