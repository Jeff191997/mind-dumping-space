import { useEffect, useState } from 'react';
import { adminPosts, useApi } from '../api.js';
import { formatDate } from '../site.js';
import AdminPostForm, { adminButton } from './AdminPostForm.jsx';
import { Notice } from './PostCard.jsx';

const statusClasses = {
  draft: 'bg-stone-200 text-stone-800',
  published: 'bg-emerald-100 text-emerald-900',
};

export default function AdminDashboard({ onUnauthorized }) {
  const initial = useApi('/admin/posts');
  const [posts, setPosts] = useState(null);
  const [editor, setEditor] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const list = posts ?? initial.data;

  useEffect(() => {
    if (initial.error?.status === 401) onUnauthorized();
  }, [initial.error, onUnauthorized]);

  async function run(action, reportError = setError) {
    if (pending) return;
    setPending(true);
    setError('');
    setFormError('');
    try {
      await action();
    } catch (error) {
      if (error.status === 401) onUnauthorized();
      else reportError(error.message);
    } finally {
      setPending(false);
    }
  }

  function saveToList(post) {
    setPosts((previous) => {
      const current = previous ?? initial.data;
      return current.some(({ id }) => id === post.id)
        ? current.map((item) => item.id === post.id ? post : item)
        : [post, ...current];
    });
  }

  function save(fields) {
    return run(async () => {
      const post = editor.post
        ? await adminPosts.update(editor.post.id, fields)
        : await adminPosts.create(fields);
      saveToList(post);
      setEditor(null);
    }, setFormError);
  }

  function remove(post) {
    if (!window.confirm(`Delete “${post.title}” and its comments?`)) return;
    return run(async () => {
      await adminPosts.remove(post.id);
      setPosts((previous) => (previous ?? initial.data).filter(({ id }) => id !== post.id));
    });
  }

  return (
    <section className="mt-8" aria-labelledby="dashboard-posts">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="dashboard-posts" className="font-serif text-3xl font-semibold">Posts</h2>
        <button type="button" className={adminButton} disabled={pending || !list || Boolean(editor)} onClick={() => {
          setError('');
          setFormError('');
          setEditor({ post: null });
        }}>New post</button>
      </div>
      {initial.loading && <Notice role="status">Loading posts…</Notice>}
      {initial.error && initial.error.status !== 401 && <Notice role="alert">Could not load posts. Try refreshing the page.</Notice>}
      {error && <Notice role="alert">{error}</Notice>}
      {editor && <AdminPostForm key={editor.post?.id ?? 'new'} post={editor.post} busy={pending} error={formError} onSave={save} onCancel={() => setEditor(null)} />}
      {list?.length === 0 && <Notice>No posts yet.</Notice>}
      {list?.length > 0 && (
        <ul className="mt-5 grid gap-3">
          {list.map((post) => (
            <li key={post.id} className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white/80 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-serif text-xl font-semibold wrap-anywhere">{post.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-stone-600">
                  <span>{post.category}</span>
                  <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                  <span className={`rounded-full px-2 py-0.5 text-sm font-medium capitalize ${statusClasses[post.status]}`}>{post.status}</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button className={adminButton} disabled={pending || Boolean(editor)} onClick={() => run(async () => setEditor({ post: await adminPosts.detail(post.id) }))}>Edit</button>
                <button className={adminButton} disabled={pending || Boolean(editor)} onClick={() => run(async () => saveToList(await adminPosts.update(post.id, { status: post.status === 'published' ? 'draft' : 'published' })))}>
                  {post.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button className={`${adminButton} text-red-800`} disabled={pending || Boolean(editor)} onClick={() => remove(post)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
