import { useCallback, useState } from 'react';
import { loginAdmin, logoutAdmin, useApi } from '../api.js';
import AdminDashboard from '../components/AdminDashboard.jsx';
import PageTitle from '../components/PageTitle.jsx';
import { Notice } from '../components/PostCard.jsx';

const inputClass = 'min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-amber-800';
const buttonClass = 'min-h-11 min-w-11 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:opacity-60';

const loginErrors = {
  400: 'Enter a username and password.',
  401: 'Invalid username or password.',
  429: 'Too many login attempts. Try again later.',
};

export default function Admin() {
  const initialSession = useApi('/admin/me');
  const [session, setSession] = useState(undefined);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const admin = session === undefined ? initialSession.data : session;

  const expireSession = useCallback(() => {
    setSession(null);
    setFeedback('Your session expired. Sign in again.');
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setFeedback('');
    try {
      setSession(await loginAdmin({ username, password }));
      setPassword('');
      setUsername('');
    } catch (error) {
      setFeedback(loginErrors[error.status] ?? 'Could not sign in. Try again.');
    } finally {
      setPending(false);
    }
  }

  async function handleLogout() {
    if (pending) return;

    setPending(true);
    setFeedback('');
    try {
      await logoutAdmin();
      setSession(null);
    } catch (error) {
      if (error.status === 401) setSession(null);
      else setFeedback('Could not sign out. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={admin ? "mx-auto max-w-4xl" : "mx-auto max-w-lg"}>
      <PageTitle>Admin</PageTitle>
      {session === undefined && initialSession.loading ? (
        <Notice role="status">Checking session…</Notice>
      ) : session === undefined && initialSession.error && initialSession.error.status !== 401 ? (
        <Notice role="alert">Could not check your session. Try refreshing the page.</Notice>
      ) : admin ? (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white/80 p-5 sm:p-6">
            <p className="font-medium wrap-anywhere">Signed in as {admin.username}</p>
            <button type="button" onClick={handleLogout} disabled={pending} className={buttonClass}>
              {pending ? 'Signing out…' : 'Logout'}
            </button>
          </div>
          {feedback && <Notice role="alert">{feedback}</Notice>}
          <AdminDashboard onUnauthorized={expireSession} />
        </>
      ) : (
        <form onSubmit={handleLogin} className="mt-6 space-y-4 rounded-xl border border-stone-200 bg-white/80 p-5 sm:p-6">
          <div>
            <label htmlFor="admin-username" className="mb-1 block text-sm font-semibold">Username</label>
            <input
              id="admin-username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              readOnly={pending}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold">Password</label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              readOnly={pending}
              required
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? 'Signing in…' : 'Log in'}
          </button>
          {feedback && <Notice role="alert">{feedback}</Notice>}
        </form>
      )}
    </div>
  );
}
