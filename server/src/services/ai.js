import { env } from '../config/env.js';

export async function createAiReview(analytics) {
  if (!env.AI_API_KEY) return null;
  const safeSummary = {
    period: analytics.period,
    overview: analytics.overview,
    languages: analytics.languages.slice(0, 5).map(({ name, percentage }) => ({ name, percentage })),
    repositories: analytics.repositories,
    pullRequests: analytics.pullRequests,
    issues: analytics.issues,
    highlights: analytics.highlights
  };
  const response = await fetch(`${env.AI_API_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.AI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env.AI_MODEL,
      temperature: 0.65,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You write concise, grounded developer year recaps. Use only supplied metrics. Never invent numbers or claim access to code, intentions, or private information. Return JSON with keys: headline (max 10 words), review (2 sentences), personality (one short archetype), roast (one gentle funny sentence), highlight (one sentence). If data is null, say it is unavailable rather than guessing.' },
        { role: 'user', content: JSON.stringify(safeSummary) }
      ]
    })
  });
  if (!response.ok) throw new Error(`AI review request failed (${response.status}).`);
  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (!content) return null;
  try { return JSON.parse(content); } catch { return null; }
}
