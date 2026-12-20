import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Download, Share2 } from 'lucide-react';
import { api } from '../services/api.js';
import { downloadRecapCard } from '../utils/recapCard.js';
import { AnimatedNumber, CommitMatrixLottie, EASE } from '../components/MotionPrimitives.jsx';

export default function Wrapped({ user, onNotify }) {
  const { year: yearParam } = useParams();
  const navigate = useNavigate();
  const year = Number(yearParam) || new Date().getFullYear();

  const [recap, setRecap] = useState(null);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    setIndex(0);
    setError('');
    api
      .recap(year)
      .then(setRecap)
      .catch((e) => setError(e.message));
  }, [year]);

  const slides = useMemo(() => {
    if (!recap?.analytics) return [];
    const a = recap.analytics;
    const topLang = a.languages?.[0];
    return [
      {
        index: '01',
        label: `${year} overview`,
        title: `${year} in\ncontributions`,
        body: `Recorded across ${a.period.label.toLowerCase()} from your GitHub contribution calendar.`,
        value: Number(a.overview.totalContributions || 0),
        valueSuffix: '',
        valueLabel: 'Total contributions',
        isText: false,
      },
      {
        index: '02',
        label: 'Consistency',
        title: `Active on\n${a.overview.activeDays} days`,
        body: `An average of ${a.overview.averagePerActiveDay} contributions on every active day inside this window.`,
        value: Number(a.overview.longestStreak || 0),
        valueSuffix: 'd',
        valueLabel: 'Longest streak',
        isText: false,
      },
      {
        index: '03',
        label: 'Primary language',
        title: topLang ? `Most bytes in\n${topLang.name}` : 'Language data\nunavailable',
        body: topLang
          ? `Accounted for ${topLang.percentage}% of measured bytes across up to 50 recent public repositories.`
          : 'No language byte counts were returned for your accessible public repositories.',
        value: topLang ? Number(topLang.percentage || 0) : null,
        valueSuffix: '%',
        valueFormat: (n) => n.toFixed(1),
        valueLabel: topLang ? topLang.name : 'Measured share',
        isText: false,
      },
      {
        index: '04',
        label: 'Repositories',
        title: 'New projects\nstarted',
        body: a.highlights.topRepository
          ? `Most active contribution repository this period: ${a.highlights.topRepository}.`
          : 'No single top contribution repository was identified for this period.',
        value: Number(a.repositories.created ?? 0),
        valueSuffix: '',
        valueLabel: 'Public repos created',
        isText: false,
      },
      {
        index: '05',
        label: 'Pattern',
        title: a.aiReview?.personality || a.personality || 'The Builder',
        body: a.aiReview?.roast || 'Derived from active days, streak length, language spread, and pull request counts.',
        value: a.highlights.mostActiveMonth || '—',
        valueLabel: 'Peak month',
        isText: true,
      },
      {
        index: '06',
        label: `End of ${year}`,
        title: 'Save or share\nthe summary',
        body:
          a.aiReview?.review ||
          'Download a 1080×1350 card for sharing, or return to the dashboard to manage public visibility.',
        value: Number(a.overview.totalContributions || 0),
        valueSuffix: '',
        valueLabel: `${year} total`,
        isText: false,
      },
    ];
  }, [recap, year]);

  const go = useCallback(
    (step) => {
      if (!slides.length) return;
      setDirection(step >= 0 ? 1 : -1);
      setIndex((curr) => Math.max(0, Math.min(slides.length - 1, curr + step)));
    },
    [slides.length]
  );

  const jumpTo = (target) => {
    setDirection(target >= index ? 1 : -1);
    setIndex(target);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'Escape') {
        navigate(`/dashboard/${year}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, navigate, year]);

  const share = async () => {
    const url = recap?.isPublic
      ? `${window.location.origin}/u/${user.username}/${year}`
      : window.location.href;
    const payload = { title: `${user.username} — GitHub Wrapped ${year}`, url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        onNotify?.('Link copied');
      }
    } catch {
      // User cancelled share sheet
    }
  };

  if (error) {
    return (
      <main className="state-view wrap">
        <h2>Story unavailable</h2>
        <p>{error}</p>
        <Link className="btn btn-primary" to={`/dashboard/${year}`}>
          Back to dashboard
        </Link>
      </main>
    );
  }

  if (!slides.length) {
    return (
      <main className="state-view wrap">
        <CommitMatrixLottie large />
        <h2>Preparing {year} story</h2>
        <p>Loading your saved recap slides.</p>
      </main>
    );
  }

  const slide = slides[index];
  const isLast = index === slides.length - 1;

  return (
    <div className="story-deck" role="region" aria-label={`GitHub Wrapped ${year} story deck`}>
      <header className="story-header">
        <div className="story-header-row">
          <Link to={`/dashboard/${year}`} className="story-back">
            <ArrowLeft size={16} strokeWidth={1.5} />
            Back to dashboard
          </Link>
          <span className="index-label">
            @{user.username} · {year}
          </span>
          <button type="button" className="icon-btn" onClick={share} aria-label="Share recap">
            <Share2 size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="story-progress" role="tablist" aria-label="Story slides">
          {slides.map((s, i) => (
            <button
              key={s.index}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.label}`}
              className="story-progress-seg"
              onClick={() => jumpTo(i)}
            >
              <motion.div
                className="story-progress-fill"
                initial={false}
                animate={{ scaleX: i <= index ? 1 : 0 }}
                transition={{ duration: 0.3, ease: EASE }}
              />
            </button>
          ))}
        </div>
      </header>

      <div className="story-stage">
        <button
          type="button"
          className="story-hit story-hit-left"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Previous slide"
        />
        <button
          type="button"
          className="story-hit story-hit-right"
          onClick={() => go(1)}
          disabled={isLast}
          aria-label="Next slide"
        />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.section
            key={slide.index}
            className="story-slide"
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -28 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <div className="story-slide-copy">
              <span className="index-label">
                {slide.index} / {slide.label}
              </span>
              <h1>
                {slide.title.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i === 0 && slide.title.includes('\n') && <br />}
                  </span>
                ))}
              </h1>
              <p>{slide.body}</p>
            </div>

            <div className="story-slide-figure">
              <strong className={`story-figure-value${slide.isText ? ' is-text' : ''}`}>
                {slide.isText ? (
                  slide.value
                ) : (
                  <AnimatedNumber
                    value={slide.value}
                    suffix={slide.valueSuffix || ''}
                    format={slide.valueFormat}
                    duration={0.85}
                  />
                )}
              </strong>
              <span className="story-figure-label">{slide.valueLabel}</span>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      <footer className="story-footer">
        <div className="story-counter">
          <span>
            {slide.index} / {String(slides.length).padStart(2, '0')}
          </span>
          <span className="story-keys">
            <kbd className="kbd">←</kbd>
            <kbd className="kbd">→</kbd>
            <kbd className="kbd">Esc</kbd>
          </span>
        </div>

        <div className="story-nav-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => go(-1)}
            disabled={index === 0}
          >
            Previous
          </button>

          {!isLast ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary btn-sm"
              onClick={() => go(1)}
            >
              Next
              <ArrowRight size={15} strokeWidth={1.5} />
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  downloadRecapCard(user.username, year, recap.analytics);
                  onNotify?.('PNG card downloaded');
                }}
              >
                <Download size={15} strokeWidth={1.5} />
                Download PNG
              </motion.button>
              <Link className="btn btn-accent btn-sm" to={`/dashboard/${year}`}>
                Done
              </Link>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
