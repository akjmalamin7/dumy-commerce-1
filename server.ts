import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { initDatabase } from './server/db';
import apiRouter from './server/routes';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize MongoDB Atlas connection & fallback load
initDatabase();

// Mount separated REST API Router
app.use('/api', apiRouter);

// --- CLIENT STATIC SPA ROUTING / DEVELOPMENT MIDDLEWARE ---
async function startServer() {
  // Vite dev middleware loading
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static compiled app files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`--- Amar Bazar Server initialized at http://localhost:${PORT} ---`);
  });
}

startServer();
