import { useEffect, useState } from 'react';

/*
 * Run an async loader once (or when `deps` change) and track its state.
 * A failed request logs and resolves to `fallback`, so one dead endpoint
 * leaves an empty section instead of a broken page.
 */
export function useAsync(load, deps = [], fallback = null) {
  const [state, setState] = useState({ data: fallback, loading: true, error: null });

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    load()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => {
        console.error(error);
        if (alive) setState({ data: fallback, loading: false, error });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
