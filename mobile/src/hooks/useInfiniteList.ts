import { useState, useCallback, useMemo } from 'react';

interface UseInfiniteListOptions {
  limit?: number;
}

/**
 * Enterprise Infinite List Hook
 * - Manages pagination state
 * - Prevents duplicate requests
 * - Handles refresh and end-of-list
 */
export const useInfiniteList = (options: UseInfiniteListOptions = {}) => {
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);

  const fetchNextPage = useCallback((totalItems: number, itemsReceived: number) => {
    if (isFetchingNextPage || !hasMore) return;

    if (itemsReceived < totalItems) {
      setIsFetchingNextPage(true);
      setPage(prev => prev + 1);
      // Actual data fetching is handled by the API hook (watching 'page' param)
    } else {
      setHasMore(false);
    }
  }, [isFetchingNextPage, hasMore]);

  const reset = useCallback(() => {
    setPage(1);
    setHasMore(true);
    setIsFetchingNextPage(false);
  }, []);

  // When API data returns, we should clear the fetching state
  const onDataReceived = useCallback((receivedCount: number, totalCount: number) => {
    setIsFetchingNextPage(false);
    if (receivedCount >= totalCount) {
      setHasMore(false);
    }
  }, []);

  return {
    page,
    hasMore,
    isFetchingNextPage,
    fetchNextPage,
    onDataReceived,
    reset,
  };
};
