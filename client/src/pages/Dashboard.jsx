import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  Copy,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  Globe,
  Lock,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api.js';
import { AnimatedNumber, CommitMatrixLottie, EASE } from '../components/MotionPrimitives.jsx';
import { ProgressiveLoader } from '../components/ServerWake.jsx';

gsap.registerPlugin(ScrollTrigger);

const CURRENT_YEAR = new Date().getFullYear();
const AVAILABLE_YEARS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function useCardTilt(cardRef, glareRef, opts = {}) {
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    if (prefersReduced || !cardRef.current) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const cardEl = cardRef.current;
    const glareEl = glareRef?.current;
    const maxRy = opts.maxRy ?? 5;
    const maxRx = opts.maxRx ?? 4;

    const rxTo = gsap.quickTo(cardEl, 'rotationX', { duration: 0.4, ease: 'power3.out' });
    const ryTo = gsap.quickTo(cardEl, 'rotationY', { duration: 0.4, ease: 'power3.out' });
    const gxTo = glareEl ? gsap.quickTo(glareEl, 'xPercent', { duration: 0.35, ease: 'power3.out' }) : null;
    const gyTo = glareEl ? gsap.quickTo(glareEl, 'yPercent', { duration: 0.35, ease: 'power3.out' }) : null;
    const goTo = glareEl ? gsap.quickTo(glareEl, 'opacity', { duration: 0.3, ease: 'power2.out' }) : null;

    const onMove = (e) => {
      const rect = cardEl.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.55)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.55)));
      ryTo(nx * maxRy);
      rxTo(-ny * maxRx);
      if (gxTo && gyTo && goTo) {
        gxTo(nx * 35);
        gyTo(ny * 35);
        goTo(1);
      }
    };

    const onLeave = () => {
      rxTo(0);
      ryTo(0);
      if (goTo) goTo(0);
    };

    cardEl.addEventListener('pointermove', onMove, { passive: true });
    cardEl.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      cardEl.removeEventListener('pointermove', onMove);
      cardEl.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReduced, cardRef, glareRef, opts.maxRx, opts.maxRy]);
}

