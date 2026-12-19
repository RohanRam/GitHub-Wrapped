import 'dotenv/config';
import mongoose from 'mongoose';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { User, Recap } from '../../server/src/models.js';
import { decrypt } from '../../server/src/lib/crypto.js';
import { generateYearAnalytics } from '../../server/src/services/github.js';
const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', { maxRetriesPerRequest: null });

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
await mongoose.connect(process.env.MONGODB_URI);

const worker = new Worker('recap-generation', async job => {
  const { userId, year } = job.data;
  if (!userId || !Number.isInteger(year)) throw new Error('Job requires userId and integer year.');
  const user = await User.findById(userId);
  if (!user) throw new Error('User no longer exists.');
  const token = decrypt(user.encryptedToken);
  const analytics = await generateYearAnalytics(token, user.username, year);
  await Recap.findOneAndUpdate({ userId: user._id, year }, { $set: { username: user.username, analytics, generatedAt: new Date(), isCompleteYear: analytics.period.complete } }, { upsert: true, new: true });
  return { year, username: user.username };
}, { connection, concurrency: 2 });

worker.on('completed', job => console.log(`Recap job ${job.id} completed`));
worker.on('failed', (job, error) => console.error(`Recap job ${job?.id} failed`, error));
console.log('GitHub Wrapped worker listening on recap-generation queue');

async function shutdown() {
  await worker.close();
  await connection.quit();
  await mongoose.disconnect();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
