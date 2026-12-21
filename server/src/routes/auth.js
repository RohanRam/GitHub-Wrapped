import { Router } from 'express';
import crypto from 'node:crypto';
import { Octokit } from '@octokit/rest';
import { env } from '../config/env.js';
import { User } from '../models.js';
import { encrypt } from '../lib/crypto.js';

const router = Router();
router.get('/github', (req, res, next) => {
  const state = crypto.randomBytes(24).toString('hex');
  req.session.oauthState = state;
  const params = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, redirect_uri: env.GITHUB_CALLBACK_URL, scope: 'read:user', state });
  req.session.save(err => {
    if (err) return next(err);
    res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
  });
});

router.get('/github/callback', async (req, res, next) => {
  try {
    const { code, state, error } = req.query;
    if (error) return res.redirect(`${env.CLIENT_URL}/?auth=cancelled`);
    if (!code || !state || state !== req.session.oauthState) return res.status(400).send('OAuth state validation failed. Please restart sign-in.');
    delete req.session.oauthState;
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: env.GITHUB_CALLBACK_URL })
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) throw new Error(tokenData.error_description || 'GitHub authorization failed.');
    const octokit = new Octokit({ auth: tokenData.access_token });
    const { data: profile } = await octokit.rest.users.getAuthenticated();
    const user = await User.findOneAndUpdate(
      { githubId: profile.id },
      { $set: { username: profile.login, name: profile.name || '', avatarUrl: profile.avatar_url, profileUrl: profile.html_url, encryptedToken: encrypt(tokenData.access_token), tokenScopes: (tokenData.scope || '').split(',').filter(Boolean), lastLoginAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
    req.session.userId = user.id;
    await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
    res.redirect(`${env.CLIENT_URL}/dashboard/${new Date().getUTCFullYear()}`);
  } catch (error) { next(error); }
});

const clearCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

router.post('/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('gw.sid', clearCookieOptions);
    res.json({ ok: true });
  });
});
export default router;
