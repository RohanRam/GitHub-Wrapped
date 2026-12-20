import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LottieLight } from 'lottie-react';
import commitMatrixData from '../assets/commit-matrix.json';

gsap.registerPlugin(ScrollTrigger);

export const EASE = [0.22, 1, 0.36, 1];

export function SmoothScroll({ disabled = false, children }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (disabled || prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [disabled, prefersReduced]);

  return children;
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
          scrub: 0.2,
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
  duration = 0.95,
  inView = false,
  format = (n) => Math.round(n).toLocaleString(),
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : null;
  const motionVal = useMotionValue(0);
  const [display, setDisplay] = useState(() =>
    numeric === null ? '—' : format(prefersReduced ? numeric : 0)
  );

  const shouldRun = numeric !== null && (!inView || isInView);

  useEffect(() => {
    if (numeric === null) {
      setDisplay('—');
      return undefined;
    }
    if (prefersReduced) {
      setDisplay(format(numeric));
      return undefined;
    }
    if (!shouldRun) {
      setDisplay(format(0));
      return undefined;
    }
    motionVal.set(0);
    const controls = animate(motionVal, numeric, {
      duration,
      ease: EASE,
      onUpdate: (latest) => setDisplay(format(latest)),
    });
    return () => controls.stop();
  }, [numeric, prefersReduced, shouldRun, duration]);

  if (numeric === null) return <span>—</span>;
  return (
    <span ref={ref} className="tabular">
      {display}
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
