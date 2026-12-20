import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, githubLoginUrl } from '../services/api.js';
import { CommitMatrixLottie } from './MotionPrimitives.jsx';

const WAKE_POLL_INTERVAL_MS = 2500;
const WAKE_MAX_MS = 75000;
const SLOW_THRESHOLD_MS = 2500;

const ServerWakeContext = createContext({
  awake: false,
  waking: false,
  elapsed: 0,
  connectToGitHub: () => {},
});

export function useServerWake() {
  return useContext(ServerWakeContext);
}

export function ServerWakeProvider({ onNotify, children }) {
  const [awake, setAwake] = useState(false);
  const [waking, setWaking] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const mountedRef = useRef(true);
  const pollingRef = useRef(false);
  const timerRef = useRef(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // #1: Silent pre-warm ping on app mount so Render starts waking while the user reads
  useEffect(() => {
    mountedRef.current = true;
    api.health(10000).then((ok) => {
      if (mountedRef.current && ok) setAwake(true);
    });
    return () => {
      mountedRef.current = false;
      stopTimer();
    };
  }, [stopTimer]);

  // #2: Wake-up gate before navigating to /auth/github (prevents Vercel proxy 504 screens)
  const connectToGitHub = useCallback(
    async (event) => {
      if (awake) return; // Server is already warm — allow normal <a> navigation
      if (event) event.preventDefault();
      if (pollingRef.current) return;

      pollingRef.current = true;
      setWaking(true);
      setElapsed(0);

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        if (!mountedRef.current) return;
        setElapsed(Math.floor((Date.now() - startedAt) / 1000));
      }, 1000);

      try {
        while (mountedRef.current && Date.now() - startedAt < WAKE_MAX_MS) {
          const ok = await api.health(10000);
          if (!mountedRef.current) return;
          if (ok) {
            setAwake(true);
            setWaking(false);
            stopTimer();
            window.location.href = githubLoginUrl;
            return;
          }
          await new Promise((resolve) => window.setTimeout(resolve, WAKE_POLL_INTERVAL_MS));
        }

        if (mountedRef.current) {
          onNotify?.('Server is taking longer than expected. Please try again.');
        }
      } finally {
        pollingRef.current = false;
        stopTimer();
        if (mountedRef.current) {
          setWaking(false);
          setElapsed(0);
        }
      }
    },
    [awake, onNotify, stopTimer]
  );

  return (
    <ServerWakeContext.Provider value={{ awake, waking, elapsed, connectToGitHub }}>
      {children}
    </ServerWakeContext.Provider>
  );
}

// #3: Progressive loading view that explains Render cold starts (or slow work) only after ~2.5s
export function ProgressiveLoader({
  title = 'Loading',
  description = 'Just a moment.',
  slowTitle = 'Waking up the server',
  slowDescription = 'The API sleeps after inactivity on the free tier. First load can take up to 50 seconds.',
  slowAfterMs = SLOW_THRESHOLD_MS,
}) {
  const [slow, setSlow] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const slowTimer = window.setTimeout(() => setSlow(true), slowAfterMs);
    const tick = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => {
      window.clearTimeout(slowTimer);
      window.clearInterval(tick);
    };
  }, [slowAfterMs]);

  return (
    <div className="state-view wrap">
      <CommitMatrixLottie large />
      <h2>{slow ? slowTitle : title}</h2>
      <p>{slow ? slowDescription : description}</p>
      {slow && elapsed >= 3 && <span className="wake-timer">{elapsed}s elapsed</span>}
    </div>
  );
}
