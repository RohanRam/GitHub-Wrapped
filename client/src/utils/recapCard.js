// Official GitHub Octocat mark path (24×24 viewBox) rendered in pure vector so PNG export never fails on CORS
const GITHUB_PATH_DATA =
  'M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGitHubLogo(ctx, x, y, size, color = '#f4f4f2') {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 24;
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(GITHUB_PATH_DATA));
  ctx.restore();
}

function drawWrapGitMark(ctx, x, y, size) {
  const cells = [
    '#2f2f35', '#78a839', '#466b28',
    '#466b28', '#b8e85c', '#2f2f35',
    '#2f2f35', '#78a839', '#b8e85c',
  ];
  ctx.save();
  ctx.fillStyle = '#0d0d10';
  roundRectPath(ctx, x, y, size, size, size * 0.25);
  ctx.fill();
  const pad = size * 0.16;
  const gap = size * 0.06;
  const cell = (size - pad * 2 - gap * 2) / 3;
  cells.forEach((color, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    ctx.fillStyle = color;
    roundRectPath(ctx, x + pad + col * (cell + gap), y + pad + row * (cell + gap), cell, cell, 1.5);
    ctx.fill();
  });
  ctx.restore();
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not generate poster image.'));
    }, 'image/png');
  });
}

function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export async function downloadRecapCard(username, year, analytics) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { status: 'error' };

  // 1. Rich obsidian + emerald + violet editorial poster backdrop
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#0a0e0b');
  baseGrad.addColorStop(0.5, '#101214');
  baseGrad.addColorStop(1, '#171124');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Ambient corner light pools
  const limeGlow = ctx.createRadialGradient(210, 260, 40, 210, 260, 560);
  limeGlow.addColorStop(0, 'rgba(184, 232, 92, 0.26)');
  limeGlow.addColorStop(0.55, 'rgba(120, 168, 57, 0.08)');
  limeGlow.addColorStop(1, 'rgba(10, 14, 11, 0)');
  ctx.fillStyle = limeGlow;
  ctx.fillRect(0, 0, W, H);

  const cyanGlow = ctx.createRadialGradient(930, 220, 30, 930, 220, 460);
  cyanGlow.addColorStop(0, 'rgba(94, 234, 212, 0.16)');
  cyanGlow.addColorStop(1, 'rgba(16, 18, 20, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, W, H);

  const violetGlow = ctx.createRadialGradient(840, 1120, 40, 840, 1120, 560);
  violetGlow.addColorStop(0, 'rgba(167, 139, 250, 0.22)');
  violetGlow.addColorStop(1, 'rgba(16, 18, 20, 0)');
  ctx.fillStyle = violetGlow;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle halftone dot texture across the poster
  ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
  for (let gx = 40; gx < W; gx += 30) {
    for (let gy = 40; gy < H; gy += 30) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Giant translucent watermark year bleeding in background
  ctx.save();
  ctx.font = '700 410px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
  ctx.textAlign = 'right';
  ctx.fillText(`'${String(year).slice(-2)}`, W + 24, 520);
  ctx.restore();

  // 4. Outer poster card border with crisp corners & crop ticks
  const pad = 48;
  roundRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.fillStyle = 'rgba(18, 19, 22, 0.56)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Stencil graffiti corner brackets
  ctx.strokeStyle = '#b8e85c';
  ctx.lineWidth = 4;
  const br = 28;
  const cOff = 32;
  const corners = [
    [cOff, cOff, 1, 1],
    [W - cOff, cOff, -1, 1],
    [cOff, H - cOff, 1, -1],
    [W - cOff, H - cOff, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * br, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * br);
    ctx.stroke();
  });

  // 5. Header row: GitHub Octocat + WrapGit + Period Pill
  drawGitHubLogo(ctx, 96, 98, 42, '#f5f5f3');
  ctx.fillStyle = '#f5f5f3';
  ctx.font = '600 30px "IBM Plex Sans", sans-serif';
  ctx.fillText('WrapGit', 154, 130);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.5)';
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.fillText('×  GitHub', 284, 129);

  // Period tag pill
  const periodLabel = analytics.period?.complete ? `${year} · FULL YEAR` : `${year} · YEAR TO DATE`;
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  const pillW = ctx.measureText(periodLabel).width + 44;
  const pillX = W - 96 - pillW;
  roundRectPath(ctx, pillX, 98, pillW, 42, 21);
  ctx.fillStyle = 'rgba(184, 232, 92, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(184, 232, 92, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#b8e85c';
  ctx.fillText(periodLabel, pillX + 22, 126);

  // Subtle spray star accents
  ctx.save();
  ctx.fillStyle = '#b8e85c';
  ctx.font = '500 36px sans-serif';
  ctx.fillText('✦', 945, 250);
  ctx.fillStyle = '#5eead4';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('✦', 892, 300);
  ctx.restore();

  // 6. Hero figure with dynamic graffiti brush stroke behind it
  ctx.fillStyle = 'rgba(245, 245, 243, 0.66)';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.fillText('TOTAL CONTRIBUTIONS', 96, 238);

  // Energetic hand-drawn brush stroke
  ctx.save();
  const totalStr = Number(analytics.overview?.totalContributions || 0).toLocaleString();
  ctx.font = '700 164px "IBM Plex Mono", monospace';
  const numW = ctx.measureText(totalStr).width;
  const brushGrad = ctx.createLinearGradient(90, 0, 120 + numW, 0);
  brushGrad.addColorStop(0, '#b8e85c');
  brushGrad.addColorStop(0.55, '#5eead4');
  brushGrad.addColorStop(1, '#a78bfa');

  ctx.strokeStyle = 'rgba(184, 232, 92, 0.22)';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 404);
  ctx.quadraticCurveTo(96 + numW * 0.48, 386, 108 + numW, 412);
  ctx.stroke();

  ctx.fillStyle = brushGrad;
  ctx.fillText(totalStr, 90, 396);
  ctx.restore();

  // Archetype headline in expressive editorial serif + quote ribbon
  ctx.fillStyle = '#f5f5f3';
  ctx.font = '400 58px Georgia, serif';
  ctx.fillText(analytics.aiReview?.personality || analytics.personality || 'The Builder', 96, 492);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.62)';
  ctx.font = '400 22px "IBM Plex Sans", sans-serif';
  const subtitle = analytics.highlights?.topRepository
    ? `Top repository · ${analytics.highlights.topRepository}`
    : `Recorded across ${analytics.period?.label || year}`;
  ctx.fillText(subtitle, 96, 536);

  // 7. Three elevated glass stat tiles
  const stats = [
    { val: String(analytics.overview?.activeDays ?? 0), label: 'ACTIVE DAYS', accent: '#b8e85c' },
    { val: `${analytics.overview?.longestStreak ?? 0}d`, label: 'LONGEST STREAK', accent: '#5eead4' },
    { val: analytics.languages?.[0]?.name || '—', label: 'TOP LANGUAGE', accent: '#c4b5fd' },
  ];

  const cardY = 588;
  const cardH = 148;
  const cardGap = 20;
  const cardW = (W - 192 - cardGap * 2) / 3;
  stats.forEach((s, i) => {
    const x = 96 + i * (cardW + cardGap);
    roundRectPath(ctx, x, cardY, cardW, cardH, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Accent notch bar at top left of tile
    roundRectPath(ctx, x + 22, cardY + 22, 28, 4, 2);
    ctx.fillStyle = s.accent;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = s.val.length > 9 ? '600 32px "IBM Plex Sans", sans-serif' : '600 44px "IBM Plex Mono", monospace';
    ctx.fillText(s.val, x + 22, cardY + 90);

    ctx.fillStyle = 'rgba(245, 245, 243, 0.56)';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText(s.label, x + 22, cardY + 124);
  });

  // 8. Secondary metadata pills (PRs merged, peak month, avg/day)
  const chips = [
    `PEAK MONTH: ${analytics.highlights?.mostActiveMonth || '—'}`,
    `AVG / ACTIVE DAY: ${analytics.overview?.averagePerActiveDay ?? 0}`,
    `REPOS CREATED: ${analytics.repositories?.created ?? 0}`,
  ];
  let chipX = 96;
  const chipY = 768;
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  chips.forEach((text) => {
    const cw = ctx.measureText(text).width + 32;
    if (chipX + cw > W - 96) return;
    roundRectPath(ctx, chipX, chipY, cw, 38, 19);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 245, 243, 0.8)';
    ctx.fillText(text, chipX + 16, chipY + 24);
    chipX += cw + 12;
  });

  // 9. Contribution Heatmap container card
  const hmBoxX = 96;
  const hmBoxY = 842;
  const hmBoxW = W - 192;
  const hmBoxH = 264;
  roundRectPath(ctx, hmBoxX, hmBoxY, hmBoxW, hmBoxH, 20);
  ctx.fillStyle = 'rgba(13, 14, 17, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 245, 243, 0.65)';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText('CONTRIBUTION RHYTHM', hmBoxX + 28, hmBoxY + 38);

  const legend = ['#1e2220', '#2b4f21', '#4f822b', '#86be3e', '#c8f868'];
  let lx = hmBoxX + hmBoxW - 148;
  ctx.fillStyle = 'rgba(245, 245, 243, 0.45)';
  ctx.font = '400 13px "IBM Plex Mono", monospace';
  ctx.fillText('LESS', lx - 42, hmBoxY + 36);
  legend.forEach((col) => {
    ctx.fillStyle = col;
    roundRectPath(ctx, lx, hmBoxY + 24, 12, 12, 3);
    ctx.fill();
    lx += 16;
  });
  ctx.fillStyle = 'rgba(245, 245, 243, 0.45)';
  ctx.fillText('MORE', lx + 4, hmBoxY + 36);

  const days = analytics.contributions?.daily || [];
  const start = days.length ? new Date(`${days[0].date}T00:00:00Z`) : new Date(Date.UTC(year, 0, 1));
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const map = new Map(days.map((d) => [d.date, d.count]));

  const cols = 53;
  const rows = 7;
  const gridPadX = 28;
  const gridW = hmBoxW - gridPadX * 2;
  const cellGap = 4;
  const cellSize = Math.floor((gridW - cellGap * (cols - 1)) / cols);
  const startX = hmBoxX + Math.floor((hmBoxW - (cellSize * cols + cellGap * (cols - 1))) / 2);
  const startY = hmBoxY + 66;

  for (let i = 0; i < cols * rows; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const count = map.get(d.toISOString().slice(0, 10)) || 0;
    const lv = count === 0 ? 0 : count < 2 ? 1 : count < 5 ? 2 : count < 10 ? 3 : 4;
    const col = Math.floor(i / 7);
    const row = i % 7;
    const cx = startX + col * (cellSize + cellGap);
    const cy = startY + row * (cellSize + cellGap);
    ctx.fillStyle = legend[lv];
    roundRectPath(ctx, cx, cy, cellSize, cellSize, 3);
    ctx.fill();
  }

  // Footer strip inside heatmap card
  ctx.fillStyle = 'rgba(245, 245, 243, 0.45)';
  ctx.font = '400 14px "IBM Plex Mono", monospace';
  ctx.fillText(`JAN 01  —  ${String(analytics.period?.to || year).toUpperCase()}`, hmBoxX + 28, hmBoxY + hmBoxH - 24);
  ctx.textAlign = 'right';
  ctx.fillText(`${analytics.overview?.activeDays ?? 0} ACTIVE DAYS LOGGED`, hmBoxX + hmBoxW - 28, hmBoxY + hmBoxH - 24);
  ctx.textAlign = 'left';

  // 10. Poster footer with handle, WrapGit mark, GitHub logo, and domain
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 1166);
  ctx.lineTo(W - 96, 1166);
  ctx.stroke();

  drawWrapGitMark(ctx, 96, 1196, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 32px "IBM Plex Mono", monospace';
  ctx.fillText(`@${username}`, 162, 1226);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.5)';
  ctx.font = '400 18px "IBM Plex Mono", monospace';
  ctx.fillText(`MY ${year} YEAR IN CODE`, 162, 1252);

  // Right footer GitHub badge + URL
  drawGitHubLogo(ctx, W - 96 - 24, 1196, 24, '#b8e85c');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5f5f3';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('wrapgit.vercel.app', W - 130, 1216);
  ctx.fillStyle = 'rgba(245, 245, 243, 0.45)';
  ctx.font = '400 16px "IBM Plex Mono", monospace';
  ctx.fillText('BUILT WITH GITHUB DATA', W - 96, 1252);
  ctx.textAlign = 'left';

  const filename = `wrapgit-${username}-${year}.png`;
  const blob = await canvasToBlob(canvas);
  const file = typeof File !== 'undefined' ? new File([blob], filename, { type: 'image/png' }) : null;

  // On iOS / touch devices, use the native Share Sheet so users can tap "Save Image" into Photos
  if (
    isIOSDevice() &&
    file &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: `WrapGit ${year} — @${username}`,
      });
      return { status: 'shared' };
    } catch (error) {
      if (error?.name === 'AbortError') return { status: 'cancelled' };
      // Fall through to preview modal on non-abort share failures on iOS
    }
  }

  const objectUrl = URL.createObjectURL(blob);

  // If still on iOS (e.g. embedded webview without file-share support), show image for long-press Save
  if (isIOSDevice()) {
    return { status: 'preview', url: objectUrl, filename };
  }

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  return { status: 'downloaded' };
}
