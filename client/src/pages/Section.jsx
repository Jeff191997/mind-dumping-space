import { useParams, useSearchParams } from 'react-router';
import { useApi } from '../api.js';
import PageTitle from '../components/PageTitle.jsx';
import { Notice, PostList } from '../components/PostCard.jsx';
import { categories } from '../site.js';

function TagChip({ children, active, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="min-h-11 min-w-11 cursor-pointer rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium wrap-anywhere hover:border-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 aria-pressed:border-stone-900 aria-pressed:bg-stone-900 aria-pressed:text-white"
    >
      {children}
    </button>
  );
}

function SectionPosts({ category }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tag = searchParams.get('tag');
  const categoryQuery = new URLSearchParams({ category });
  const postQuery = new URLSearchParams(categoryQuery);
  if (tag !== null) postQuery.set('tag', tag);
  const posts = useApi(`/posts?${postQuery}`);
  const tags = useApi(`/tags?${categoryQuery}`);

  function chooseTag(nextTag) {
    setSearchParams(nextTag === null ? {} : { tag: nextTag });
  }

  return (
    <>
      <PageTitle>{category}</PageTitle>
      {tags.loading && <Notice role="status">Loading tags…</Notice>}
      {tags.error && <Notice role="alert">Could not load tags. Try refreshing the page.</Notice>}
      {tags.data?.length === 0 && <Notice>No tags in this section yet.</Notice>}
      {(tags.data?.length > 0 || tag !== null) && (
        <div role="group" aria-label="Filter by tag" className="mt-5 flex flex-wrap gap-2">
          <TagChip active={tag === null} onClick={() => chooseTag(null)}>All</TagChip>
          {tags.data?.map((value) => {
            const active = tag?.trim().toLowerCase() === value;
            return (
              <TagChip key={value} active={active} onClick={() => chooseTag(active ? null : value)}>
                {value}
              </TagChip>
            );
          })}
        </div>
      )}
      <PostList result={posts} emptyMessage={tag === null ? 'No published posts in this section yet.' : 'No posts match this tag.'} />
    </>
  );
}

export default function Section() {
  const { category: categoryParam } = useParams();
  const category = categories.find((value) => value.toLowerCase() === categoryParam.toLowerCase());

  return category ? <SectionPosts category={category} /> : <PageTitle>Section not found</PageTitle>;
}
