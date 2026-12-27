import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Hash,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { categoriesApi, postsApi, tagsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import Reveal from '../components/Reveal';
import ZelligePattern from '../components/ZelligePattern';
import ZelligeDivider from '../components/ZelligeDivider';
import { EmptyState, PostCardSkeleton } from '../components/Loading';
import { categoryMeta, SORT_OPTIONS } from '../utils/categories';

const PAGE_SIZE = 6;

export default function Feed() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const tag = searchParams.get('tag') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const updateParams = useCallback(
    (updates, replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '') next.delete(key);
            else next.set(key, value);
          });
          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  // Categories
  useEffect(() => {
    const controller = new AbortController();
    categoriesApi
      .list(controller.signal)
      .then((data) => setCategories(data.categories))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Popular tags across the whole forum (not just the loaded page)
  useEffect(() => {
    const controller = new AbortController();
    tagsApi
      .popular(8, controller.signal)
      .then((data) => setPopularTags(data.tags || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Keep the input in sync when URL search changes (back button, tag click, etc.)
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Reset pagination whenever filters change (covers browser back/forward too)
  useEffect(() => {
    setPage(1);
  }, [category, search, tag, sort]);

  // Debounced search → URL
  useEffect(() => {
    if (searchInput === search) return undefined;
    const timer = window.setTimeout(() => {
      updateParams({ search: searchInput.trim() }, true);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  // Fetch posts
  useEffect(() => {
    const controller = new AbortController();
    if (page === 1) {
      setLoading(true);
      setError(null);
    } else {
      setLoadingMore(true);
    }

    postsApi
      .list({ category, search, tag, sort, page, limit: PAGE_SIZE }, controller.signal)
      .then((data) => {
        setPosts((prev) => (page === 1 ? data.posts : [...prev, ...data.posts]));
        setPagination(data.pagination);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load discussions.');
        if (page === 1) {
          setPosts([]);
          setPagination(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [category, search, tag, sort, page, reloadKey]);

  const activeCategory = categories.find((item) => item.slug === category);

  const selectCategory = (slug) => {
    updateParams({ category: slug });
    setPage(1);
  };

  const selectSort = (value) => {
    updateParams({ sort: value === 'newest' ? '' : value });
    setPage(1);
  };

  const clearSearch = () => {
    setSearchInput('');
    updateParams({ search: '' }, true);
    setPage(1);
  };

  const clearAll = () => {
    setSearchInput('');
    updateParams({ category: '', search: '', tag: '', sort: '' });
    setPage(1);
  };

  const handleTagClick = (selectedTag) => {
    updateParams({ tag: tag === selectedTag ? '' : selectedTag });
    setPage(1);
  };

  const hasFilters = Boolean(category || search || tag || (sort && sort !== 'newest'));

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="animate-fade-up">
          <p className="eyebrow">The Forum</p>
          <h1 className="mt-3 font-display text-3xl text-majorelle-950 sm:text-[2.6rem] sm:leading-tight">
            Discussions from the Casbah
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Questions, wins, projects and career talk from Moroccan developers. Jump in — every
            thread is better with one more voice.
          </p>
        </div>
        <Link to={user ? '/posts/new' : '/signup'} className="btn-primary">
          <Plus size={17} strokeWidth={2.5} />
          Start a discussion
        </Link>
      </div>

      <ZelligeDivider className="my-7" />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {/* Filter bar */}
          <div className="card p-4 sm:p-5">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search posts, tags, authors…"
                className="input !pl-10 !pr-10"
                aria-label="Search discussions"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-majorelle-50 hover:text-majorelle-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              <button
                type="button"
                onClick={() => selectCategory('')}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  !category
                    ? 'border-majorelle-500 bg-majorelle-500 text-white shadow-sm'
                    : 'border-majorelle-100 bg-white text-slate-600 hover:border-majorelle-300 hover:text-majorelle-700'
                }`}
              >
                All
              </button>
              {categories.map((item) => {
                const { Icon } = categoryMeta(item.slug);
                const active = category === item.slug;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCategory(active ? '' : item.slug)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      active
                        ? 'border-majorelle-500 bg-majorelle-500 text-white shadow-sm'
                        : 'border-majorelle-100 bg-white text-slate-600 hover:border-majorelle-300 hover:text-majorelle-700'
                    }`}
                  >
                    <Icon size={13} strokeWidth={2.3} />
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col items-start gap-2 border-t border-majorelle-50 pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5" role="group" aria-label="Sort discussions">
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => selectSort(option.value)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                      sort === option.value
                        ? 'bg-majorelle-50 text-majorelle-700'
                        : 'text-slate-500 hover:bg-majorelle-50/60 hover:text-majorelle-700'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="text-xs font-medium text-slate-400">
                {loading
                  ? 'Looking for discussions…'
                  : pagination
                    ? `${pagination.total} ${pagination.total === 1 ? 'discussion' : 'discussions'}`
                    : ''}
              </p>
            </div>

            {hasFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-400">Active:</span>
                {category && (
                  <button
                    type="button"
                    onClick={() => selectCategory('')}
                    className="inline-flex items-center gap-1 rounded-full bg-majorelle-50 px-2.5 py-1 font-medium text-majorelle-700 hover:bg-majorelle-100"
                  >
                    {activeCategory?.name || category}
                    <X size={12} />
                  </button>
                )}
                {search && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="inline-flex items-center gap-1 rounded-full bg-majorelle-50 px-2.5 py-1 font-medium text-majorelle-700 hover:bg-majorelle-100"
                  >
                    “{search}”
                    <X size={12} />
                  </button>
                )}
                {tag && (
                  <button
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className="inline-flex items-center gap-1 rounded-full bg-majorelle-50 px-2.5 py-1 font-medium text-majorelle-700 hover:bg-majorelle-100"
                  >
                    #{tag}
                    <X size={12} />
                  </button>
                )}
                {sort !== 'newest' && (
                  <button
                    type="button"
                    onClick={() => selectSort('newest')}
                    className="inline-flex items-center gap-1 rounded-full bg-majorelle-50 px-2.5 py-1 font-medium text-majorelle-700 hover:bg-majorelle-100"
                  >
                    {SORT_OPTIONS.find((option) => option.value === sort)?.label}
                    <X size={12} />
                  </button>
                )}
                <button type="button" onClick={clearAll} className="ml-1 font-semibold text-terracotta-600 hover:underline">
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Results */}
          <div className="mt-6">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <PostCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <EmptyState
                icon={RefreshCw}
                title="We could not load the discussions"
                description={error}
                action={
                  <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-primary">
                    <RefreshCw size={16} />
                    Try again
                  </button>
                }
              />
            ) : posts.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No discussions match your filters"
                description={
                  tag
                    ? `Nothing tagged “#${tag}” yet. Try another tag or start a discussion with it.`
                    : search
                      ? `Nothing found for “${search}”. Try a different keyword or browse another category.`
                      : 'This corner is still quiet. Be the first to start a discussion here.'
                }
                action={
                  hasFilters ? (
                    <button type="button" onClick={clearAll} className="btn-secondary">
                      Reset filters
                    </button>
                  ) : (
                    <Link to={user ? '/posts/new' : '/signup'} className="btn-primary">
                      <Plus size={16} />
                      Start a discussion
                    </Link>
                  )
                }
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  {posts.map((post, index) => (
                    <div
                      key={post.id}
                      className="animate-fade-up"
                      style={{ animationDelay: `${Math.min(index % PAGE_SIZE, 5) * 55}ms` }}
                    >
                      <PostCard post={post} />
                    </div>
                  ))}
                </div>

                {pagination?.hasMore && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setPage((current) => current + 1)}
                      disabled={loadingMore}
                      className="btn-secondary min-w-[180px]"
                    >
                      {loadingMore ? 'Loading…' : 'Load more discussions'}
                    </button>
                  </div>
                )}

                {pagination && !pagination.hasMore && posts.length > 4 && (
                  <p className="mt-8 text-center text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                    You have reached the end of the Casbah
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {activeCategory ? (
            <Reveal className="card overflow-hidden">
              {(() => {
                const { Icon, classes } = categoryMeta(activeCategory.slug);
                return (
                  <div className="p-5">
                    <span className={`inline-grid h-10 w-10 place-items-center rounded-xl border ${classes}`}>
                      <Icon size={19} />
                    </span>
                    <h2 className="mt-4 text-xl text-majorelle-900">{activeCategory.name}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{activeCategory.description}</p>
                    <p className="mt-4 text-xs font-semibold text-majorelle-600">
                      {activeCategory.postCount}{' '}
                      {activeCategory.postCount === 1 ? 'discussion' : 'discussions'} in this category
                    </p>
                  </div>
                );
              })()}
            </Reveal>
          ) : (
            <Reveal className="card p-5">
              <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-sand-50 text-sand-700">
                <Hash size={19} />
              </span>
              <h2 className="mt-4 text-xl text-majorelle-900">The Casbah code</h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-500">
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
                  Be kind — everyone was a beginner once.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
                  Share context: what you tried and what broke.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
                  Show your work and give honest, useful feedback.
                </li>
              </ul>
            </Reveal>
          )}

          <Reveal delay={80}>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-majorelle-600 to-majorelle-900 p-5 text-white shadow-card">
              <ZelligePattern className="text-white/10" />
              <div className="relative">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-white/10">
                  <PenLine size={19} className="text-sand-300" />
                </span>
                <h2 className="mt-4 font-display text-xl">Got something to share?</h2>
                <p className="mt-2 text-sm leading-6 text-majorelle-100/80">
                  A question, a project, a job offer or a lesson learned — post it and start a
                  conversation.
                </p>
                <Link
                  to={user ? '/posts/new' : '/signup'}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sand-200 transition hover:text-white"
                >
                  {user ? 'Write a post' : 'Join to post'}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>

          {popularTags.length > 0 && (
            <Reveal delay={140} className="card p-5">
              <h2 className="text-lg text-majorelle-900">Popular tags</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {popularTags.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleTagClick(item.name)}
                    className={`tag-pill ${tag === item.name ? '!border-majorelle-400 !bg-majorelle-50 !text-majorelle-700' : ''}`}
                    title={`Filter by #${item.name}`}
                    aria-pressed={tag === item.name}
                  >
                    #{item.name}
                    <span className="text-[10px] text-slate-400">{item.count}</span>
                  </button>
                ))}
              </div>
            </Reveal>
          )}
        </aside>
      </div>
    </div>
  );
}
