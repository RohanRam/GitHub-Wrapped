import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Download, Github, Share2 } from 'lucide-react';
import { api } from '../services/api.js';
import { downloadRecapCard } from '../utils/recapCard.js';
import { AnimatedNumber, CommitMatrixLottie, EASE } from '../components/MotionPrimitives.jsx';

/* ── Decorative graffiti brush stroke SVG ── */
function BrushUnderline({ color = 'currentColor' }) {
  return (
    <motion.svg
      className="graffiti-underline"
      viewBox="0 0 320 24"
      fill="none"
      aria-hidden="true"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
    >
      <motion.path
        d="M6 16C74 7 196 5 314 14"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.72, delay: 0.18, ease: EASE }}
      />
      <motion.path
        d="M28 21C110 15 212 14 282 19"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.45"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.34, ease: EASE }}
      />
    </motion.svg>
  );
}

/* ── 3D Visual Sculptures (one unique centerpiece per slide) ── */
function CubeMatrix3D({ total }) {
  const tiles = [2, 4, 1, 3, 2, 0, 4, 3, 1, 3, 4, 2, 1, 2, 4, 3];
  return (
    <div className="sculpt-cube-matrix" aria-hidden="true">
      <div className="sculpt-matrix-plane">
        {tiles.map((lv, i) => (
          <motion.i
            key={i}
            className={`lv-${lv}`}
            style={{ '--z': `${(lv + 1) * 8}px` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 + i * 0.028, ease: EASE }}
          />
        ))}
      </div>
      <div className="sculpt-tag-badge">
        <Github size={14} strokeWidth={1.7} />
        <span>{Number(total || 0).toLocaleString()}</span>
      </div>
    </div>
  );
}

