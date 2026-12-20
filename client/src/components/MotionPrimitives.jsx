import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { animate, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LottieLight } from 'lottie-react';
import commitMatrixData from '../assets/commit-matrix.json';

gsap.registerPlugin(ScrollTrigger);

export const EASE = [0.22, 1, 0.36, 1];

const SmoothScrollContext = createContext({
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScroll({ disabled = false, children }) {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (disabled || prefersReduced) {
      lenisRef.current = null;
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      smoothKeyboard: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.1,
      gestureOrientation: 'vertical',
      anchors: { offset: -88 },
      autoResize: true,
      autoRaf: false,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Keep scrollable height in sync after async Dashboard / PublicRecap renders
    let lastHeight = document.documentElement.scrollHeight;
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      const nextHeight = document.documentElement.scrollHeight;
      if (nextHeight === lastHeight) return;
      lastHeight = nextHeight;
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    });
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled, prefersReduced]);

  const scrollTo = useCallback(
    (target, options = {}) => {
      const offset = options.offset ?? -88;
      const lenis = lenisRef.current;

      if (lenis && !prefersReduced) {
        lenis.scrollTo(target, {
          offset,
          duration: options.duration ?? 1.05,
          easing:
            options.easing ??
            ((t) => 1 - Math.pow(1 - t, 3)),
        });
        return;
      }

      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    },
    [prefersReduced]
  );

  return (
    <SmoothScrollContext.Provider value={{ scrollTo }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function ScrollProgressRail() {
  const barRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !barRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.to(barRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div className="scroll-progress-rail" aria-hidden="true">
      <div className="scroll-progress-bar" ref={barRef} />
    </div>
  );
}

export function AnimatedNumber({
  value,
  suffix = '',
  duration = 0.9,
  inView = false,
  format = (n) => Math.round(n).toLocaleString(),
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const formatRef = useRef(format);
  formatRef.current = format;

  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : null;
  const motionVal = useMotionValue(0);

  const shouldRun = numeric !== null && (!inView || isInView);

  useEffect(() => {
    const el = ref.current;
    if (!el || numeric === null) return undefined;

    if (prefersReduced) {
      el.textContent = `${formatRef.current(numeric)}${suffix}`;
      return undefined;
    }
    if (!shouldRun) {
      el.textContent = `${formatRef.current(0)}${suffix}`;
      return undefined;
    }

    motionVal.set(0);
    // Write directly to the DOM node to avoid 60fps React re-renders.
    const controls = animate(motionVal, numeric, {
      duration,
      ease: EASE,
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = `${formatRef.current(latest)}${suffix}`;
        }
      },
    });
    return () => controls.stop();
  }, [numeric, suffix, prefersReduced, shouldRun, duration, motionVal]);

  if (numeric === null) return <span>—</span>;
  const initial = prefersReduced || !inView ? format(prefersReduced ? numeric : 0) : format(0);
  return (
    <span ref={ref} className="tabular">
      {initial}
      {suffix}
    </span>
  );
}

export function CommitMatrixLottie({ large = false, loop = true }) {
  const prefersReduced = useReducedMotion();
  return (
    <div className={`lottie-frame${large ? ' lottie-frame-lg' : ''}`} aria-hidden="true">
      <LottieLight
        src={commitMatrixData}
        loop={loop && !prefersReduced}
        autoplay={!prefersReduced}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i className="m2" />
      <i className="m1" />
      <i className="m1" />
      <i className="m3" />
      <i />
      <i />
      <i className="m2" />
      <i className="m3" />
    </span>
  );
}
