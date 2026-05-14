import { useState, useEffect } from 'react';

/**
 * Smart Loading Hook
 * - Minimum skeleton display time: 400ms (prevents flash)
 * - Synchronizes loading state with the UI
 */
export const useLoadingState = (isLoading: boolean, hasData: boolean = false, minTime: number = 150) => {
  const [showSkeleton, setShowSkeleton] = useState(!hasData && isLoading);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (!isLoading || hasData) {
      // Data is ready or we already have data to show
      timeoutId = setTimeout(() => {
        setShowSkeleton(false);
      }, minTime);
    } else {
      // Only show skeleton if we are loading AND have no data
      setShowSkeleton(true);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isLoading, hasData, minTime]);

  return { isLoading, showSkeleton };
};
