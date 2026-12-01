import { useState } from 'react';
import { submitComment } from '../api.js';
import { Notice } from './PostCard.jsx';

const fieldClass = 'min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-amber-800';
const errors = {
  400: 'Check the name and message, then try again.',
  404: 'This post is no longer available for comments.',
  413: 'This comment is too large. Shorten your message and try again.',
  429: 'Too many comments. Try again later.',
};

export default function CommentForm({ path, onPosted }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    if (!message.trim()) {
      setFeedback({ role: 'alert', text: 'Write a comment before posting.' });
      return;
    }

    const form = event.currentTarget;
    const website = new FormData(form).get('website');
    setSending(true);
    setFeedback(null);

    try {
      const comment = await submitComment(path, { name, message, website });
      onPosted(comment);
      form.reset();
      setName('');
      setMessage('');
      setFeedback({ role: 'status', text: 'Comment posted.' });
    } catch (error) {
      setFeedback({
        role: 'alert',
        text: errors[error.status] ?? 'Could not post your comment. Try again.',
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4 rounded-xl border border-stone-200 bg-white/80 p-4 text-left sm:p-6">
      <p id="comment-guidelines" className="text-sm leading-relaxed text-stone-700">Be kind. Comments may be removed.</p>
      <div>
        <label htmlFor="comment-name" className="mb-1 block text-sm font-semibold">Name (optional)</label>
        <input
          id="comment-name"
          name="name"
          maxLength={50}
          placeholder="Anonymous if left blank"
          value={name}
          onChange={(event) => setName(event.target.value)}
          readOnly={sending}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="comment-message" className="mb-1 block text-sm font-semibold">Message</label>
        <textarea
          id="comment-message"
          name="message"
          rows={4}
          required
          maxLength={1000}
          aria-describedby="comment-guidelines comment-length"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          readOnly={sending}
          className={`${fieldClass} resize-y`}
        />
        <p id="comment-length" className="text-right text-sm text-stone-600">{message.length} / 1000</p>
      </div>
      <label aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </label>
      <button
        type="submit"
        disabled={sending}
        className="min-h-11 min-w-11 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:cursor-wait disabled:opacity-60"
      >
        {sending ? 'Posting…' : 'Post comment'}
      </button>
      {feedback && <Notice role={feedback.role}>{feedback.text}</Notice>}
    </form>
  );
}
