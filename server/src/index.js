import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) && (req.path.startsWith('/api/') || req.path === '/auth/logout')) {
    const origin = req.get('origin');
    if (origin && origin !== env.CLIENT_URL) return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});
app.use(session({
  name: 'gw.sid',
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: env.MONGODB_URI, collectionName: 'sessions', ttl: 60 * 60 * 24 * 14 }),
  cookie: { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax', maxAge: 1000 * 60 * 60 * 24 * 14 }
}));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'github-wrapped-api' }));
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);
app.use((error, _req, res, _next) => {
  console.error(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Something went wrong while generating your recap.' : error.message });
});

await connectDatabase();
app.listen(env.SERVER_PORT, () => console.log(`GitHub Wrapped API listening on :${env.SERVER_PORT}`));