function StreakStack3D({ activeDays, streak }) {
  return (
    <div className="sculpt-stack" aria-hidden="true">
      <div className="stack-slab slab-back" />
      <div className="stack-slab slab-mid">
        <span>{activeDays} active days</span>
      </div>
      <div className="stack-slab slab-front">
        <span className="slab-kicker">Best run</span>
        <strong>{streak}d</strong>
        <div className="slab-dots">
          {Array.from({ length: 7 }).map((_, i) => (
            <i key={i} className={i < 6 ? 'lit' : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LanguagePrism3D({ name = 'Code', pct = 0 }) {
  const r = 64;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0.05, Math.min(1, pct / 100)));
  return (
    <div className="sculpt-prism" aria-hidden="true">
      <div className="prism-frame prism-back" />
      <div className="prism-frame prism-front">
        <svg viewBox="0 0 160 160" className="prism-ring">
          <circle cx="80" cy="80" r={r} stroke="rgba(255,255,255,0.12)" strokeWidth="10" fill="none" />
          <motion.circle
            cx="80"
            cy="80"
            r={r}
            stroke="#5eead4"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.95, delay: 0.15, ease: EASE }}
            transform="rotate(-90 80 80)"
          />
        </svg>
        <div className="prism-center">
          <strong>{pct ? `${Math.round(pct)}%` : '—'}</strong>
          <span>{name}</span>
        </div>
      </div>
    </div>
  );
}

function RepoDeck3D({ created = 0, topRepo }) {
  const shortRepo = topRepo ? topRepo.split('/').pop() : 'your-repo';
  return (
    <div className="sculpt-repos" aria-hidden="true">
      <div className="repo-card repo-3" />
      <div className="repo-card repo-2" />
      <div className="repo-card repo-1">
        <div className="repo-card-top">
          <Github size={16} strokeWidth={1.6} />
          <span>main</span>
        </div>
        <strong>+{created}</strong>
        <p>{shortRepo}</p>
        <div className="repo-card-bars">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

function ArchetypePass3D({ archetype, month, year }) {
  return (
    <div className="sculpt-pass" aria-hidden="true">
      <div className="pass-lanyard-hole" />
      <div className="pass-top">
        <span>WRAPGIT · {year}</span>
        <Github size={15} strokeWidth={1.6} />
      </div>
      <div className="pass-body">
        <span className="pass-label">Builder archetype</span>
        <strong>{archetype}</strong>
      </div>
      <div className="pass-foot">
        <div>
          <span>Peak month</span>
          <b>{month || '—'}</b>
        </div>
        <span className="pass-stamp">VERIFIED</span>
      </div>
    </div>
  );
}

function MiniPoster3D({ username, year, analytics }) {
  const topLang = analytics.languages?.[0]?.name || '—';
  const days = analytics.contributions?.daily || [];
  const sample = days.slice(-91);
  return (
    <div className="sculpt-poster" aria-hidden="true">
      <div className="mp-head">
        <span className="mp-brand">
          <Github size={14} strokeWidth={1.7} />
          WrapGit
        </span>
        <span className="mp-year">{year}</span>
      </div>
      <strong className="mp-total">{Number(analytics.overview.totalContributions || 0).toLocaleString()}</strong>
      <span className="mp-sub">contributions</span>
      <div className="mp-grid">
        {Array.from({ length: 91 }).map((_, i) => {
          const c = sample[i]?.count || 0;
          const lv = c === 0 ? 0 : c < 2 ? 1 : c < 5 ? 2 : c < 10 ? 3 : 4;
          return <i key={i} className={`lv-${lv}`} />;
        })}
      </div>
      <div className="mp-stats">
        <div>
          <b>{analytics.overview.activeDays}</b>
          <span>days</span>
        </div>
        <div>
          <b>{analytics.overview.longestStreak}d</b>
          <span>streak</span>
        </div>
        <div>
          <b>{topLang}</b>
          <span>top</span>
        </div>
      </div>
      <div className="mp-foot">@{username}</div>
    </div>
  );
}

export default function Wrapped({ user, onNotify }) {
  const { year: yearParam } = useParams();
  const navigate = useNavigate();
  const year = Number(yearParam) || new Date().getFullYear();
  const prefersReduced = useReducedMotion();

  const deckRef = useRef(null);
  const sculptWrapRef = useRef(null);

  const [recap, setRecap] = useState(null);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [posterPreview, setPosterPreview] = useState(null);

  useEffect(() => {
    return () => {
      if (posterPreview?.url) URL.revokeObjectURL(posterPreview.url);
    };
  }, [posterPreview]);

  const handleDownloadPoster = async () => {
    if (downloading || !recap?.analytics) return;
    setDownloading(true);
    try {
      const result = await downloadRecapCard(user.username, year, recap.analytics);
      if (result?.status === 'shared') {
        onNotify?.('Poster ready to save or share');
      } else if (result?.status === 'downloaded') {
        onNotify?.('Poster downloaded');
      } else if (result?.status === 'preview') {
        setPosterPreview(result);
      }
    } catch {
      onNotify?.('Could not export poster');
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    setIndex(0);
    setError('');
    api
      .recap(year)
      .then(setRecap)
      .catch((e) => setError(e.message));
  }, [year]);

  // Smooth cursor-reactive 3D tilt on every slide centerpiece
  useEffect(() => {
    if (prefersReduced || !deckRef.current || !sculptWrapRef.current) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const deckEl = deckRef.current;
    const sculptEl = sculptWrapRef.current;

    const rxTo = gsap.quickTo(sculptEl, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    const ryTo = gsap.quickTo(sculptEl, 'rotationY', { duration: 0.45, ease: 'power3.out' });
    const xTo = gsap.quickTo(sculptEl, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(sculptEl, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      ryTo(nx * 14);
      rxTo(-ny * 12);
      xTo(nx * 14);
      yTo(ny * 10);
    };

    const onLeave = () => {
      rxTo(0);
      ryTo(0);
      xTo(0);
      yTo(0);
    };

    deckEl.addEventListener('pointermove', onMove, { passive: true });
    deckEl.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      deckEl.removeEventListener('pointermove', onMove);
      deckEl.removeEventListener('pointerleave', onLeave);
    };
  }, [prefersReduced, index]);

  const slides = useMemo(() => {
    if (!recap?.analytics) return [];
    const a = recap.analytics;
    const topLang = a.languages?.[0];
    return [
      {
        index: '01',
        theme: 'theme-lime',
        watermark: `'${String(year).slice(-2)}`,
        tag: `${year} · YEAR IN CODE`,
        title: `You shipped\nnonstop`,
        body: `Every commit added up across ${a.period.label.toLowerCase()} on your GitHub calendar.`,
        value: Number(a.overview.totalContributions || 0),
        valueSuffix: '',
        valueLabel: 'Total contributions',
        brush: '#b8e85c',
        visual: <CubeMatrix3D total={a.overview.totalContributions} />,
      },
      {
        index: '02',
        theme: 'theme-amber',
        watermark: `${a.overview.activeDays}`,
        tag: 'STREAK ENERGY',
        title: `Showed up\n${a.overview.activeDays} days`,
        body: `Averaging ${a.overview.averagePerActiveDay} contributions on every single active day.`,
        value: Number(a.overview.longestStreak || 0),
        valueSuffix: 'd',
        valueLabel: 'Longest streak',
        brush: '#fbbf24',
        visual: <StreakStack3D activeDays={a.overview.activeDays} streak={a.overview.longestStreak} />,
      },
      {
        index: '03',
        theme: 'theme-teal',
        watermark: 'CODE',
        tag: 'PRIMARY TOOLKIT',
        title: topLang ? `Fluent in\n${topLang.name}` : 'Language mix\nunavailable',
        body: topLang
          ? `${topLang.percentage}% of measured bytes across up to 50 recent public repositories.`
          : 'No language bytes were returned for your accessible public repositories.',
        value: topLang ? Number(topLang.percentage || 0) : null,
        valueSuffix: '%',
        valueFormat: (n) => n.toFixed(1),
        valueLabel: topLang ? topLang.name : 'Measured share',
        brush: '#5eead4',
        visual: <LanguagePrism3D name={topLang?.name || 'Code'} pct={topLang?.percentage || 0} />,
      },
      {
        index: '04',
        theme: 'theme-violet',
        watermark: 'SHIP',
        tag: 'REPOSITORIES',
        title: 'Built new\nground',
        body: a.highlights.topRepository
          ? `Top contribution repo: ${a.highlights.topRepository}.`
          : 'Fresh ideas turned into public repositories this year.',
        value: Number(a.repositories.created ?? 0),
        valueSuffix: '',
        valueLabel: 'Public repos created',
        brush: '#a78bfa',
        visual: <RepoDeck3D created={a.repositories.created ?? 0} topRepo={a.highlights.topRepository} />,
      },
      {
        index: '05',
        theme: 'theme-coral',
        watermark: 'VIBE',
        tag: 'DEVELOPER PATTERN',
        title: a.aiReview?.personality || a.personality || 'The Builder',
        body: a.aiReview?.roast || 'Measured from active days, streaks, languages, and pull request flow.',
        value: a.highlights.mostActiveMonth || '—',
        valueLabel: 'Peak month',
        isText: true,
        brush: '#fb7185',
        visual: (
          <ArchetypePass3D
            archetype={a.aiReview?.personality || a.personality || 'The Builder'}
            month={a.highlights.mostActiveMonth}
            year={year}
          />
        ),
      },
      {
        index: '06',
        theme: 'theme-finale',
        watermark: String(year),
        tag: `THAT WAS ${year}`,
        title: 'Own your\nposter',
        body:
          a.aiReview?.review ||
          'Download your high-res 1080×1350 WrapGit poster complete with your heatmap and GitHub badge.',
        value: Number(a.overview.totalContributions || 0),
        valueSuffix: '',
        valueLabel: `${year} total`,
        brush: '#b8e85c',
        visual: <MiniPoster3D username={user.username} year={year} analytics={a} />,
      },
    ];
  }, [recap, user.username, year]);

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
    const payload = { title: `${user.username} — WrapGit ${year}`, url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        onNotify?.('Link copied');
      }
    } catch {
      // User dismissed share sheet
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
        <p>Loading your recap slides.</p>
      </main>
    );
  }

  const slide = slides[index];
  const isLast = index === slides.length - 1;

  return (
    <div
      ref={deckRef}
      className={`story-deck ${slide.theme}`}
      role="region"
      aria-label={`WrapGit ${year} story deck`}
    >
      {/* Animated gradient orbs & graffiti halftone backdrop */}
      <div className="story-bg" aria-hidden="true">
        <div className="story-orb story-orb-a" />
        <div className="story-orb story-orb-b" />
        <div className="story-halftone" />
        <span className="story-watermark" key={`wm-${slide.index}`}>
          {slide.watermark}
        </span>
        <span className="story-spark story-spark-1">✦</span>
        <span className="story-spark story-spark-2">✳</span>
        <span className="story-crop crop-tl" />
        <span className="story-crop crop-tr" />
        <span className="story-crop crop-bl" />
        <span className="story-crop crop-br" />
      </div>

      <header className="story-header">
        <div className="story-header-row">
          <Link to={`/dashboard/${year}`} className="story-back">
            <ArrowLeft size={16} strokeWidth={1.5} />
            Dashboard
          </Link>
          <span className="story-brand-pill">
            <Github size={14} strokeWidth={1.7} />
            @{user.username} · {year}
          </span>
          <button type="button" className="icon-btn story-share-btn" onClick={share} aria-label="Share recap">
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
              aria-label={`Slide ${i + 1}: ${s.tag}`}
              className="story-progress-seg"
              onClick={() => jumpTo(i)}
            >
              <motion.div
                className="story-progress-fill"
                initial={false}
                animate={{ scaleX: i <= index ? 1 : 0 }}
                transition={{ duration: 0.35, ease: EASE }}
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
            initial={{ opacity: 0, x: direction * 36, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -36, scale: 0.98 }}
            transition={{ duration: 0.38, ease: EASE }}
          >
            <div className="story-slide-copy">
              <motion.span
                className="story-tag"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.04, ease: EASE }}
              >
                {slide.index} / {slide.tag}
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: EASE }}
              >
                {slide.title.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i === 0 && slide.title.includes('\n') && <br />}
                  </span>
                ))}
              </motion.h1>

              <BrushUnderline color={slide.brush} />

              <motion.div
                className="story-big-stat"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.14, ease: EASE }}
              >
                <strong className={`story-figure-value${slide.isText ? ' is-text' : ''}`}>
                  {slide.isText ? (
                    slide.value
                  ) : (
                    <AnimatedNumber
                      value={slide.value}
                      suffix={slide.valueSuffix || ''}
                      format={slide.valueFormat}
                      duration={0.9}
                    />
                  )}
                </strong>
                <span className="story-figure-label">{slide.valueLabel}</span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.2, ease: EASE }}
              >
                {slide.body}
              </motion.p>
            </div>

            <div className="story-sculpt-stage">
              <div className="story-sculpt-wrap" ref={sculptWrapRef}>
                {slide.visual}
              </div>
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
              whileTap={{ scale: 0.96 }}
              className="btn btn-accent btn-sm"
              onClick={() => go(1)}
            >
              Next
              <ArrowRight size={15} strokeWidth={1.5} />
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="btn btn-accent btn-sm"
                disabled={downloading}
                onClick={handleDownloadPoster}
              >
                <Download size={15} strokeWidth={1.5} />
                {downloading ? 'Preparing…' : 'Download PNG poster'}
              </motion.button>
              <Link className="btn btn-secondary btn-sm" to={`/dashboard/${year}`}>
                Done
              </Link>
            </>
          )}
        </div>
      </footer>

      <AnimatePresence>
        {posterPreview && (
          <motion.div
            className="poster-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Save your poster"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPosterPreview(null)}
          >
            <motion.div
              className="poster-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <p>Press and hold the poster, then tap <strong>Save to Photos</strong>.</p>
              <img src={posterPreview.url} alt={`WrapGit ${year} poster for @${user.username}`} />
              <div className="poster-modal-actions">
                <a className="btn btn-accent btn-sm" href={posterPreview.url} target="_blank" rel="noreferrer">
                  Open full image
                </a>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPosterPreview(null)}>
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
