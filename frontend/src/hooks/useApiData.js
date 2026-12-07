import { useEffect, useState } from 'react';

/**
 * Reusable hook for GET requests.
 * Handles the 3 states every API call has: loading, success (data), error.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useApiData(reportsApi.getSummary);
 *
 * @param {Function} apiFn — an async function that returns { data }
 * @returns {{ data, loading, error, refetch }}
 */
export function useApiData(apiFn) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = () => {
    setLoading(true);
    setError(null);

    apiFn()
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        const msg = err.response?.data?.error || err.message || 'Request failed';
        setError(msg);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error, refetch: fetchData };
}
