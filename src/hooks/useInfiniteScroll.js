import { useEffect, useRef } from 'react';

/**
 * Triggers `onLoadMore` when the returned sentinel ref enters the viewport.
 * Uses IntersectionObserver so infinite pagination works smoothly without scroll listeners.
 */
export function useInfiniteScroll({ hasMore, isLoading, onLoadMore, rootMargin = '220px' }) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isLoading) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin, threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isLoading, onLoadMore, rootMargin]);

  return sentinelRef;
}
