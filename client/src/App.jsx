import { Link, NavLink, Route, Routes } from 'react-router';
import { PageTitle } from './components/PostCard.jsx';
import Admin from './pages/Admin.jsx';
import Home from './pages/Home.jsx';
import Post from './pages/Post.jsx';
import Section from './pages/Section.jsx';
import { categories, categoryPath } from './site.js';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f8f5ed] text-stone-900">
      <header className="border-b border-stone-800 bg-stone-950 text-stone-100">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link to="/" className="font-serif text-2xl font-semibold tracking-tight hover:text-amber-200">
            Mind Dumping Space
          </Link>
          <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
            {categories.map((category) => (
              <NavLink
                key={category}
                to={categoryPath(category)}
                className="text-stone-300 underline-offset-4 hover:text-white hover:underline aria-[current=page]:text-amber-200 aria-[current=page]:underline"
              >
                {category}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:category" element={<Section />} />
          <Route path="/posts/:slug" element={<Post />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<PageTitle>Page not found</PageTitle>} />
        </Routes>
      </main>
    </div>
  );
}
