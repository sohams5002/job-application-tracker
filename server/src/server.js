import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';

const PORT = Number(process.env.PORT ?? 5000);
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/job_tracker';

async function start() {
  await connectDB(MONGO_URI);
  console.log(`[db] connected to ${MONGO_URI}`);

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[api] listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error('[api] failed to start', error);
  process.exit(1);
});
