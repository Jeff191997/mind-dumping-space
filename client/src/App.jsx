import { Link, NavLink, Route, Routes } from 'react-router';
import PageTitle from './components/PageTitle.jsx';
import Admin from './pages/Admin.jsx';
import Home from './pages/Home.jsx';
import Post from './pages/Post.jsx';
import Section from './pages/Section.jsx';
import { categories, categoryPath, siteName } from './site.js';

const shell = 'mx-auto w-full max-w-[90rem] text-center px-4 sm:px-8 lg:px-12';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f5ed] text-stone-900">
      <header className="border-b border-stone-800 bg-stone-950 text-stone-100">
        <div
          className={`${shell} flex flex-col items-start gap-2 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:py-4`}
        >
          <Link
            to="/"
            aria-label={`${siteName} home`}
            className="inline-flex min-h-11 max-w-full items-center rounded-sm font-serif text-2xl font-semibold wrap-anywhere tracking-tight hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:text-3xl"
          >
            {siteName}
          </Link>
          <nav
            aria-label="Sections"
            className="flex flex-wrap items-center gap-1 text-sm font-medium"
          >
            {categories.map((category) => (
              <NavLink
                key={category}
                to={categoryPath(category)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-3 text-stone-200 underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline-2 focus-visible:outline-amber-300 aria-[current=page]:bg-white/10 aria-[current=page]:text-amber-200 aria-[current=page]:underline"
              >
                {category}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className={`${shell} min-w-0 flex-1 pt-8 pb-14 sm:pt-12 sm:pb-20`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:category" element={<Section />} />
          <Route path="/posts/:slug" element={<Post />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<PageTitle>Page not found</PageTitle>} />
        </Routes>
      </main>
      <footer className="border-t border-stone-300 bg-stone-100">
        <p className={`${shell} py-5 text-md text-stone-700`}>By Jeff@2026</p>
      </footer>
    </div>
  );
}
