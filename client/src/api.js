import { useEffect, useState } from 'react';

async function requestJson(path, options) {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) {
    throw Object.assign(new Error('API request failed.'), { status: response.status });
  }
  return response.json();
}

export function submitComment(path, comment) {
  return requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(comment),
  });
}

export function useApi(path) {
  const [result, setResult] = useState({ path: null });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const data = await requestJson(path, { signal });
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
