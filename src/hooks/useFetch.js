// useFetch — Reusable data fetching hook with loading/error states
import { useState, useEffect } from 'react';

/**
 * Generic data fetching hook
 * @param {function} fetchFn - Async function that returns data
 * @param {Array} deps - Dependency array for re-fetching
 * @param {boolean} immediate - Whether to fetch immediately (default true)
 */
export function useFetch(fetchFn, deps = [], immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!immediate) return;

    let cancelled = false;

    async function doFetch() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchFn();
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Something went wrong');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    doFetch();

    // Cleanup — prevent setting state on unmounted component
    return () => {
      cancelled = true;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  // Manual refetch function
  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch, setData };
}

export default useFetch;
