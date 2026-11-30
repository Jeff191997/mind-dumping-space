import { useEffect, useState } from 'react';

async function getJson(path, signal) {
  const response = await fetch(`/api${path}`, { signal });
  if (!response.ok) {
    throw Object.assign(new Error('Could not load data.'), { status: response.status });
  }
  return response.json();
}

export function useApi(path) {
  const [result, setResult] = useState({ path: null });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const data = await getJson(path, signal);
        if (!signal.aborted) setResult({ path, data });
      } catch (error) {
        if (!signal.aborted) setResult({ path, error });
      }
    }

    load();
    return () => controller.abort();
  }, [path]);

  return result.path === path ? result : { loading: true };
}
