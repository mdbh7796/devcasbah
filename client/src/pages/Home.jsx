import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  MessagesSquare,
  Rocket,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { categoriesApi, postsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ArchFrame from '../components/ArchFrame';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import Reveal from '../components/Reveal';
import ZelligeDivider from '../components/ZelligeDivider';
import ZelligePattern from '../components/ZelligePattern';
import { PostCardSkeleton } from '../components/Loading';
import { categoryMeta } from '../utils/categories';
import { excerpt, readingTime } from '../utils/format';

const FEATURES = [
  {
    icon: MessagesSquare,
    title: 'Ask & answer',
    text: 'Stuck on a bug, a concept or a career move? Get real answers from devs who have been there.',
    tone: 'bg-majorelle-50 text-majorelle-600',
  },
  {
    icon: Rocket,
    title: 'Ship & get feedback',
    text: 'Share what you are building in Show Your Project and get honest, constructive feedback.',
    tone: 'bg-sand-50 text-sand-700',
  },
  {
    icon: Briefcase,
    title: 'Career & jobs',
    text: 'Hiring threads, internships, remote roles and salary talk — the Moroccan market, unfiltered.',
    tone: 'bg-terracotta-50 text-terracotta-600',
  },
  {
    icon: Users,
    title: 'A real community',
    text: 'From Casablanca to Agadir to Berlin — a calm, kind space where everyone was a beginner once.',
    tone: 'bg-emerald-50 text-emerald-700',
  },
];

export default function Home() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [topPosts, setTopPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      categoriesApi.list(controller.signal),
      postsApi.list({ sort: 'top', limit: 3 }, controller.signal),
    ])
      .then(([categoriesData, postsData]) => {
        setCategories(categoriesData.categories);
        setTopPosts(postsData.posts);
      })
      .catch(() => {
        /* The landing page still works if the API is briefly unavailable. */
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const totalPosts = categories.reduce((sum, category) => sum + category.postCount, 0);
  const spotlight = topPosts[0];
  const communityAvatars = [];
  const seenAuthors = new Set();
  topPosts.forEach((post) => {
    if (post.author && !seenAuthors.has(post.author.id)) {
      seenAuthors.add(post.author.id);
      communityAvatars.push(post.author);
    }
  });

  return (
    <div>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-majorelle-950 via-majorelle-800 to-majorelle-600 text-white">
        <ZelligePattern className="text-white/[0.075]" />
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-majorelle-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-sand-500/20 blur-3xl" />

        <div className="container-page relative grid items-center gap-14 pb-20 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sand-200 backdrop-blur">
              <Sparkles size={14} className="text-sand-300" />
              Salam — the home of Moroccan developers
            </span>

            <h1 className="mt-6 font-display text-4xl leading-[1.08] sm:text-5xl lg:text-[3.6rem]">
              Where Moroccan developers{' '}
              <span className="relative inline-block text-sand-300">
                gather.
                <svg
                  viewBox="0 0 220 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-sand-400/70"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M3 9 Q 55 2 110 7 T 217 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-7 text-majorelle-100/85 sm:text-lg">
              DevCasbah is a simple, fast and welcoming forum for Moroccan devs — ask questions,
              share your projects, talk careers and connect with people who get it.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <Link
                  to="/posts/new"
                  className="btn bg-white px-5 py-3 text-majorelle-800 shadow-lift hover:-translate-y-0.5 hover:bg-sand-50"
                >
                  Start a discussion
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <Link
                  to="/signup"
                  className="btn bg-white px-5 py-3 text-majorelle-800 shadow-lift hover:-translate-y-0.5 hover:bg-sand-50"
                >
                  Join the Casbah
                  <ArrowRight size={17} />
                </Link>
              )}
              <Link
                to="/forum"
                className="btn border border-white/25 bg-white/5 px-5 py-3 text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/10"
              >
                Browse discussions
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm text-majorelle-100/80">
              {communityAvatars.length > 0 && (
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2.5">
                    {communityAvatars.slice(0, 4).map((author) => (
                      <Avatar key={author.id} user={author} size="sm" className="!ring-2 !ring-majorelle-800" />
                    ))}
                  </div>
                  <span className="max-w-[210px] text-xs leading-5">
                    Devs from Casablanca to Agadir already sharing.
                  </span>
                </div>
              )}
              <div className="flex items-center gap-5 text-xs font-medium">
                <span>
                  <strong className="block text-lg font-semibold text-white">{totalPosts || '—'}</strong>
                  discussions
                </span>
                <span>
                  <strong className="block text-lg font-semibold text-white">
                    {categories.length || '—'}
                  </strong>
                  categories
                </span>
              </div>
            </div>
          </div>

          {/* Arabesque arch showcase */}
          <div className="relative mx-auto mb-8 w-full max-w-[350px] animate-fade-up [animation-delay:150ms]">
            <div className="absolute -right-5 top-6 hidden h-[86%] w-[86%] rotate-6 rounded-[2.2rem] border border-white/15 sm:block" />
            <div className="absolute -left-5 bottom-8 hidden h-[55%] w-[55%] -rotate-6 rounded-[2rem] border border-sand-300/20 sm:block" />

            <ArchFrame
              className="relative h-[440px] w-full drop-shadow-2xl"
              frameClassName="bg-gradient-to-b from-majorelle-500 via-majorelle-700 to-majorelle-950"
            >
              <div className="relative flex h-full flex-col justify-between px-9 pb-9 pt-16">
                <ZelligePattern className="text-white/10" />
                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-sand-200 backdrop-blur">
                    <Star size={12} className="fill-sand-300 text-sand-300" />
                    Thread spotlight
                  </span>
                  <span className="h-2.5 w-2.5 rounded-sm rotate-45 bg-sand-400" />
                </div>

                <div className="relative">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-majorelle-200/80">
                    {spotlight
                      ? `${spotlight.category?.name ?? 'Discussion'} · ${readingTime(spotlight.body)} min read`
                      : 'Career · 2 min read'}
                  </p>
                  <h2 className="mt-2.5 line-clamp-3 font-display text-[1.65rem] leading-snug text-white">
                    {spotlight ? spotlight.title : 'From OFPPT to a remote frontend role'}
                  </h2>
                  <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-majorelle-100/75">
                    {spotlight
                      ? excerpt(spotlight.body, 150)
                      : 'Two years ago I finished OFPPT with no portfolio and a lot of impostor syndrome. Last month I signed a remote contract…'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(spotlight?.tags || ['career', 'remote', 'story']).slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-sand-100"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative flex items-center gap-3 border-t border-white/15 pt-4">
                  <Avatar
                    user={spotlight?.author || { username: 'fatima' }}
                    size="sm"
                    className="!ring-0"
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-white">
                      {spotlight?.author?.username || 'fatima'}
                    </p>
                    <p className="text-xs text-majorelle-200/75">Sharing on DevCasbah</p>
                  </div>
                  {spotlight && (
                    <Link
                      to={`/posts/${spotlight.id}`}
                      className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-white text-majorelle-700 transition hover:-translate-y-0.5 hover:bg-sand-100"
                      aria-label="Read spotlight discussion"
                    >
                      <ArrowRight size={17} />
                    </Link>
                  )}
                </div>
              </div>
            </ArchFrame>

            <div className="pointer-events-none absolute inset-x-0 -bottom-9 flex justify-center px-4">
              <div className="pointer-events-auto flex max-w-full animate-float items-center gap-2.5 whitespace-nowrap rounded-2xl border border-majorelle-100 bg-white px-4 py-3 text-majorelle-900 shadow-lift">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-sand-100 text-sand-700">
                  <Sparkles size={17} />
                </span>
                <div className="text-xs leading-tight">
                  <p className="font-semibold">New here?</p>
                  <p className="text-slate-500">Say salam in the intro thread</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-paper">
        <ZelligeDivider tone="majorelle" />
      </div>

      {/* ── Features ───────────────────────────────────────── */}
      <section className="container-page pt-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">Why DevCasbah</p>
          <h2 className="section-title mt-3 text-balance">Built for the Moroccan dev scene</h2>
          <p className="mt-4 text-sm leading-6 text-slate-500 sm:text-base">
            No noise, no karma games. Just a calm place to learn out loud with people who share your
            context — in English, French or Darija.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 80}>
              <div className="card group h-full p-6 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-majorelle-200 hover:shadow-lift">
                <span
                  className={`inline-grid h-11 w-11 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${feature.tone}`}
                >
                  <feature.icon size={21} strokeWidth={2.2} />
                </span>
                <h3 className="mt-4 text-xl text-majorelle-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{feature.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────── */}
      <section className="relative mt-20 border-y border-majorelle-100/70 bg-white/70 py-16">
        <div className="container-page">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Explore the Casbah</p>
              <h2 className="section-title mt-3">Pick your corner</h2>
            </div>
            <Link to="/forum" className="btn-secondary">
              All discussions
              <ArrowRight size={16} />
            </Link>
          </Reveal>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {loading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="card p-5">
                    <div className="skeleton h-10 w-10" />
                    <div className="skeleton mt-4 h-5 w-3/4" />
                    <div className="skeleton mt-2.5 h-4 w-full" />
                    <div className="skeleton mt-2 h-4 w-2/3" />
                  </div>
                ))
              : categories.map((category, index) => {
                  const { Icon, classes } = categoryMeta(category.slug);
                  return (
                    <Reveal key={category.id} delay={index * 70}>
                      <Link
                        to={`/forum?category=${category.slug}`}
                        className="card group flex h-full flex-col p-5 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-majorelle-200 hover:shadow-lift"
                      >
                        <span
                          className={`inline-grid h-10 w-10 place-items-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${classes}`}
                        >
                          <Icon size={19} strokeWidth={2.2} />
                        </span>
                        <h3 className="mt-4 text-lg leading-snug text-majorelle-900 transition-colors group-hover:text-majorelle-600">
                          {category.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-5 text-slate-500">
                          {category.description}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-majorelle-600">
                          {category.postCount} {category.postCount === 1 ? 'discussion' : 'discussions'}
                          <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    </Reveal>
                  );
                })}
          </div>
        </div>
      </section>

      {/* ── Trending ───────────────────────────────────────── */}
      <section className="container-page pt-16">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Community favourites</p>
            <h2 className="section-title mt-3">Trending in the Casbah</h2>
          </div>
          <Link to="/forum?sort=top" className="btn-secondary">
            See what&apos;s popular
            <ArrowRight size={16} />
          </Link>
        </Reveal>

        <div className="mt-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <PostCardSkeleton key={index} />
              ))}
            </div>
          ) : topPosts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topPosts.map((post, index) => (
                <Reveal key={post.id} delay={index * 90}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No discussions yet — be the first to start one.
            </p>
          )}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="container-page pt-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-majorelle-600 via-majorelle-700 to-majorelle-900 px-6 py-12 text-center text-white shadow-lift sm:px-12 sm:py-16">
            <ZelligePattern className="text-white/[0.09]" />
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sand-400/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto inline-grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-sand-300">
                <Star size={22} />
              </span>
              <h2 className="mt-5 font-display text-3xl leading-tight sm:text-4xl">
                Ready to join the conversation?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-majorelle-100/85 sm:text-base">
                Create a free account, introduce yourself and start sharing what you are learning.
                The Casbah is better with you in it.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {user ? (
                  <Link
                    to="/posts/new"
                    className="btn bg-white px-5 py-3 text-majorelle-800 hover:-translate-y-0.5 hover:bg-sand-50"
                  >
                    Start a discussion
                    <ArrowRight size={17} />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="btn bg-white px-5 py-3 text-majorelle-800 hover:-translate-y-0.5 hover:bg-sand-50"
                    >
                      Create your account
                      <ArrowRight size={17} />
                    </Link>
                    <Link
                      to="/login"
                      className="btn border border-white/25 bg-white/5 px-5 py-3 text-white hover:-translate-y-0.5 hover:bg-white/10"
                    >
                      I already have one
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
