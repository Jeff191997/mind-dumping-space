import { useApi } from '../api.js';
import PageTitle from '../components/PageTitle.jsx';
import { PostList } from '../components/PostCard.jsx';

export default function Home() {
  const posts = useApi('/posts');

  return (
    <>
      <PageTitle>Latest posts</PageTitle>
      <PostList result={posts} emptyMessage="No published posts yet." />
    </>
  );
}
