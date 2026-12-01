import { useState } from 'react';
import { categories } from '../site.js';
import MarkdownContent from './MarkdownContent.jsx';
import { Notice } from './PostCard.jsx';

export const adminButton = 'min-h-11 min-w-11 rounded-full border border-stone-300 px-3 py-2 text-sm font-semibold hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:opacity-60';
const inputClass = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-amber-800';

export default function AdminPostForm({ post, busy, error, onCancel, onSave }) {
  const [fields, setFields] = useState({
    title: post?.title ?? '',
    category: post?.category ?? categories[0],
    tags: post?.tags.join(', ') ?? '',
    coverImageUrl: post?.coverImageUrl ?? '',
    videoUrl: post?.videoUrl ?? '',
    status: post?.status ?? 'draft',
    content: post?.content ?? '',
  });
  const [preview, setPreview] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setFields((previous) => ({ ...previous, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    const tags = fields.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
    onSave({ ...fields, tags });
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-xl border border-stone-200 bg-white/80 p-5 sm:p-6">
      <h3 className="font-serif text-2xl font-semibold">{post ? 'Edit post' : 'New post'}</h3>
      <fieldset disabled={busy} className="mt-4 min-w-0 space-y-4">
        <label className="block text-sm font-semibold">
          Title
          <input name="title" required maxLength={150} value={fields.title} onChange={change} className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Category
            <select name="category" value={fields.category} onChange={change} className={inputClass}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Status
            <select name="status" value={fields.status} onChange={change} className={inputClass}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Tags (comma-separated)
          <input name="tags" value={fields.tags} onChange={change} className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Cover image URL
            <input name="coverImageUrl" type="url" maxLength={500} value={fields.coverImageUrl} onChange={change} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            YouTube URL
            <input name="videoUrl" type="url" value={fields.videoUrl} onChange={change} className={inputClass} />
          </label>
        </div>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="post-content" className="text-sm font-semibold">Content (Markdown)</label>
            <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className={adminButton}>
              {preview ? 'Edit Markdown' : 'Preview'}
            </button>
          </div>
          {preview ? (
            <div className="mt-2 rounded-lg border border-stone-200 p-4">
              {fields.content.trim() ? <MarkdownContent content={fields.content} /> : <p className="text-sm text-stone-600">Write some content to preview it.</p>}
            </div>
          ) : (
            <textarea id="post-content" name="content" required maxLength={20000} rows={10} value={fields.content} onChange={change} className={`${inputClass} resize-y`} />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={`${adminButton} bg-stone-900 text-white hover:bg-stone-700`}>
            {busy ? 'Saving…' : 'Save post'}
          </button>
          <button type="button" onClick={onCancel} className={adminButton}>Cancel</button>
        </div>
      </fieldset>
      {error && <Notice role="alert">{error}</Notice>}
    </form>
  );
}
