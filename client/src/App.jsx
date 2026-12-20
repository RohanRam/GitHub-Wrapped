import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Wrapped from './pages/Wrapped.jsx';
import PublicRecap from './pages/PublicRecap.jsx';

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

function Header({ user, onLogout }) {
  const { scrollTo } = useSmoothScroll();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let isCompact = false;
    const onScroll = () => {
      const next = window.scrollY > 56;
      if (next !== isCompact) {
        isCompact = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHome = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.history.replaceState(null, '', '/');
      scrollTo(0, { offset: 0, duration: 0.85 });
    }
  };

  const handleSectionLink = (e, hash) => {
    e.preventDefault();
    if (location.pathname === '/') {
      window.history.replaceState(null, '', hash);
      scrollTo(hash, { offset: -80 });
    } else {
      navigate(`/${hash}`);
    }
  };

  return (
    <header className="topbar">
      <motion.div
        layout
        transition={{ duration: 0.45, ease: EASE }}
        style={{ borderRadius: 9999 }}
        className={`topbar-pill${scrolled ? ' is-scrolled' : ''}`}
      >
        <motion.div
          layout="position"
          transition={{ duration: 0.45, ease: EASE }}
          className="topbar-slot"
        >
          <Link to="/" className="brand" onClick={handleHome}>
            <BrandMark />
            <span>
              github<span className="brand-muted">wrapped</span>
            </span>
          </Link>
        </motion.div>

        <motion.nav
          layout="position"
          transition={{ duration: 0.45, ease: EASE }}
          className="topbar-nav"
          aria-label="Primary"
        >
          <Link to="/" onClick={handleHome}>
            Home
          </Link>
          <a href="/#how-it-works" onClick={(e) => handleSectionLink(e, '#how-it-works')}>
            Process
          </a>
          <a href="/#features" onClick={(e) => handleSectionLink(e, '#features')}>
            Metrics
          </a>
        </motion.nav>

        <motion.div
          layout="position"
          transition={{ duration: 0.45, ease: EASE }}
          className="topbar-actions"
        >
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
            <a className="pill-cta" href={githubLoginUrl}>
              Connect
            </a>
          )}
        </motion.div>
      </motion.div>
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
        </div>
        <div className="footer-links">
          <span>Private by default</span>
          <a href="https://github.com" target="_blank" rel="noreferrer">
            GitHub
            <ArrowUpRight size={13} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function LoginPrompt() {
  return (
    <main className="state-view wrap">
      <CommitMatrixLottie loop={false} />
      <h2>Connect your GitHub account</h2>
      <p>Sign in with read-only access to generate or view your annual recap.</p>
      <a className="btn btn-accent" href={githubLoginUrl}>
        <Github size={16} strokeWidth={1.5} />
        Connect GitHub
        <ArrowRight size={16} strokeWidth={1.5} />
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
    } finally {
      auth.setUser(null);
      navigate('/');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll disabled={isStory}>
        <RouteScrollReset />
        <div className="app-shell">
          {!isStory && <ScrollProgressRail />}
          {!isStory && <Header user={auth.user} onLogout={logout} />}

          <Routes>
            <Route path="/" element={<Landing user={auth.user} />} />
            <Route
              path="/dashboard/:year"
              element={
                auth.loading ? (
                  <main className="state-view wrap">
                    <CommitMatrixLottie large />
                  </main>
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
                  <main className="state-view wrap">
                    <CommitMatrixLottie large />
                  </main>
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
    </MotionConfig>
  );
}
