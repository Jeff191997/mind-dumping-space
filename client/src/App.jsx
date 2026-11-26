import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('Checking…');

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal });
        if (!response.ok) {
          setStatus('Unavailable');
          return;
        }
        const result = await response.json();
        setStatus(result.status === 'ok' ? result.status : 'Unavailable');
      } catch {
        if (!controller.signal.aborted) {
          setStatus('Unavailable');
        }
      }
    }

    checkHealth();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Mind Dumping Space</h1>
      <p role="status">API status <code>{status}</code></p>
    </main>
  );
}
