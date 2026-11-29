import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, '..', 'dist');
const fallbackDistDir = path.resolve(process.cwd(), 'dist');
const staticRoot = fs.existsSync(path.join(distDir, 'index.html')) ? distDir : fallbackDistDir;

// Security headers
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health endpoint for container orchestrators (Cloud Run, Docker, etc.)
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static Vite build assets
app.use(
  express.static(staticRoot, {
    maxAge: '1y',
    immutable: true,
    index: false,
  })
);

// SPA fallback so /admin and deep routes work on direct navigation & refresh
app.get('*', (_req, res) => {
  const indexPath = path.join(staticRoot, 'index.html');
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(indexPath);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Logistics platform server listening on http://0.0.0.0:${PORT}`);
});
