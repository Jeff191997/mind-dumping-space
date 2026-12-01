import { Link } from 'react-router';
import { formatDate } from '../site.js';

export function Notice({ children, role }) {
  return <p role={role} className="mt-5 text-base leading-relaxed wrap-anywhere text-stone-700">{children}</p>;
}

export function PostMeta({ post, prominent = false }) {
  return (
    <>
      <div className={`flex gap-x-3 gap-y-1 text-sm ${prominent ? 'flex-col items-start' : 'flex-wrap items-center'}`}>
        <span className={prominent ? 'font-serif text-3xl leading-tight font-semibold text-amber-900 sm:text-4xl' : 'font-semibold text-amber-900'}>{post.category}</span>
        <time dateTime={post.createdAt} className="text-stone-600">{formatDate(post.createdAt)}</time>
      </div>
      {post.tags.length > 0 && (
        <ul aria-label="Post tags" className="flex flex-wrap gap-2">
          {post.tags.map((tag, index) => (
            <li key={`${tag}-${index}`} className="rounded-full bg-stone-100 px-2.5 py-1 text-sm font-medium wrap-anywhere text-stone-700">
              {tag}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function PostCard({ post }) {
  return (
    <article className="h-full min-w-0 overflow-hidden rounded-xl border border-stone-200 bg-white/80 transition-colors hover:border-amber-700">
      <Link to={`/posts/${encodeURIComponent(post.slug)}`} className="flex h-full flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-800">
        {post.coverImageUrl && (
          <img src={post.coverImageUrl} alt="" loading="lazy" className="aspect-video w-full bg-stone-100 object-cover" />
        )}
        <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <h2 className="font-serif text-2xl leading-snug font-semibold wrap-anywhere">{post.title}</h2>
          <PostMeta post={post} />
        </div>
      </Link>
    </article>
  );
}

export function PostList({ result, emptyMessage }) {
  if (result.loading) return <Notice role="status">Loading posts…</Notice>;
  if (result.error) return <Notice role="alert">Could not load posts. Try refreshing the page.</Notice>;
  if (result.data.length === 0) return <Notice>{emptyMessage}</Notice>;

  return (
    <div className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4">
      {result.data.map((post) => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
