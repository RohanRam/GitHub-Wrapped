import { Octokit } from '@octokit/rest';
import { buildAnalytics } from './analytics.js';

const CONTRIBUTIONS_QUERY = `query UserYearContributions($username: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $username) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository { nameWithOwner }
        contributions { totalCount }
      }
    }
  }
}`;

function dateRange(year) {
  const now = new Date();
  const from = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
  const to = year === now.getUTCFullYear() ? now : new Date(Date.UTC(year, 11, 31, 23, 59, 59));
  return { from, to };
}
function dateOnly(date) { return date.toISOString().slice(0,10); }
function buildDaily(calendar, from, to) {
  const counts = new Map();
  for (const week of calendar?.weeks || []) for (const day of week.contributionDays || []) counts.set(day.date, day.contributionCount || 0);
  const rows = [];
  for (let cursor = new Date(from); cursor <= to; cursor.setUTCDate(cursor.getUTCDate()+1)) {
    const key = dateOnly(cursor);
    rows.push({ date: key, count: counts.get(key) || 0 });
  }
  return rows;
}
async function searchCount(octokit, query) {
  try {
    const { data } = await octokit.rest.search.issuesAndPullRequests({ q: query, per_page: 1 });
    return data.total_count ?? null;
  } catch (error) {
    console.warn(`GitHub search unavailable for query: ${query}`, error.status || error.message);
    return null;
  }
}

export async function generateYearAnalytics(token, username, year) {
  const { from, to } = dateRange(year);
  const octokit = new Octokit({ auth: token, userAgent: 'github-wrapped/1.0' });
  const { data: contributionResponse } = await octokit.graphql(CONTRIBUTIONS_QUERY, {
    username,
    from: from.toISOString(),
    to: to.toISOString()
  });
  const collection = contributionResponse.user?.contributionsCollection;
  if (!collection) throw new Error('GitHub did not return contribution data for this account.');
  const calendar = collection.contributionCalendar;
  const daily = buildDaily(calendar, from, to);
  const repoContributions = [...(collection.commitContributionsByRepository || [])].sort((a,b)=>(b.contributions?.totalCount||0)-(a.contributions?.totalCount||0));
  const topRepository = repoContributions[0]?.repository?.nameWithOwner || null;

  const repositories = [];
  for (let page = 1; page <= 5; page += 1) {
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({ visibility: 'public', affiliation: 'owner,collaborator,organization_member', sort: 'updated', per_page: 100, page });
    repositories.push(...data);
    if (data.length < 100) break;
  }
  const created = repositories.filter(repo => repo.owner?.login?.toLowerCase() === username.toLowerCase() && repo.created_at && repo.created_at >= from.toISOString() && repo.created_at <= to.toISOString()).length;

  const languageTotals = new Map();
  // Keep this bounded: language metadata is fetched for the 50 most recently updated accessible public repos.
  const languageTargets = repositories.slice(0, 50);
  for (let offset = 0; offset < languageTargets.length; offset += 5) {
    const batch = languageTargets.slice(offset, offset + 5);
    const languageResults = await Promise.allSettled(batch.map(repo => octokit.rest.repos.listLanguages({ owner: repo.owner.login, repo: repo.name })));
    for (const result of languageResults) {
      if (result.status !== 'fulfilled') continue;
      for (const [language, bytes] of Object.entries(result.value.data)) languageTotals.set(language, (languageTotals.get(language)||0)+bytes);
    }
  }
  const languages = [...languageTotals.entries()].map(([name,bytes])=>({name,bytes}));

  const range = `${dateOnly(from)}..${dateOnly(to)}`;
  const [prsOpened, prsMerged, issuesOpened, issuesClosed] = await Promise.all([
    searchCount(octokit, `author:${username} is:pr created:${range}`),
    searchCount(octokit, `author:${username} is:pr is:merged merged:${range}`),
    searchCount(octokit, `author:${username} is:issue created:${range}`),
    searchCount(octokit, `author:${username} is:issue is:closed closed:${range}`)
  ]);

  return buildAnalytics({
    year,
    endDate: to,
    contributionData: {
      daily,
      totalContributions: calendar.totalContributions,
      commitContributions: collection.totalCommitContributions,
      topRepository
    },
    repositories: { accessible: repositories.length, created, top: topRepository },
    languages,
    pullRequests: { opened: prsOpened, merged: prsMerged },
    issues: { opened: issuesOpened, closed: issuesClosed }
  });
}
