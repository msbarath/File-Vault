import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { existsSync, mkdirSync } from 'fs';
import { PORT, UPLOAD_DIR } from './config/constants.js';
import { errorHandler } from './middleware/validation.js';
import fileRoutes from './routes/fileRoutes.js';
import { initDatabase } from './config/database.js';

const app = express();

if (!existsSync(UPLOAD_DIR)) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  console.log(`Upload directory created: ${UPLOAD_DIR}`);
}

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  exposedHeaders: ['Content-Disposition'],
}));

app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/files', fileRoutes);

app.use(errorHandler);

await initDatabase();

app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Upload directory: ${UPLOAD_DIR}`);
  console.log(`✓ Database: PostgreSQL (${process.env.DB_NAME})`);
});
