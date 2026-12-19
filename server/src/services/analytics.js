const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function longestStreak(days) {
  let best = 0, current = 0;
  for (const day of days) {
    if ((day.count || 0) > 0) { current += 1; best = Math.max(best, current); }
    else current = 0;
  }
  return best;
}

export function buildMonthly(days, year) {
  const counts = Array(12).fill(0);
  for (const day of days) counts[Number(day.date.slice(5, 7)) - 1] += day.count;
  return MONTHS.map((month, index) => ({ month, count: counts[index], monthIndex: index }));
}

export function buildAnalytics({ year, endDate, contributionData, repositories, languages, pullRequests, issues }) {
  const days = contributionData.daily;
  const totalContributions = contributionData.totalContributions ?? days.reduce((sum, day) => sum + day.count, 0);
  const activeDays = days.filter(day => day.count > 0).length;
  const monthly = buildMonthly(days, year);
  const mostActive = [...monthly].sort((a,b) => b.count - a.count)[0];
  const totalLanguageBytes = languages.reduce((sum, language) => sum + language.bytes, 0);
  const languageRows = languages.sort((a,b) => b.bytes-a.bytes).map(language => ({
    ...language,
    percentage: totalLanguageBytes ? Math.round(language.bytes / totalLanguageBytes * 1000) / 10 : 0
  }));
  const streak = longestStreak(days);
  const personality = activeDays >= 180 && streak >= 14 ? 'The Consistent Builder'
    : languageRows.length >= 4 && repositories.created >= 4 ? 'The Explorer'
    : (pullRequests.opened || 0) >= 20 && (pullRequests.merged || 0) >= 10 ? 'The Open Source Collaborator'
    : activeDays >= 100 ? 'The Steady Builder'
    : repositories.created >= 5 ? 'The Project Starter'
    : 'The Builder';
  const currentYear = new Date().getFullYear();
  return {
    personality,
    period: { from: `${year}-01-01`, to: endDate.toISOString().slice(0,10), label: year === currentYear ? `Jan 1 – ${endDate.toLocaleDateString('en-US',{month:'short',day:'numeric'})}` : `${year} full year`, complete: year < currentYear || (year === currentYear && endDate.getMonth() === 11 && endDate.getDate() === 31) },
    overview: {
      totalContributions,
      commitContributions: contributionData.commitContributions ?? null,
      activeDays,
      longestStreak: streak,
      averagePerActiveDay: activeDays ? Math.round(totalContributions / activeDays * 10) / 10 : 0
    },
    contributions: { daily: days, monthly },
    languages: languageRows,
    repositories: { accessible: repositories.accessible, created: repositories.created, top: repositories.top },
    pullRequests: { opened: pullRequests.opened, merged: pullRequests.merged },
    issues: { opened: issues.opened, closed: issues.closed },
    highlights: {
      mostActiveMonth: mostActive?.count ? mostActive.month : null,
      topRepository: contributionData.topRepository || repositories.top || null
    }
  };
}
