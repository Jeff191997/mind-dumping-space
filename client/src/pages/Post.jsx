import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { deleteComment, useApi } from '../api.js';
import MarkdownContent from '../components/MarkdownContent.jsx';
import CommentForm from '../components/CommentForm.jsx';
import PageTitle, { DocumentTitle } from '../components/PageTitle.jsx';
import { Notice, PostMeta } from '../components/PostCard.jsx';
import { formatDate } from '../site.js';

const readingColumn = 'mx-auto w-full max-w-[64ch] text-left';

function getYouTubeId(value) {
  if (!value) return null;

  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) {
    return null;
  }

  let id;
  if (url.hostname === 'youtu.be') {
    id = url.pathname.slice(1);
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    id = url.pathname === '/watch'
      ? url.searchParams.get('v')
      : /^\/(?:embed|shorts|live)\/([^/]+)$/.exec(url.pathname)?.[1];
  } else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
    id = /^\/embed\/([^/]+)$/.exec(url.pathname)?.[1];
  }

  return id?.length === 11 && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

function PostComments({ postPath }) {
  const path = `${postPath}/comments`;
  const comments = useApi(path);
  const [posted, setPosted] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const admin = useApi('/admin/me').data;
  const navigate = useNavigate();
  const existing = comments.data ?? [];
  const existingIds = new Set(existing.map((comment) => comment.id));
  const visibleComments = [...existing, ...posted.filter((comment) => !existingIds.has(comment.id))]
    .filter((comment) => !removed.includes(comment.id));

  async function removeComment(id) {
    if (deleting || !window.confirm('Delete this comment?')) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteComment(id);
      setRemoved((previous) => [...previous, id]);
    } catch (error) {
      if (error.status === 401) navigate('/admin', { replace: true });
      else if (error.status === 404) setRemoved((previous) => [...previous, id]);
      else setDeleteError('Could not delete this comment. Try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section aria-labelledby="comments-title" className={`${readingColumn} mt-12 border-t border-stone-300 pt-7`}>
      <h2 id="comments-title" className="font-serif text-3xl font-semibold">Comments</h2>
      <CommentForm path={path} onPosted={(comment) => setPosted((previous) => [...previous, comment])} />
      {deleteError && <Notice role="alert">{deleteError}</Notice>}
      {comments.loading && <Notice role="status">Loading comments…</Notice>}
      {comments.error && <Notice role="alert">Could not load comments. Try refreshing the page.</Notice>}
      {comments.data && visibleComments.length === 0 && <Notice>No comments yet.</Notice>}
      {visibleComments.length > 0 && (
        <ul className="mt-6 divide-y divide-stone-200 border-t border-stone-200">
          {visibleComments.map(({ id, name, message, createdAt }) => (
            <li key={id} className="py-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="font-semibold wrap-anywhere whitespace-pre-wrap">{name || 'Anonymous'}</p>
                <time dateTime={createdAt} className="text-sm text-stone-600">{formatDate(createdAt)}</time>
                {admin && (
                  <button type="button" className="inline-flex min-h-11 min-w-11 items-center rounded-md px-2 text-sm font-semibold text-red-800 underline underline-offset-4 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-800 disabled:opacity-60" disabled={deleting} onClick={() => removeComment(id)}>
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-1 leading-relaxed wrap-anywhere whitespace-pre-wrap text-stone-700">{message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Post() {
  const { slug } = useParams();
  const path = `/posts/${encodeURIComponent(slug)}`;
  const { loading, error, data: post } = useApi(path);

  if (loading) return (
    <>
      <DocumentTitle>Post</DocumentTitle>
      <Notice role="status">Loading post…</Notice>
    </>
  );
  if (error?.status === 404 || (!error && !post)) return <PageTitle>Post not found</PageTitle>;
  if (error) return (
    <>
      <DocumentTitle>Post unavailable</DocumentTitle>
      <Notice role="alert">Could not load this post. Try refreshing the page.</Notice>
    </>
  );

  const videoId = getYouTubeId(post.videoUrl);

  return (
    <div className="mx-auto max-w-6xl">
      <article>
        <header className={`${readingColumn} mb-7 space-y-3 sm:mb-9`}>
          <PageTitle>{post.title}</PageTitle>
          <PostMeta post={post} prominent />
        </header>
        {post.coverImageUrl && (
          <img src={post.coverImageUrl} alt="" className="mb-8 w-full max-w-full rounded-xl object-cover sm:max-h-[32rem]" />
        )}
        <div className={readingColumn}>
          {post.content?.trim() ? (
            <MarkdownContent content={post.content} />
          ) : <Notice>This post has no text content.</Notice>}
        </div>
        {videoId && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
            title={`YouTube video for ${post.title}`}
            className="mx-auto mt-8 block aspect-video min-h-[200px] w-full max-w-5xl rounded-xl bg-stone-950"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </article>
      <PostComments key={path} postPath={path} />
    </div>
  );
}
