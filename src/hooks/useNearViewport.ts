import { useEffect, useRef, useState } from 'react';

/** Turns true once, shortly before the element scrolls into view. */
export const useNearViewport = <T extends Element>(rootMargin = '600px') => {
  const ref = useRef<T>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, isNear] as const;
};