function Heatmap({ days = [], year, onHoverDay }) {
  const columns = useMemo(() => {
    const map = new Map(days.map((d) => [d.date, d.count]));
    const start = new Date(`${days[0]?.date || `${year}-01-01`}T00:00:00Z`);
    const first = new Date(start);
    first.setUTCDate(first.getUTCDate() - first.getUTCDay());
    const cols = [];
    for (let w = 0; w < 53; w += 1) {
      const rows = [];
      for (let r = 0; r < 7; r += 1) {
        const d = new Date(first);
        d.setUTCDate(first.getUTCDate() + w * 7 + r);
        const key = d.toISOString().slice(0, 10);
        const count = map.get(key) || 0;
        const level = count === 0 ? 0 : count < 2 ? 1 : count < 5 ? 2 : count < 10 ? 3 : 4;
        rows.push({ key, count, level });
      }
      cols.push(rows);
    }
    return cols;
  }, [days, year]);

  return (
    <div className="heatmap-scroll">
      <div className="heatmap-wrap" onMouseLeave={() => onHoverDay?.(null)}>
        <div className="weekday-labels" aria-hidden="true">
          <span />
          <span>Mon</span>
          <span />
          <span>Wed</span>
          <span />
          <span>Fri</span>
          <span />
        </div>
        <div className="heatmap-grid" role="img" aria-label={`Daily contribution heatmap for ${year}`}>
          {columns.map((col, wIdx) => (
            <div className="heatmap-col" key={wIdx}>
              {col.map((cell) => (
                <i
                  key={cell.key}
                  title={`${cell.key}: ${cell.count} ${cell.count === 1 ? 'contribution' : 'contributions'}`}
                  className={`heat-cell level-${cell.level}`}
                  onMouseEnter={() => onHoverDay?.(cell)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, suffix = '', note, accent = false, delay = 0 }) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  useCardTilt(cardRef, glareRef, { maxRy: 6, maxRx: 5 });

  return (
    <motion.div
      className="stat-card-stage"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
    >
      <div className={`stat-card${accent ? ' is-accent' : ''}`} ref={cardRef}>
        <div className="card-glare" ref={glareRef} aria-hidden="true" />
        <span className="stat-label">{label}</span>
        <strong className="stat-value">
          <AnimatedNumber value={value} suffix={suffix} duration={0.95} />
        </strong>
        {note && <span className="stat-note">{note}</span>}
      </div>
    </motion.div>
  );
}

function StoryCallout({ year }) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  useCardTilt(cardRef, glareRef, { maxRy: 4, maxRx: 3 });

  return (
    <div className="story-callout-stage" data-dash-reveal>
      <div className="story-callout" ref={cardRef}>
        <div className="card-glare" ref={glareRef} aria-hidden="true" />
        <div>
          <h2>View the {year} presentation</h2>
          <p>Six full-screen slides with keyboard navigation and a downloadable 1080×1350 card.</p>
        </div>
        <motion.div whileTap={{ scale: 0.97 }}>
          <Link className="btn btn-accent" to={`/wrapped/${year}`}>
            Open story deck
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

function MonthlyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div
      style={{
        background: '#1f1f23',
        border: '1px solid rgba(237, 237, 237, 0.14)',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 12,
        fontFamily: 'var(--font-mono)',
        color: '#ededed',
      }}
    >
      <div style={{ color: '#a1a1a6', marginBottom: 2 }}>{label}</div>
      <div style={{ color: '#ededed', fontWeight: 500 }}>
        {Number(val).toLocaleString()} {val === 1 ? 'contribution' : 'contributions'}
      </div>
    </div>
  );
}

export default function Dashboard({ user, onNotify }) {
  const { year: yearParam } = useParams();
  const navigate = useNavigate();
  const year = Number(yearParam) || new Date().getFullYear();
  const rootRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [recap, setRecap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [visibilityBusy, setVisibilityBusy] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecap(null);
    setError('');
    setHoveredDay(null);
    api
      .recap(year)
      .then((res) => {
        if (active) setRecap(res);
      })
      .catch((e) => {
        if (active && !e.message.toLowerCase().includes('not found')) {
          setError(e.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year]);

  // Choreographed GSAP entrance for heatmap wave, panels, and activity rows
  useEffect(() => {
    if (prefersReduced || loading || busy || !recap?.analytics || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      // 53-column GPU heatmap sweep wave
      gsap.fromTo(
        '.heatmap-col',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.out',
          stagger: 0.015,
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.heatmap-grid',
            start: 'top 92%',
            once: true,
          },
        }
      );

      // Scroll-revealed dashboard cards & summary blocks
      gsap.utils.toArray('[data-dash-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // Staggered slide-in for PR/issue/repo breakdown rows
      gsap.fromTo(
        '.activity-row',
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          duration: 0.38,
          ease: 'power2.out',
          stagger: 0.055,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.activity-list',
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReduced, loading, busy, recap, year]);

  const generate = async () => {
    setBusy(true);
    setError('');
    try {
      const next = await api.generate(year);
      setRecap(next);
      onNotify?.(`${year} recap updated`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const togglePublic = async () => {
    if (!recap) return;
    setVisibilityBusy(true);
    setError('');
    try {
      const next = await api.publish(year, !recap.isPublic);
      setRecap(next);
      onNotify?.(next.isPublic ? 'Recap is now public' : 'Recap set to private');
    } catch (e) {
      setError(e.message);
    } finally {
      setVisibilityBusy(false);
    }
  };

  const copyPublicLink = async () => {
    const url = `${window.location.origin}/u/${user.username}/${year}`;
    try {
      await navigator.clipboard.writeText(url);
      onNotify?.('Public link copied');
    } catch {
      onNotify?.('Could not copy link');
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your GitHub Wrapped account, encrypted token, and all saved recaps? This cannot be undone.')) {
      return;
    }
    try {
      await api.deleteAccount();
      window.location.href = '/';
    } catch (e) {
      setError(e.message);
    }
  };

  const data = recap?.analytics;
  const languages = data?.languages || [];
  const monthly = data?.contributions?.monthly || [];
  const peakMonthCount = Math.max(0, ...monthly.map((m) => m.count));

  return (
    <motion.main
      ref={rootRef}
      className="dashboard wrap"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <div className="dash-header">
        <div className="dash-title-group">
          <span className="index-label">@{user.username} / Annual summary</span>
          <h1>{year} recap</h1>
          <p className="dash-subtitle">
            <span>{data?.period?.label || `Calendar year ${year}`}</span>
            {recap && (
              <span className="period-tag">
                <span className="dot" />
                {recap.isCompleteYear ? 'Full year' : 'Year to date'}
              </span>
            )}
          </p>
        </div>

        <div className="dash-actions">
          <div className="year-tabs" role="tablist" aria-label="Select recap year">
            {AVAILABLE_YEARS.map((y) => {
              const active = y === year;
              return (
                <button
                  key={y}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  className={`year-tab${active ? ' is-active' : ''}`}
                  onClick={() => navigate(`/dashboard/${y}`)}
                >
                  {active && (
                    <motion.span
                      layoutId="year-tab-indicator"
                      className="year-tab-bg"
                      transition={{ duration: 0.24, ease: EASE }}
                    />
                  )}
                  {y}
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="btn btn-accent"
            onClick={generate}
            disabled={busy}
          >
            <RefreshCw size={16} strokeWidth={1.5} className={busy ? 'spin' : undefined} />
            {busy ? 'Generating…' : recap ? 'Refresh recap' : 'Generate recap'}
          </motion.button>
        </div>
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {(loading || busy) && (
        <ProgressiveLoader
          key={busy ? 'gen' : 'load'}
          title={busy ? `Compiling ${year}` : `Loading ${year}`}
          description={
            busy
              ? 'Reading your contribution calendar, accessible public repositories, and pull request counts.'
              : 'Checking for an existing saved recap.'
          }
          slowTitle={busy ? `Still compiling ${year}` : undefined}
          slowDescription={
            busy
              ? 'Fetching language bytes and search totals from GitHub can take several seconds for larger accounts.'
              : undefined
          }
        />
      )}

      {!loading && !busy && !recap && (
        <div className="state-view">
          <CommitMatrixLottie loop={false} />
          <h2>No {year} recap yet</h2>
          <p>
            Generate a summary from your GitHub contribution calendar, language bytes across recent public
            repositories, and authored PR and issue counts.
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="btn btn-primary"
            onClick={generate}
          >
            Generate {year} recap
            <ArrowRight size={16} strokeWidth={1.5} />
          </motion.button>
        </div>
      )}

      {!loading && !busy && recap && data && (
        <>
          <div className="dash-meta">
            <div className="dash-meta-left">
              <span>Updated {new Date(recap.generatedAt).toLocaleString()}</span>
              {data.personality && (
                <>
                  <span>·</span>
                  <span>{data.personality}</span>
                </>
              )}
            </div>
            <div className="dash-meta-actions">
              <Link className="inline-link" to={`/wrapped/${year}`}>
                Open six-slide story
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Section 1: Stats — Pure numeric KPIs & heatmap */}
          <div id="dash-stats" className="dash-anchor">
            <div className="stats-grid">
              <StatCard
                label="Total contributions"
                value={data.overview.totalContributions}
                note="GitHub contribution calendar"
                accent
                delay={0.04}
              />
              <StatCard
                label="Commit contributions"
                value={data.overview.commitContributions}
                note="Contribution records"
                delay={0.1}
              />
              <StatCard
                label="Active days"
                value={data.overview.activeDays}
                note={`${data.overview.averagePerActiveDay} avg per active day`}
                delay={0.16}
              />
              <StatCard
                label="Longest streak"
                value={data.overview.longestStreak}
                suffix=" days"
                note={`Within ${data.period.label}`}
                delay={0.22}
              />
            </div>

            <section className="panel" style={{ marginBottom: 16 }} data-dash-reveal>
              <div className="panel-head">
                <div>
                  <h2>Contribution rhythm</h2>
                  <p>Daily totals from GitHub GraphQL contribution calendar</p>
                </div>
                <span className={`heat-readout${hoveredDay ? '' : ' is-muted'}`}>
                  {hoveredDay
                    ? `${hoveredDay.key} · ${hoveredDay.count} ${hoveredDay.count === 1 ? 'contribution' : 'contributions'}`
                    : data.period.label}
                </span>
              </div>

              <Heatmap days={data.contributions.daily} year={year} onHoverDay={setHoveredDay} />

              <div className="heatmap-foot">
                <div className="heatmap-summary">
                  <div>
                    <span>Most active month</span>
                    <strong>{data.highlights.mostActiveMonth || '—'}</strong>
                  </div>
                  <div>
                    <span>Average per active day</span>
                    <strong>
                      <AnimatedNumber
                        value={data.overview.averagePerActiveDay}
                        format={(n) => n.toFixed(1)}
                      />
                    </strong>
                  </div>
                  <div>
                    <span>Top contribution repository</span>
                    <strong className="mono" style={{ fontSize: 13 }}>
                      {data.highlights.topRepository || '—'}
                    </strong>
                  </div>
                </div>
                <div className="heat-legend" aria-hidden="true">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map((lv) => (
                    <i key={lv} className={`heat-cell level-${lv}`} />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </section>
          </div>

          {/* Section 2: Cards — Monthly chart, languages & activity breakdown */}
          <div id="dash-cards" className="dash-anchor">
            <div className="dash-grid">
              <section className="panel" data-dash-reveal>
                <div className="panel-head">
                  <div>
                    <h2>Monthly contributions</h2>
                    <p>Peak month highlighted</p>
                  </div>
                  <span className="panel-meta">{year}</span>
                </div>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart key={year} data={monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke="rgba(237, 237, 237, 0.06)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: '#85858b', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#85858b', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<MonthlyTooltip />} cursor={{ fill: 'rgba(237, 237, 237, 0.04)' }} />
                      <Bar
                        dataKey="count"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={36}
                        isAnimationActive={!prefersReduced}
                        animationDuration={850}
                        animationEasing="ease-out"
                      >
                        {monthly.map((entry) => (
                          <Cell
                            key={entry.month}
                            fill={entry.count > 0 && entry.count === peakMonthCount ? '#b8e85c' : '#2f2f35'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel" data-dash-reveal>
                <div className="panel-head">
                  <div>
                    <h2>Languages</h2>
                    <p>By bytes across up to 50 recent public repos</p>
                  </div>
                  <span className="panel-meta">{languages.length}</span>
                </div>

                {languages.length ? (
                  <div className="language-list">
                    {languages.slice(0, 6).map((lang, idx) => (
                      <motion.div
                        className="language-row"
                        key={lang.name}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.38, delay: idx * 0.05, ease: EASE }}
                      >
                        <div className="language-row-top">
                          <span className="language-name">
                            <i className={`language-swatch${idx === 0 ? ' is-top' : ''}`} />
                            {lang.name}
                          </span>
                          <span className="language-stats">
                            <span>{formatBytes(lang.bytes)}</span>
                            <strong>
                              <AnimatedNumber
                                value={lang.percentage}
                                suffix="%"
                                inView
                                format={(n) => n.toFixed(1)}
                              />
                            </strong>
                          </span>
                        </div>
                        <div className="bar-track">
                          <motion.div
                            className={`bar-fill${idx === 0 ? ' is-accent' : ''}`}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: Math.max(0.02, lang.percentage / 100) }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.65, delay: 0.08 + idx * 0.06, ease: EASE }}
                            style={{ width: '100%', transformOrigin: 'left' }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
                    No language bytes were returned for your accessible public repositories.
                  </p>
                )}
              </section>

              <section className="panel panel-span" data-dash-reveal>
                <div className="panel-head">
                  <div>
                    <h2>Pull requests, issues, and repositories</h2>
                    <p>Search-based totals return a dash if GitHub omits or rate-limits them</p>
                  </div>
                  <span className="panel-meta">Accessible public scope</span>
                </div>

                <div className="activity-list">
                  <div className="activity-row">
                    <span className="activity-row-label">
                      <GitPullRequest size={16} strokeWidth={1.5} />
                      Pull requests opened
                    </span>
                    <strong>
                      <AnimatedNumber value={data.pullRequests.opened} inView />
                    </strong>
                  </div>
                  <div className="activity-row">
                    <span className="activity-row-label">
                      <Check size={16} strokeWidth={1.5} />
                      Pull requests merged
                    </span>
                    <strong>
                      <AnimatedNumber value={data.pullRequests.merged} inView />
                    </strong>
                  </div>
                  <div className="activity-row">
                    <span className="activity-row-label">
                      <GitCommitHorizontal size={16} strokeWidth={1.5} />
                      Issues opened
                    </span>
                    <strong>
                      <AnimatedNumber value={data.issues.opened} inView />
                    </strong>
                  </div>
                  <div className="activity-row">
                    <span className="activity-row-label">
                      <Check size={16} strokeWidth={1.5} />
                      Issues closed
                    </span>
                    <strong>
                      <AnimatedNumber value={data.issues.closed} inView />
                    </strong>
                  </div>
                  <div className="activity-row">
                    <span className="activity-row-label">
                      <GitBranch size={16} strokeWidth={1.5} />
                      Public repositories created
                    </span>
                    <strong>
                      <AnimatedNumber value={data.repositories.created} inView />
                    </strong>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Section 3: Summary — Optional AI review, presentation & visibility */}
          <div id="dash-summary" className="dash-anchor">
            {data.aiReview && (
              <section className="panel" style={{ marginTop: 16 }} data-dash-reveal>
                <div className="panel-head">
                  <div>
                    <h2>Written summary</h2>
                    <p>Generated from aggregate metrics only — no source code is sent</p>
                  </div>
                  <span className="panel-meta">Optional AI</span>
                </div>
                <div className="ai-note">
                  <div>
                    <h3>{data.aiReview.headline || `${year} summary`}</h3>
                    <p>{data.aiReview.review}</p>
                  </div>
                  <div className="ai-aside">
                    <div>
                      <span>Archetype</span>
                      <strong>{data.aiReview.personality || data.personality}</strong>
                    </div>
                    <div>
                      <span>Notable detail</span>
                      <strong>{data.aiReview.highlight || '—'}</strong>
                    </div>
                    {data.aiReview.roast && (
                      <div>
                        <span>Side note</span>
                        <strong>{data.aiReview.roast}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            <StoryCallout year={year} />

            <div className="visibility-panel" data-dash-reveal>
              <div className="visibility-info">
                {recap.isPublic ? <Globe size={18} strokeWidth={1.5} /> : <Lock size={18} strokeWidth={1.5} />}
                <div>
                  <strong>{recap.isPublic ? 'Published summary' : 'Private recap'}</strong>
                  <p>
                    {recap.isPublic
                      ? `Anyone with the link can view your ${year} aggregate summary.`
                      : 'Only your signed-in account can open this recap.'}
                  </p>
                </div>
              </div>

              <div className="visibility-actions">
                {recap.isPublic && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={copyPublicLink}>
                    <Copy size={14} strokeWidth={1.5} />
                    Copy link
                  </button>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="btn btn-secondary btn-sm"
                  onClick={togglePublic}
                  disabled={visibilityBusy}
                >
                  {visibilityBusy ? 'Saving…' : recap.isPublic ? 'Make private' : 'Publish summary'}
                </motion.button>
                <button type="button" className="btn-danger-link" onClick={deleteAccount}>
                  <Trash2 size={14} strokeWidth={1.5} />
                  Delete account data
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </motion.main>
  );
}
