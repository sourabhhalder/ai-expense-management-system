import { useEffect, useRef, useState } from 'react';

/**
 * Returns [ref, isVisible].
 * Adds class 'revealed' to the element when it enters the viewport.
 * Also sets state so callers can trigger JS-driven animations.
 */
export function useScrollReveal(threshold = 0.12) {
  const ref     = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          el.classList.add('revealed');
          obs.unobserve(el);
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, visible];
}

/** Animated number counter that fires when scrolled into view. */
export function useAnimatedCounter(end, duration = 1800) {
  const [count, setCount] = useState(0);
  const [ref, visible]    = useScrollReveal(0.2);

  useEffect(() => {
    if (!visible) return;
    let raf;
    const start = performance.now();
    const tick  = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(end * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, end, duration]);

  return [ref, count];
}
