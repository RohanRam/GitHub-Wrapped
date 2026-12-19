import test from 'node:test';
import assert from 'node:assert/strict';
import { longestStreak, buildMonthly, buildAnalytics } from '../src/services/analytics.js';

test('longestStreak finds the longest consecutive active run', () => {
  assert.equal(longestStreak([{count:1},{count:2},{count:0},{count:4},{count:1},{count:1}]), 3);
});
test('longestStreak returns zero for an inactive period', () => {
  assert.equal(longestStreak([{count:0},{count:0}]), 0);
});
test('buildMonthly aggregates daily contributions into calendar months', () => {
  const rows = buildMonthly([{date:'2026-01-01',count:3},{date:'2026-01-02',count:2},{date:'2026-02-01',count:4}], 2026);
  assert.equal(rows[0].count, 5);
  assert.equal(rows[1].count, 4);
  assert.equal(rows.length, 12);
});
test('buildAnalytics produces a year-to-date period and language percentages', () => {
  const analytics = buildAnalytics({
    year: 2026, endDate: new Date('2026-12-03T00:00:00Z'),
    contributionData: { daily: [{date:'2026-01-01',count:2},{date:'2026-01-02',count:0}], totalContributions: 2, commitContributions: 1, topRepository: 'owner/project' },
    repositories: { accessible: 1, created: 0, top: 'owner/project' },
    languages: [{name:'JavaScript',bytes:75},{name:'Python',bytes:25}],
    pullRequests: {opened: 2, merged: 1}, issues: {opened: 1, closed: 0}
  });
  assert.equal(analytics.period.complete, false);
  assert.equal(analytics.overview.activeDays, 1);
  assert.equal(analytics.languages[0].percentage, 75);
  assert.equal(analytics.highlights.topRepository, 'owner/project');
  assert.equal(analytics.personality, 'The Builder');
});
