import { useState, useEffect } from 'react';

export function useIsScrolling(timeoutMs: number = 800) {
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    let timeoutId: number | undefined;

    const handleScroll = () => {
      setIsScrolling(true);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setIsScrolling(false), timeoutMs);
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('touchmove', handleScroll, { passive: true });

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('touchmove', handleScroll);
    };
  }, [timeoutMs]);

  return isScrolling;
}
