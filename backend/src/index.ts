import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDb, getAllStores } from './db';
import { buildClusterIndex } from './cluster';
import storesRouter from './routes/stores';

const PORT    = parseInt(process.env['PORT'] ?? '3001', 10);
const CSV_PATH = path.resolve(process.env['CSV_PATH'] ?? './data/stores.csv');
const DB_PATH  = path.resolve(process.env['DB_PATH']  ?? './data/stores.db');

async function bootstrap() {
  initDb(DB_PATH, CSV_PATH);

  const allStores = getAllStores();
  buildClusterIndex(allStores);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api', storesRouter);

  app.get('/health', (_req, res) => res.json({ status: 'ok', stores: allStores.length }));

  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
