import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight, ArrowUpRight, GitCommitHorizontal, Github, Lock, Share2 } from 'lucide-react';
import heroMap from '../assets/hero-map.jpg';
import { githubLoginUrl } from '../services/api.js';
import { AnimatedNumber, EASE, useSmoothScroll } from '../components/MotionPrimitives.jsx';
import { useServerWake } from '../components/ServerWake.jsx';

gsap.registerPlugin(ScrollTrigger);

const CURRENT_YEAR = new Date().getFullYear();

// Illustrative 26×7 grid grouped by column (values 0–4) for fast GPU-composited wave animation
const PREVIEW_COLUMNS = Array.from({ length: 26 }, (_, col) =>
  Array.from({ length: 7 }, (__, row) => {
    const seed = (col * 13 + row * 7 + (col % 4) * 5) % 19;
    if (seed < 7) return 0;
    if (seed < 12) return 1;
    if (seed < 15) return 2;
    if (seed < 18) return 3;
    return 4;
  })
);

const SAMPLE_LANGUAGES = [
  { name: 'TypeScript', share: 48.2, bytes: '1.4 MB', top: true },
  { name: 'JavaScript', share: 27.6, bytes: '812 KB', top: false },
  { name: 'CSS', share: 13.4, bytes: '394 KB', top: false },
  { name: 'Shell', share: 10.8, bytes: '318 KB', top: false },
];

const SAMPLE_MONTHS = [
  { label: 'J', count: 64 },
  { label: 'F', count: 82 },
  { label: 'M', count: 108 },
  { label: 'A', count: 74 },
  { label: 'M', count: 126 },
  { label: 'J', count: 95 },
  { label: 'J', count: 88 },
  { label: 'A', count: 112 },
  { label: 'S', count: 149 },
  { label: 'O', count: 118 },
  { label: 'N', count: 104 },
  { label: 'D', count: 76 },
];

const SAMPLE_MAX = Math.max(...SAMPLE_MONTHS.map((m) => m.count));

