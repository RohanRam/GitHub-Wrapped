export function downloadRecapCard(username, year, analytics) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Graphite almanac background
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle card surface
  ctx.fillStyle = '#17171a';
  ctx.fillRect(56, 56, 968, 1238);

  // Crisp hairline frame
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 968, 1238);

  // Top header row
  ctx.fillStyle = '#ededed';
  ctx.font = '500 24px "IBM Plex Sans", sans-serif';
  ctx.fillText('GitHub Wrapped', 112, 138);

  ctx.fillStyle = '#85858b';
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  const periodText = analytics.period?.complete ? `${year} / full year` : `${year} / year to date`;
  ctx.textAlign = 'right';
  ctx.fillText(periodText, 968, 138);
  ctx.textAlign = 'left';

  // Rule
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.08)';
  ctx.beginPath();
  ctx.moveTo(112, 174);
  ctx.lineTo(968, 174);
  ctx.stroke();

  // Headline & total
  ctx.fillStyle = '#a1a1a6';
  ctx.font = '400 24px "IBM Plex Sans", sans-serif';
  ctx.fillText('Total contributions', 112, 260);

  ctx.fillStyle = '#b8e85c';
  ctx.font = '500 132px "IBM Plex Mono", monospace';
  ctx.fillText(Number(analytics.overview.totalContributions || 0).toLocaleString(), 108, 396);

  ctx.fillStyle = '#ededed';
  ctx.font = '400 54px Georgia, serif';
  ctx.fillText(analytics.personality || 'Annual recap', 112, 488);

  // Stat rule
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.08)';
  ctx.beginPath();
  ctx.moveTo(112, 548);
  ctx.lineTo(968, 548);
  ctx.stroke();

  const stats = [
    [String(analytics.overview.activeDays ?? 0), 'Active days'],
    [`${analytics.overview.longestStreak ?? 0} days`, 'Longest streak'],
    [analytics.languages?.[0]?.name || '—', 'Top language'],
  ];

  stats.forEach(([val, label], idx) => {
    const x = 112 + idx * 296;
    ctx.fillStyle = '#85858b';
    ctx.font = '400 20px "IBM Plex Sans", sans-serif';
    ctx.fillText(label, x, 608);
    ctx.fillStyle = '#ededed';
    ctx.font = '500 40px "IBM Plex Mono", monospace';
    ctx.fillText(val, x, 662);
  });

  // Heatmap section
  ctx.fillStyle = '#85858b';
  ctx.font = '400 20px "IBM Plex Sans", sans-serif';
  ctx.fillText('Contribution rhythm', 112, 770);

  const days = analytics.contributions?.daily || [];
  const start = days.length ? new Date(`${days[0].date}T00:00:00Z`) : new Date(Date.UTC(year, 0, 1));
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const map = new Map(days.map((day) => [day.date, day.count]));
  const levels = ['#1f1f23', '#2b4220', '#466b28', '#78a839', '#b8e85c'];

  const cell = 12;
  const gap = 4;
  for (let i = 0; i < 371; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const count = map.get(d.toISOString().slice(0, 10)) || 0;
    const lv = count === 0 ? 0 : count < 2 ? 1 : count < 5 ? 2 : count < 10 ? 3 : 4;
    ctx.fillStyle = levels[lv];
    const x = 112 + Math.floor(i / 7) * (cell + gap);
    const y = 804 + (i % 7) * (cell + gap);
    ctx.fillRect(x, y, cell, cell);
  }

  // Footer
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.08)';
  ctx.beginPath();
  ctx.moveTo(112, 1140);
  ctx.lineTo(968, 1140);
  ctx.stroke();

  ctx.fillStyle = '#ededed';
  ctx.font = '500 28px "IBM Plex Mono", monospace';
  ctx.fillText(`@${username}`, 112, 1212);

  ctx.fillStyle = '#85858b';
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`github-wrapped · ${year}`, 968, 1212);

  const link = document.createElement('a');
  link.download = `github-wrapped-${username}-${year}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
