import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { ArrowRight, ArrowUpRight, Github, LogOut } from 'lucide-react';
import { api, githubLoginUrl } from './services/api.js';
import {
  BrandMark,
  CommitMatrixLottie,
  EASE,
  ScrollProgressRail,
  SmoothScroll,
  useSmoothScroll,
} from './components/MotionPrimitives.jsx';
import { ProgressiveLoader, ServerWakeProvider, useServerWake } from './components/ServerWake.jsx';
import Landing from './pages/Landing.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Wrapped = lazy(() => import('./pages/Wrapped.jsx'));
const PublicRecap = lazy(() => import('./pages/PublicRecap.jsx'));

const CURRENT_YEAR = new Date().getFullYear();

function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user || null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  return { user, loading, setUser };
}

const DASH_SECTIONS = [
  { id: 'dash-stats', label: 'Stats' },
  { id: 'dash-cards', label: 'Cards' },
  { id: 'dash-summary', label: 'Summary' },
];

const easeInOutCalm = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function Header({ user, onLogout }) {
  const { scrollTo } = useSmoothScroll();
  const { waking, elapsed, connectToGitHub } = useServerWake();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [activeDash, setActiveDash] = useState('dash-stats');
  const isDashboard = location.pathname.startsWith('/dashboard/');

  useEffect(() => {
    let isCompact = false;
    const onScroll = () => {
      const y = window.scrollY;
      // Hysteresis prevents flickering near the top threshold
      const next = isCompact ? y > 24 : y > 72;
      if (next !== isCompact) {
        isCompact = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active dashboard section while scrolling
  useEffect(() => {
    if (!isDashboard) return undefined;
    const onScroll = () => {
      const marker = window.scrollY + 220;
      let current = 'dash-stats';
      for (const sec of DASH_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= marker) current = sec.id;
      }
      setActiveDash(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isDashboard, location.pathname]);

  const handleHome = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.history.replaceState(null, '', '/');
      scrollTo(0, { offset: 0, duration: 0.9, easing: easeInOutCalm });
    }
  };

  const handleSectionLink = (e, hash) => {
    e.preventDefault();
    if (location.pathname === '/') {
      window.history.replaceState(null, '', hash);
      scrollTo(hash, { offset: -80, duration: 1.05, easing: easeInOutCalm });
    } else {
      navigate(`/${hash}`);
    }
  };

  const handleDashJump = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    setActiveDash(id);
    scrollTo(el, { offset: -96, duration: 1.2, easing: easeInOutCalm });
    el.classList.remove('dash-spotlight');
    // Force restart of subtle highlight fade
    void el.offsetWidth;
    el.classList.add('dash-spotlight');
    window.setTimeout(() => el.classList.remove('dash-spotlight'), 1300);
  };

  return (
    <header className="topbar">
      <div
        className={`topbar-pill${scrolled ? ' is-scrolled' : ''}${user ? ' is-signed-in' : ''}`}
      >
        <div className="topbar-slot">
          <Link to="/" className="brand" onClick={handleHome}>
            <BrandMark />
            <span>
              github<span className="brand-muted">wrapped</span>
            </span>
          </Link>
        </div>

        <nav className="topbar-nav" aria-label="Primary">
          {isDashboard ? (
            DASH_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={activeDash === sec.id ? 'is-active' : undefined}
                onClick={(e) => handleDashJump(e, sec.id)}
              >
                {sec.label}
              </a>
            ))
          ) : (
            <>
              <Link to="/" onClick={handleHome}>
                Home
              </Link>
              <a href="/#how-it-works" onClick={(e) => handleSectionLink(e, '#how-it-works')}>
                Process
              </a>
              <a href="/#features" onClick={(e) => handleSectionLink(e, '#features')}>
                Metrics
              </a>
            </>
          )}
        </nav>

        <div className="topbar-actions">
          {user ? (
            <>
              <Link className="user-chip" to={`/dashboard/${CURRENT_YEAR}`}>
                <img src={user.avatarUrl} alt="" />
                <span>{user.username}</span>
              </Link>
              <button
                type="button"
                className="pill-icon-btn"
                title="Sign out"
                aria-label="Sign out"
                onClick={onLogout}
              >
                <LogOut size={15} strokeWidth={1.5} />
              </button>
            </>
          ) : (
            <a
              className={`pill-cta${waking ? ' is-waking' : ''}`}
              href={githubLoginUrl}
              onClick={connectToGitHub}
              aria-busy={waking || undefined}
            >
              {waking ? (elapsed >= 2 ? `Waking… ${elapsed}s` : 'Waking…') : 'Connect'}
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <span>GitHub Wrapped</span>
          <span className="mono" style={{ fontSize: 12 }}>
            {CURRENT_YEAR}
          </span>
          <span style={{ color: 'var(--line-strong)' }}>·</span>
          <span>
            Built by{' '}
            <a href="https://www.rohanram.in" target="_blank" rel="noreferrer">
              RohanRam
              <ArrowUpRight size={13} strokeWidth={1.5} />
            </a>
          </span>
        </div>
        <div className="footer-links">
          <span>Private by default</span>
          <a href="https://github.com/RohanRam/GitHub-Wrapped" target="_blank" rel="noreferrer">
            GitHub
            <ArrowUpRight size={13} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function LoginPrompt() {
  const { waking, elapsed, connectToGitHub } = useServerWake();
  return (
    <main className="state-view wrap">
      <CommitMatrixLottie loop={waking} />
      <h2>{waking ? 'Waking up the server' : 'Connect your GitHub account'}</h2>
      <p>
        {waking
          ? 'The API sleeps after inactivity. You will be redirected to GitHub automatically once it is ready.'
          : 'Sign in with read-only access to generate or view your annual recap.'}
      </p>
      <a
        className={`btn btn-accent${waking ? ' is-waking' : ''}`}
        href={githubLoginUrl}
        onClick={connectToGitHub}
        aria-busy={waking || undefined}
      >
        <Github size={16} strokeWidth={1.5} />
        {waking ? (elapsed >= 2 ? `Starting server… ${elapsed}s` : 'Starting server…') : 'Connect GitHub'}
        {!waking && <ArrowRight size={16} strokeWidth={1.5} />}
      </a>
    </main>
  );
}

function NotFound() {
  return (
    <main className="state-view wrap">
      <span className="index-label">404</span>
      <h2>Page not found</h2>
      <p>The address you opened does not match any recap or route.</p>
      <Link className="btn btn-primary" to="/">
        Return home
      </Link>
    </main>
  );
}

function RouteScrollReset() {
  const { pathname, hash } = useLocation();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (hash) return;
    scrollTo(0, { offset: 0, duration: 0.01 });
  }, [pathname, hash, scrollTo]);

  return null;
}

export default function App() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, setToast] = useState('');

  const isStory = location.pathname.startsWith('/wrapped/');

  const notify = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const logout = async () => {
    try {
      await api.logout();
      auth.setUser(null);
      notify('Signed out');
      navigate('/');
    } catch (error) {
      notify(error.message || 'Could not sign out. Please try again.');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <ServerWakeProvider onNotify={notify}>
        <SmoothScroll disabled={isStory}>
          <RouteScrollReset />
          <div className="app-shell">
            {!isStory && <ScrollProgressRail />}
            {!isStory && <Header user={auth.user} onLogout={logout} />}

            <Suspense
              fallback={
                <main className="state-view wrap">
                  <CommitMatrixLottie large />
                </main>
              }
            >
              <Routes>
                <Route path="/" element={<Landing user={auth.user} />} />
                <Route
                  path="/dashboard/:year"
                  element={
                    auth.loading ? (
                      <ProgressiveLoader title="Checking session" description="Loading your dashboard." />
                    ) : auth.user ? (
                      <Dashboard user={auth.user} onNotify={notify} />
                    ) : (
                      <LoginPrompt />
                    )
                  }
                />
                <Route
                  path="/wrapped/:year"
                  element={
                    auth.loading ? (
                      <ProgressiveLoader title="Checking session" description="Loading your story deck." />
                    ) : auth.user ? (
                      <Wrapped user={auth.user} onNotify={notify} />
                    ) : (
                      <LoginPrompt />
                    )
                  }
                />
                <Route path="/u/:username/:year" element={<PublicRecap />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>

            {!isStory && <Footer />}

            <AnimatePresence>
              {toast && (
                <motion.div
                  className="toast"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  {toast}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </SmoothScroll>
      </ServerWakeProvider>
      <Analytics />
    </MotionConfig>
  );
}
