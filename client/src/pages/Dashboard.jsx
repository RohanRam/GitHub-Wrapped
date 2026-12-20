import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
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

const AVAILABLE_YEARS = [2026, 2025, 2024];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Heatmap({ days = [], year }) {
  const map = new Map(days.map((d) => [d.date, d.count]));
  const start = new Date(`${days[0]?.date || `${year}-01-01`}T00:00:00Z`);
  const first = new Date(start);
  first.setUTCDate(first.getUTCDate() - first.getUTCDay());
  const totalWeeks = 53;

  return (
    <div className="heatmap-scroll">
      <div className="heatmap-wrap">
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
          {Array.from({ length: totalWeeks * 7 }, (_, i) => {
            const d = new Date(first);
            d.setUTCDate(first.getUTCDate() + i);
            const key = d.toISOString().slice(0, 10);
            const count = map.get(key) || 0;
            const level = count === 0 ? 0 : count < 2 ? 1 : count < 5 ? 2 : count < 10 ? 3 : 4;
            return (
              <i
                key={key}
                title={`${key}: ${count} ${count === 1 ? 'contribution' : 'contributions'}`}
                className={`heat-cell level-${level}`}
                style={{ gridColumn: Math.floor(i / 7) + 1, gridRow: (i % 7) + 1 }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, suffix = '', note, accent = false }) {
  return (
    <div className={`stat-card${accent ? ' is-accent' : ''}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">
        <AnimatedNumber value={value} suffix={suffix} />
      </strong>
      {note && <span className="stat-note">{note}</span>}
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

  const [recap, setRecap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [visibilityBusy, setVisibilityBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecap(null);
    setError('');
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
      className="dashboard wrap"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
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
                      transition={{ duration: 0.22, ease: EASE }}
                    />
                  )}
                  {y}
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className="btn btn-accent"
            onClick={generate}
            disabled={busy}
          >
            <RefreshCw size={16} strokeWidth={1.5} />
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
        <div className="state-view">
          <CommitMatrixLottie large />
          <h2>{busy ? `Compiling ${year}` : `Loading ${year}`}</h2>
          <p>
            {busy
              ? 'Reading your contribution calendar, accessible public repositories, and pull request counts.'
              : 'Checking for an existing saved recap.'}
          </p>
        </div>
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
            whileTap={{ scale: 0.98 }}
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
            />
            <StatCard
              label="Commit contributions"
              value={data.overview.commitContributions}
              note="Contribution records"
            />
            <StatCard
              label="Active days"
              value={data.overview.activeDays}
              note={`${data.overview.averagePerActiveDay} avg per active day`}
            />
            <StatCard
              label="Longest streak"
              value={data.overview.longestStreak}
              suffix=" days"
              note={`Within ${data.period.label}`}
            />
          </div>

          {/* Row 2: Full-width heatmap panel */}
          <section className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-head">
              <div>
                <h2>Contribution rhythm</h2>
                <p>Daily totals from GitHub GraphQL contribution calendar</p>
              </div>
              <span className="panel-meta">{data.period.label}</span>
            </div>

            <Heatmap days={data.contributions.daily} year={year} />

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
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Monthly contributions</h2>
                  <p>Peak month highlighted</p>
                </div>
                <span className="panel-meta">{year}</span>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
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
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={36}>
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

            <section className="panel">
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
                    <div className="language-row" key={lang.name}>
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
                              format={(n) => n.toFixed(1)}
                            />
                          </strong>
                        </span>
                      </div>
                      <div className="bar-track">
                        <motion.div
                          className={`bar-fill${idx === 0 ? ' is-accent' : ''}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: Math.max(0.02, lang.percentage / 100) }}
                          transition={{ duration: 0.55, delay: idx * 0.05, ease: EASE }}
                          style={{ width: '100%', transformOrigin: 'left' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
                  No language bytes were returned for your accessible public repositories.
                </p>
              )}
            </section>

            {/* Row 4: Activity breakdown list */}
            <section className="panel panel-span">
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
                    <AnimatedNumber value={data.pullRequests.opened} />
                  </strong>
                </div>
                <div className="activity-row">
                  <span className="activity-row-label">
                    <Check size={16} strokeWidth={1.5} />
                    Pull requests merged
                  </span>
                  <strong>
                    <AnimatedNumber value={data.pullRequests.merged} />
                  </strong>
                </div>
                <div className="activity-row">
                  <span className="activity-row-label">
                    <GitCommitHorizontal size={16} strokeWidth={1.5} />
                    Issues opened
                  </span>
                  <strong>
                    <AnimatedNumber value={data.issues.opened} />
                  </strong>
                </div>
                <div className="activity-row">
                  <span className="activity-row-label">
                    <Check size={16} strokeWidth={1.5} />
                    Issues closed
                  </span>
                  <strong>
                    <AnimatedNumber value={data.issues.closed} />
                  </strong>
                </div>
                <div className="activity-row">
                  <span className="activity-row-label">
                    <GitBranch size={16} strokeWidth={1.5} />
                    Public repositories created
                  </span>
                  <strong>
                    <AnimatedNumber value={data.repositories.created} />
                  </strong>
                </div>
              </div>
            </section>
          </div>
          </div>

          {/* Section 3: Summary — Optional AI review, presentation & visibility */}
          <div id="dash-summary" className="dash-anchor">
            {data.aiReview && (
              <section className="panel" style={{ marginTop: 16 }}>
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

          <div className="story-callout">
            <div>
              <h2>View the {year} presentation</h2>
              <p>Six full-screen slides with keyboard navigation and a downloadable 1080×1350 card.</p>
            </div>
            <Link className="btn btn-primary" to={`/wrapped/${year}`}>
              Open story deck
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="visibility-panel">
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
                whileTap={{ scale: 0.98 }}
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
