import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { api } from '../services/api.js';
import { AnimatedNumber, EASE } from '../components/MotionPrimitives.jsx';
import { ProgressiveLoader } from '../components/ServerWake.jsx';

export default function PublicRecap() {
  const { username, year } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');
    api
      .publicRecap(username, year)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [username, year]);

  if (error) {
    return (
      <main className="state-view wrap">
        <h2>Recap unavailable</h2>
        <p>This recap is either private or does not exist.</p>
        <Link to="/" className="btn btn-primary">
          Return home
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="wrap">
        <ProgressiveLoader
          title="Loading recap"
          description={`Fetching published summary for @${username}.`}
        />
      </main>
    );
  }

  const a = data.analytics;

  return (
    <motion.main
      className="public-page wrap"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div className="public-header">
        <div className="public-identity">
          <img src={data.user.avatarUrl} alt={`${data.user.username} avatar`} />
          <div>
            <h1>{data.user.name || data.user.username}</h1>
            <a href={`https://github.com/${data.user.username}`} target="_blank" rel="noreferrer">
              @{data.user.username}
              <ExternalLink size={13} strokeWidth={1.5} />
            </a>
          </div>
        </div>
        <span className="period-tag">
          <span className="dot" />
          {year} · {a.period.label}
        </span>
      </div>

      <section className="public-hero-card">
        <div>
          <strong className="public-total">
            <AnimatedNumber value={a.overview.totalContributions} />
          </strong>
        </div>
        <div className="public-total-meta">
          <span>Total contributions</span>
          <p>{a.personality || 'Annual GitHub summary'}</p>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Active days</span>
          <strong className="stat-value">
            <AnimatedNumber value={a.overview.activeDays} />
          </strong>
          <span className="stat-note">{a.overview.averagePerActiveDay} avg per day</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Longest streak</span>
          <strong className="stat-value">
            <AnimatedNumber value={a.overview.longestStreak} suffix=" days" />
          </strong>
          <span className="stat-note">Consecutive active days</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Top language</span>
          <strong className="stat-value" style={{ fontSize: 24 }}>
            {a.languages?.[0]?.name || '—'}
          </strong>
          <span className="stat-note">
            {a.languages?.[0] ? `${a.languages[0].percentage}% of measured bytes` : 'No byte data'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Public repos created</span>
          <strong className="stat-value">
            <AnimatedNumber value={a.repositories.created} />
          </strong>
          <span className="stat-note">Owned in {year}</span>
        </div>
      </div>

      <div className="public-foot">
        <span>
          Published with <Link to="/">GitHub Wrapped</Link>
        </span>
        <span className="mono" style={{ fontSize: 12 }}>
          Updated {new Date(data.generatedAt).toLocaleDateString()}
        </span>
      </div>
    </motion.main>
  );
}
