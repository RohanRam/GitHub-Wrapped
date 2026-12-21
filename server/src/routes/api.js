import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { User, Recap } from '../models.js';
import { decrypt } from '../lib/crypto.js';
import { generateYearAnalytics } from '../services/github.js';
import { createAiReview } from '../services/ai.js';

const router = Router();
const yearSchema = z.coerce.number().int().min(2008).max(new Date().getFullYear());
async function requireUser(req, res, next) {
  try {
    if (!req.session.userId) return res.status(401).json({ error: 'Connect your GitHub account to continue.' });
    const user = await User.findById(req.session.userId);
    if (!user) return res.status(401).json({ error: 'Your session has expired. Please connect GitHub again.' });
    req.user = user;
    next();
  } catch (error) { next(error); }
}
function safeUser(user) { return { username: user.username, name: user.name, avatarUrl: user.avatarUrl, profileUrl: user.profileUrl }; }
function safeRecap(recap) { return { year: recap.year, analytics: recap.analytics, isPublic: recap.isPublic, isCompleteYear: recap.isCompleteYear, generatedAt: recap.generatedAt }; }
function publicAnalytics(analytics) {
  return {
    personality: analytics?.personality ?? null,
    period: analytics?.period ?? null,
    overview: {
      totalContributions: analytics?.overview?.totalContributions ?? 0,
      activeDays: analytics?.overview?.activeDays ?? 0,
      longestStreak: analytics?.overview?.longestStreak ?? 0,
      averagePerActiveDay: analytics?.overview?.averagePerActiveDay ?? 0,
    },
    languages: Array.isArray(analytics?.languages)
      ? analytics.languages.slice(0, 6).map(({ name, percentage }) => ({ name, percentage }))
      : [],
    repositories: { created: analytics?.repositories?.created ?? null },
    highlights: { mostActiveMonth: analytics?.highlights?.mostActiveMonth ?? null },
  };
}
const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: { error: 'You have refreshed your recap several times. Please wait a few minutes and try again.' }
});

router.get('/me', requireUser, (req, res) => res.json({ user: safeUser(req.user) }));

router.post('/recaps/:year/generate', requireUser, generateLimiter, async (req, res, next) => {
  try {
    const parsed = yearSchema.safeParse(req.params.year);
    if (!parsed.success) return res.status(400).json({ error: 'Choose a valid year between 2008 and the current year.' });
    const year = parsed.data;
    const token = decrypt(req.user.encryptedToken);
    const analytics = await generateYearAnalytics(token, req.user.username, year);
    try { analytics.aiReview = await createAiReview(analytics); } catch (error) { console.warn('Optional AI review failed:', error.message); analytics.aiReview = null; }
    const recap = await Recap.findOneAndUpdate(
      { userId: req.user._id, year },
      { $set: { username: req.user.username, analytics, generatedAt: new Date(), isCompleteYear: analytics.period.complete } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(safeRecap(recap));
  } catch (error) {
    if (error.status === 401) return res.status(401).json({ error: 'GitHub authorization expired. Disconnect and reconnect your account.' });
    if (error.status === 403 || error.status === 429) return res.status(429).json({ error: 'GitHub rate limit reached. Please wait a little and try again.' });
    next(error);
  }
});

router.get('/recaps/:year', requireUser, async (req, res, next) => {
  try {
    const parsed = yearSchema.safeParse(req.params.year);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid recap year.' });
    const recap = await Recap.findOne({ userId: req.user._id, year: parsed.data });
    if (!recap) return res.status(404).json({ error: 'Recap not found. Generate your recap to get started.' });
    res.json(safeRecap(recap));
  } catch (error) { next(error); }
});

router.patch('/recaps/:year/visibility', requireUser, async (req, res, next) => {
  try {
    const parsed = yearSchema.safeParse(req.params.year);
    const body = z.object({ isPublic: z.boolean() }).safeParse(req.body);
    if (!parsed.success || !body.success) return res.status(400).json({ error: 'Invalid visibility request.' });
    const recap = await Recap.findOneAndUpdate({ userId: req.user._id, year: parsed.data }, { $set: { isPublic: body.data.isPublic } }, { new: true });
    if (!recap) return res.status(404).json({ error: 'Generate your recap before publishing it.' });
    res.json(safeRecap(recap));
  } catch (error) { next(error); }
});

router.get('/public/:username/:year', async (req, res, next) => {
  try {
    const parsed = yearSchema.safeParse(req.params.year);
    if (!parsed.success) return res.status(404).json({ error: 'This recap is unavailable.' });
    const recap = await Recap.findOne({ username: req.params.username, year: parsed.data, isPublic: true }).lean();
    if (!recap) return res.status(404).json({ error: 'This recap is private or does not exist.' });
    const owner = await User.findById(recap.userId).select('username name avatarUrl profileUrl').lean();
    if (!owner) return res.status(404).json({ error: 'This recap is unavailable.' });
    // Only explicitly allow-listed aggregate metrics and safe profile fields are exposed publicly.
    res.json({ year: recap.year, analytics: publicAnalytics(recap.analytics), user: safeUser(owner), generatedAt: recap.generatedAt });
  } catch (error) { next(error); }
});

router.delete('/account', requireUser, async (req, res, next) => {
  try {
    // Best-effort token revocation; local deletion must still work if the token is already invalid.
    try {
      const token = decrypt(req.user.encryptedToken);
      const credentials = Buffer.from(`${env.GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`).toString('base64');
      await fetch(`https://api.github.com/applications/${env.GITHUB_CLIENT_ID}/token`, {
        method: 'DELETE',
        headers: { Authorization: `Basic ${credentials}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'X-GitHub-Api-Version': '2022-11-28' },
        body: JSON.stringify({ access_token: token })
      });
    } catch (error) { console.warn('GitHub token revocation failed:', error.message); }
    await Recap.deleteMany({ userId: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    req.session.destroy(error => {
      if (error) return next(error);
      res.clearCookie('gw.sid', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
      res.json({ ok: true });
    });
  } catch (error) { next(error); }
});
export default router;
