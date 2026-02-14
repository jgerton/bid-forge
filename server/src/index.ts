import express from 'express';
import cors from 'cors';
import { createDb } from './db.js';
import { createBidsRouter } from './routes/bids.js';
import { createModelsRouter } from './routes/models.js';
import { createAnalyticsRouter } from './routes/analytics.js';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5051;
const DB_PATH = process.env.DB_PATH || './data/bidforge.db';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize DB and routes for non-test environments
// Tests create their own DB instances
if (process.env.NODE_ENV !== 'test') {
  const db = createDb(DB_PATH);
  app.use('/api/bids', createBidsRouter(db));
  app.use('/api/models', createModelsRouter());
  app.use('/api/analytics', createAnalyticsRouter(db));

  app.listen(PORT, () => {
    console.log(`BidForge server running on port ${PORT}`);
  });
}

export { app };

// Export a factory for test usage
export function createTestApp() {
  const testApp = express();
  testApp.use(cors());
  testApp.use(express.json());

  testApp.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const db = createDb(':memory:');
  testApp.use('/api/bids', createBidsRouter(db));
  testApp.use('/api/models', createModelsRouter());
  testApp.use('/api/analytics', createAnalyticsRouter(db));

  return { app: testApp, db };
}
