import { useState, useCallback, useEffect } from 'react';

/**
 * Enterprise Debounce Search Hook
 * - Delays search by 300ms
 * - Handles cancellation of stale requests
 */
export const useDebounceSearch = (initialValue: string = '', delay: number = 300) => {
  const [searchQuery, setSearchQuery] = useState(initialValue);
  const [debouncedQuery, setDebouncedQuery] = useState(initialValue);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setIsSearching(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [searchQuery, delay]);

  return {
    searchQuery,
    setSearchQuery,
    debouncedQuery,
    isSearching,
  };
};