export default function Landing({ user }) {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const heroImgRef = useRef(null);
  const ribbonRef = useRef(null);
  const sheetRef = useRef(null);
  const glareRef = useRef(null);
  const featuresRef = useRef(null);
  const samplePanelRef = useRef(null);
  const sampleGlareRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { waking, elapsed, connectToGitHub } = useServerWake();
  const location = useLocation();

  // Smoothly scroll when arriving on Landing with a hash (e.g. from /dashboard -> /#features)
  useEffect(() => {
    if (!location.hash) return undefined;
    const t = window.setTimeout(() => {
      scrollTo(location.hash);
    }, 120);
    return () => window.clearTimeout(t);
  }, [location.hash, scrollTo]);

  useEffect(() => {
    if (prefersReduced || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Direct 1:1 scroll-linked drift (scrub: true avoids double-smoothing with Lenis)
      if (heroImgRef.current) {
        gsap.to(heroImgRef.current, {
          yPercent: 5,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Scroll-linked subtle horizontal slide on index ribbon
      if (ribbonRef.current) {
        gsap.to(ribbonRef.current, {
          xPercent: -10,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '.index-ribbon',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Reveal sections cleanly with one consistent curve
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 14,
          opacity: 0,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // Column-grouped wave sweep: 26 GPU layers instead of 182 competing DOM tweens
      gsap.fromTo(
        '.almanac-hm-col',
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          stagger: 0.025,
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.almanac-sheet',
            start: 'top 90%',
            once: true,
          },
        }
      );

      // Language bar sweep inside the almanac preview sheet
      gsap.fromTo(
        '.almanac-lang-row .bar-fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.almanac-sheet',
            start: 'top 88%',
            once: true,
          },
        }
      );

      // Staggered bar sweep for the illustrative monthly chart
      gsap.from('.sample-bar-fill', {
        scaleY: 0,
        duration: 0.6,
        stagger: 0.035,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.sample-panel',
          start: 'top 80%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  // 3D cursor-tracking parallax for the Almanac preview card and Metrics panel (zero React re-renders)
  useEffect(() => {
    if (prefersReduced) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const bindTilt = (trackEl, cardEl, glareEl, opts = {}) => {
      if (!trackEl || !cardEl) return () => {};
      const maxRy = opts.maxRy ?? 5.5;
      const maxRx = opts.maxRx ?? 4.5;
      const shiftX = opts.shiftX ?? 8;
      const shiftY = opts.shiftY ?? 6;

      const rxTo = gsap.quickTo(cardEl, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const ryTo = gsap.quickTo(cardEl, 'rotationY', { duration: 0.45, ease: 'power3.out' });
      const xTo = gsap.quickTo(cardEl, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(cardEl, 'y', { duration: 0.45, ease: 'power3.out' });
      const gxTo = glareEl ? gsap.quickTo(glareEl, 'xPercent', { duration: 0.4, ease: 'power3.out' }) : null;
      const gyTo = glareEl ? gsap.quickTo(glareEl, 'yPercent', { duration: 0.4, ease: 'power3.out' }) : null;
      const goTo = glareEl ? gsap.quickTo(glareEl, 'opacity', { duration: 0.35, ease: 'power2.out' }) : null;

      const onMove = (e) => {
        const rect = cardEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width * 0.65)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height * 0.9)));

        ryTo(nx * maxRy);
        rxTo(-ny * maxRx);
        xTo(nx * shiftX);
        yTo(ny * shiftY);

        if (gxTo && gyTo && goTo) {
          gxTo(nx * 36);
          gyTo(ny * 36);
          goTo(1);
        }
      };

      const onLeave = () => {
        rxTo(0);
        ryTo(0);
        xTo(0);
        yTo(0);
        if (goTo) goTo(0);
      };

      trackEl.addEventListener('pointermove', onMove, { passive: true });
      trackEl.addEventListener('pointerleave', onLeave, { passive: true });

      return () => {
        trackEl.removeEventListener('pointermove', onMove);
        trackEl.removeEventListener('pointerleave', onLeave);
      };
    };

    const cleanupHero = bindTilt(heroRef.current, sheetRef.current, glareRef.current);
    const cleanupSample = bindTilt(featuresRef.current, samplePanelRef.current, sampleGlareRef.current);

    return () => {
      cleanupHero();
      cleanupSample();
    };
  }, [prefersReduced]);

  return (
    <main ref={rootRef}>
      {/* Hero — Scene + Rising Almanac Sheet */}
      <section className="hero" ref={heroRef}>
        <div className="hero-media" aria-hidden="true">
          <img ref={heroImgRef} src={heroMap} alt="" decoding="async" fetchPriority="high" />
        </div>

        <div className="wrap hero-inner">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="hero-meta">
              <span>GitHub Wrapped</span>
              <span className="hero-meta-rule" />
              <span>{CURRENT_YEAR} edition</span>
            </div>

            <h1>
              Your GitHub year,
              <br />
              laid out clearly
            </h1>

            {/* <p className="hero-lede">
              Turn your contribution calendar, public repositories, and pull requests into a
              structured annual recap, a six-slide presentation, and an optional public link.
            </p> */}

            <div className="hero-actions">
              {user ? (
                <Link className="btn btn-accent" to={`/dashboard/${CURRENT_YEAR}`}>
                  Open {CURRENT_YEAR} recap
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              ) : (
                <a
                  className={`btn btn-accent${waking ? ' is-waking' : ''}`}
                  href={githubLoginUrl}
                  onClick={connectToGitHub}
                  aria-busy={waking || undefined}
                >
                  <Github size={16} strokeWidth={1.5} />
                  {waking
                    ? elapsed >= 2
                      ? `Waking server… ${elapsed}s`
                      : 'Waking server…'
                    : 'Connect GitHub'}
                </a>
              )}
              <a
                className="inline-link"
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.replaceState(null, '', '#how-it-works');
                  scrollTo('#how-it-works');
                }}
              >
                How it works
                <ArrowDownRight size={15} strokeWidth={1.5} />
              </a>
            </div>

            {/* <div className="hero-footnote">
              <Lock size={14} strokeWidth={1.5} />
              <span>Read-only identity scope. Private by default until you publish.</span>
            </div> */}
          </motion.div>

          {/* Product moment with cursor-tracking 3D tilt */}
          <div className="hero-sheet-wrap" data-reveal>
            <div className="almanac-tilt-stage">
              <div className="almanac-sheet" ref={sheetRef}>
                <div className="almanac-glare" ref={glareRef} aria-hidden="true" />
                <div className="almanac-topbar">
                  <div className="almanac-topbar-left">
                    <span className="period-tag">
                      <span className="dot" />
                      Sample preview
                    </span>
                    <span>@developer / {CURRENT_YEAR}</span>
                  </div>
                  <span>Year to date</span>
                </div>

                <div className="almanac-body">
                  <div className="almanac-lead">
                    <div className="almanac-kpi-row">
                      <div className="almanac-kpi is-primary">
                        <span>Total contributions</span>
                        <strong>
                          <AnimatedNumber value={1196} duration={1.15} inView />
                        </strong>
                      </div>
                      <div className="almanac-kpi">
                        <span>Active days</span>
                        <strong>
                          <AnimatedNumber value={184} duration={0.95} inView />
                        </strong>
                      </div>
                      <div className="almanac-kpi">
                        <span>Longest streak</span>
                        <strong>
                          <AnimatedNumber value={19} suffix=" days" duration={0.85} inView />
                        </strong>
                      </div>
                    </div>

                    <div className="almanac-heatmap" aria-hidden="true">
                      {PREVIEW_COLUMNS.map((column, colIdx) => (
                        <div className="almanac-hm-col" key={colIdx}>
                          {column.map((level, rowIdx) => (
                            <i key={rowIdx} className={level ? `l${level}` : undefined} />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="almanac-side">
                    <div>
                      <div className="almanac-side-head">
                        <span>Languages by bytes</span>
                        <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          4 shown
                        </span>
                      </div>
                      <div className="almanac-lang-list">
                        {SAMPLE_LANGUAGES.map((lang) => (
                          <div className="almanac-lang-row" key={lang.name}>
                            <div className="almanac-lang-meta">
                              <span>{lang.name}</span>
                              <span>
                                <AnimatedNumber
                                  value={lang.share}
                                  suffix="%"
                                  duration={0.9}
                                  inView
                                  format={(n) => n.toFixed(1)}
                                />
                              </span>
                            </div>
                            <div className="bar-track">
                              <div
                                className={`bar-fill${lang.top ? ' is-accent' : ''}`}
                                style={{ width: `${lang.share}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="almanac-caption">
                      <span>Illustrative sample data</span>
                      <span>Peak month: Sep</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-linked index ribbon */}
      <div className="index-ribbon" aria-hidden="true">
        <div className="index-ribbon-track" ref={ribbonRef}>
          {Array.from({ length: 3 }).map((_, group) => (
            <span key={group} style={{ display: 'inline-flex', alignItems: 'center', gap: 32 }}>
              <span>Contribution calendar</span>
              <i />
              <span>Daily streaks</span>
              <i />
              <span>Language bytes</span>
              <i />
              <span>Pull requests &amp; issues</span>
              <i />
              <span>Six-slide story</span>
              <i />
              <span>1080×1350 PNG card</span>
              <i />
            </span>
          ))}
        </div>
      </div>

      {/* How it works — Editorial ledger */}
      <section className="landing-section" id="how-it-works">
        <div className="wrap">
          <div className="section-grid-head" data-reveal>
            <div>
              <span className="index-label">Process</span>
              <h2>Three steps from sign-in to summary</h2>
            </div>
            <p>
              No source code is cloned or inspected. Metrics are computed directly from GitHub
              GraphQL contribution records and accessible public repository metadata.
            </p>
          </div>

          <div className="ledger">
            <div className="ledger-row" data-reveal>
              <span className="ledger-index">01</span>
              <span className="ledger-icon">
                <Github size={18} strokeWidth={1.5} />
              </span>
              <h3>Connect GitHub</h3>
              <p>
                Authenticate through GitHub OAuth with read-only identity scope. Your token is
                encrypted with AES-256-GCM before storage and never exposed to the browser.
              </p>
            </div>
            <div className="ledger-row" data-reveal>
              <span className="ledger-index">02</span>
              <span className="ledger-icon">
                <GitCommitHorizontal size={18} strokeWidth={1.5} />
              </span>
              <h3>Generate your recap</h3>
              <p>
                Pick a calendar year to aggregate daily contributions, longest streak, monthly
                totals, top languages across up to 50 recent public repos, and PR or issue counts.
              </p>
            </div>
            <div className="ledger-row" data-reveal>
              <span className="ledger-index">03</span>
              <span className="ledger-icon">
                <Share2 size={18} strokeWidth={1.5} />
              </span>
              <h3>Inspect or share</h3>
              <p>
                Browse the analytics dashboard, step through the six-slide presentation with arrow
                keys, download a PNG card, or publish a link when you decide to make it public.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature breakdown */}
      <section className="landing-section landing-section-alt" id="features" ref={featuresRef}>
        <div className="wrap editorial-split">
          <div className="editorial-copy" data-reveal>
            <span className="index-label">What is measured</span>
            <h2>Every figure stays tied to its source</h2>
            <p>
              GitHub contributions, commit records, language bytes, and search-based PR counts
              measure different things. Unavailable values show as a dash instead of a guessed zero.
            </p>

            <ul className="spec-list">
              <li>
                <span>Contribution calendar</span>
                <span>GraphQL</span>
              </li>
              <li>
                <span>Repository languages (50 recent public)</span>
                <span>REST bytes</span>
              </li>
              <li>
                <span>Pull requests and issues</span>
                <span>Search API</span>
              </li>
              <li>
                <span>Public sharing</span>
                <span>Opt-in only</span>
              </li>
            </ul>

            <a
              className={`inline-link${waking ? ' is-waking' : ''}`}
              href={githubLoginUrl}
              onClick={connectToGitHub}
            >
              {waking
                ? elapsed >= 2
                  ? `Waking server… ${elapsed}s`
                  : 'Waking server…'
                : `Generate your ${CURRENT_YEAR} recap`}
              <ArrowUpRight size={15} strokeWidth={1.5} />
            </a>
          </div>

          <div className="almanac-tilt-stage" data-reveal>
            <div className="sample-panel" ref={samplePanelRef}>
              <div className="almanac-glare" ref={sampleGlareRef} aria-hidden="true" />
              <div className="sample-panel-head">
              <div className="sample-panel-title">
                <strong>Monthly rhythm</strong>
                <span>Illustrative distribution · peak month highlighted</span>
              </div>
              <span className="index-label">{CURRENT_YEAR}</span>
            </div>

            <div className="sample-bars" aria-hidden="true">
              {SAMPLE_MONTHS.map((m) => (
                <div className="sample-bar-col" key={m.label}>
                  <div
                    className={`sample-bar-fill${m.count === SAMPLE_MAX ? ' is-peak' : ''}`}
                    style={{ height: `${Math.round((m.count / SAMPLE_MAX) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="sample-bar-labels" aria-hidden="true">
              {SAMPLE_MONTHS.map((m, idx) => (
                <span key={`${m.label}-${idx}`}>{m.label}</span>
              ))}
            </div>

            <div className="sample-panel-foot">
              <div>
                <strong>Sep</strong>
                <span>Peak month</span>
              </div>
              <div>
                <strong>
                  <AnimatedNumber
                    value={6.5}
                    duration={0.9}
                    inView
                    format={(n) => n.toFixed(1)}
                  />
                </strong>
                <span>Avg per active day</span>
              </div>
              <div>
                <strong>
                  <AnimatedNumber value={149} duration={1.0} inView />
                </strong>
                <span>Monthly high</span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="closing-band">
        <div className="wrap closing-inner" data-reveal>
          <div className="closing-copy">
            <span className="index-label">{CURRENT_YEAR} / Open access</span>
            <h2>Build your annual summary in under a minute</h2>
            <p>
              Sign in with GitHub to inspect past completed years or track the current year to
              date. Delete your stored data and revoke your token at any time.
            </p>
          </div>

          <div className="closing-actions">
            {user ? (
              <Link className="btn btn-primary" to={`/dashboard/${CURRENT_YEAR}`}>
                Open dashboard
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            ) : (
              <a
                className={`btn btn-primary${waking ? ' is-waking' : ''}`}
                href={githubLoginUrl}
                onClick={connectToGitHub}
                aria-busy={waking || undefined}
              >
                <Github size={16} strokeWidth={1.5} />
                {waking
                  ? elapsed >= 2
                    ? `Waking server… ${elapsed}s`
                    : 'Waking server…'
                  : 'Connect GitHub'}
              </a>
            )}
            <span className="privacy-line">
              <Lock size={13} strokeWidth={1.5} />
              No write permissions requested
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
