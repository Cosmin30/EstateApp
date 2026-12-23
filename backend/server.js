import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { User } from './models/User.js';
import { seedIfEmpty } from './seed/seed.js';

async function startServer() {
  let mongoUri = env.mongoUri;
  let memoryServer = null;

  if (!mongoUri) {
    if (env.isProduction) {
      throw new Error('MONGODB_URI trebuie definit în producție.');
    }

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'estatehub' },
    });
    mongoUri = memoryServer.getUri('estatehub');

    console.warn(
      'MONGODB_URI nu este configurat. Se folosește MongoDB în memorie (datele se pierd la repornire).',
    );
  }

  await connectDB(mongoUri);
  await User.init();

  if (memoryServer) {
    // În modul fără bază de date persistentă, aplicația pornește cu anunțuri demo.
    const summary = await seedIfEmpty();
    if (summary) console.log('Date demo încărcate:', summary);
  }

  const server = app.listen(env.port, () => {
    console.log(`EstateHub API rulează pe http://localhost:${env.port}`);
  });

  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`\nServerul se oprește (${signal})...`);

    server.close(async () => {
      await disconnectDB();
      if (memoryServer) {
        await memoryServer.stop();
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Serverul nu a putut porni:', error);
  process.exit(1);
});
