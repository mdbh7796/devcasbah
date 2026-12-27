import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarDays,
  Github,
  Linkedin,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ThumbsUp,
  X,
} from 'lucide-react';
import { usersApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ArchFrame from '../components/ArchFrame';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import Reveal from '../components/Reveal';
import ZelligePattern from '../components/ZelligePattern';
import ZelligeDivider from '../components/ZelligeDivider';
import { EmptyState, PageLoader, Spinner } from '../components/Loading';
import { formatDate } from '../utils/format';

const EMPTY_FORM = { username: '', bio: '', avatarUrl: '', githubUrl: '', linkedinUrl: '' };
const PROFILE_PAGE_SIZE = 6;

const prettyUrl = (url = '') => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export default function Profile() {
  const { id } = useParams();
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setEditOpen(false);
    setPage(1);
    setPagination(null);

    usersApi
      .get(id, { page: 1, limit: PROFILE_PAGE_SIZE }, controller.signal)
      .then((data) => {
        setProfile(data.user);
        setPagination(data.pagination);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError({ message: err.message || 'Could not load this profile.', status: err.status });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const isOwn = Boolean(user && profile && user.id === profile.id);

  const handleLoadMore = async () => {
    if (loadingMore || !pagination?.hasMore) return;
    setLoadingMore(true);
    try {
      const data = await usersApi.get(id, { page: page + 1, limit: PROFILE_PAGE_SIZE });
      setPage((current) => current + 1);
      setPagination(data.pagination);
      setProfile((current) =>
        current ? { ...current, posts: [...(current.posts || []), ...(data.user.posts || [])] } : current
      );
    } catch (err) {
      toast.error(err.message || 'Could not load more discussions.');
    } finally {
      setLoadingMore(false);
    }
  };

  const openEditor = () => {
    if (!profile) return;
    setForm({
      username: profile.username || '',
      bio: profile.bio || '',
      avatarUrl: profile.avatarUrl || '',
      githubUrl: profile.githubUrl || '',
      linkedinUrl: profile.linkedinUrl || '',
    });
    setFormError('');
    setEditOpen(true);
  };

  const handleFormChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const updated = await updateProfile({
        username: form.username.trim(),
        bio: form.bio.trim(),
        avatarUrl: form.avatarUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
      });
      setProfile((current) =>
        current
          ? {
              ...current,
              ...updated,
              posts: current.posts.map((post) => ({
                ...post,
                author: {
                  ...post.author,
                  username: updated.username,
                  avatarUrl: updated.avatarUrl,
                },
              })),
            }
          : current
      );
      setEditOpen(false);
      toast.success('Profile updated.');
    } catch (err) {
      setFormError(err.message || 'Could not update your profile.');
      toast.error(err.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-14">
        <PageLoader label="Loading profile…" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container-page max-w-2xl py-14">
        <EmptyState
          icon={RefreshCw}
          title={error?.status === 404 ? 'Developer not found' : 'Could not load this profile'}
          description={
            error?.status === 404
              ? 'This member may have left the Casbah, or the link is incorrect.'
              : error?.message
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {error?.status !== 404 && (
                <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-primary">
                  <RefreshCw size={16} />
                  Try again
                </button>
              )}
              <Link to="/forum" className="btn-secondary">
                Back to the forum
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const posts = profile.posts || [];
  const postCount = profile.stats?.posts ?? posts.length;
  const likesReceived =
    profile.stats?.likesReceived ?? posts.reduce((sum, post) => sum + (post.likeCount || 0), 0);

  return (
    <div className="container-page py-8 sm:py-12">
      <section className="card overflow-hidden">
        <div className="relative h-36 bg-gradient-to-r from-majorelle-600 via-majorelle-700 to-majorelle-900 sm:h-40">
          <ZelligePattern className="text-white/10" />
        </div>

        <div className="relative px-5 pb-6 sm:px-8">
          <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              <ArchFrame
                className="h-36 w-32 shrink-0 drop-shadow-lg sm:h-44 sm:w-36"
                frameClassName="bg-gradient-to-b from-majorelle-400 via-majorelle-600 to-majorelle-900"
              >
                <div className="flex h-full w-full items-end justify-center pb-2">
                  <Avatar user={profile} size="xl" className="!border-[3px] !border-white/80 !ring-0" />
                </div>
              </ArchFrame>

              <div className="min-w-0 pb-1">
                <h1 className="break-words font-display text-3xl text-majorelle-950 sm:text-4xl">
                  {profile.username}
                </h1>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-500">
                  <CalendarDays size={15} className="text-sand-600" />
                  Member since {formatDate(profile.createdAt)}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-majorelle-100 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-majorelle-300 hover:text-majorelle-700"
                    >
                      <Github size={14} />
                      {prettyUrl(profile.githubUrl)}
                    </a>
                  )}
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-majorelle-100 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-majorelle-300 hover:text-majorelle-700"
                    >
                      <Linkedin size={14} />
                      {prettyUrl(profile.linkedinUrl)}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {isOwn && (
              <div className="flex flex-wrap gap-2 sm:pb-1">
                <Link to="/posts/new" className="btn-primary !px-4 !py-2">
                  <Plus size={16} strokeWidth={2.5} />
                  New post
                </Link>
                <button
                  type="button"
                  onClick={() => (editOpen ? setEditOpen(false) : openEditor())}
                  className="btn-secondary !px-4 !py-2"
                >
                  {editOpen ? <X size={16} /> : <Pencil size={16} />}
                  {editOpen ? 'Close' : 'Edit profile'}
                </button>
              </div>
            )}
          </div>

          <p className="mt-5 max-w-2xl whitespace-pre-line text-sm leading-7 text-slate-600">
            {profile.bio || 'This developer has not written a bio yet.'}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-majorelle-100 bg-majorelle-50/50 px-3.5 py-2 text-xs font-semibold text-majorelle-700">
              <Pencil size={14} className="text-majorelle-500" />
              {postCount} {postCount === 1 ? 'post' : 'posts'}
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2 text-xs font-semibold text-sand-800">
              <MessageCircle size={14} className="text-sand-600" />
              {profile.stats?.comments ?? 0} {profile.stats?.comments === 1 ? 'reply' : 'replies'}
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-terracotta-100 bg-terracotta-50 px-3.5 py-2 text-xs font-semibold text-terracotta-700">
              <ThumbsUp size={14} className="text-terracotta-500" />
              {likesReceived} upvotes received
            </span>
          </div>
        </div>
      </section>

      {isOwn && editOpen && (
        <form onSubmit={handleSave} className="card mt-6 p-5 sm:p-7 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl text-majorelle-900">Edit your profile</h2>
              <p className="mt-1 text-sm text-slate-500">
                These details are public to the community. Your email stays private.
              </p>
            </div>
            <button type="button" onClick={() => setEditOpen(false)} className="btn-ghost !px-3 !py-2 text-xs">
              <X size={15} />
              Cancel
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-medium text-terracotta-800"
            >
              {formError}
            </div>
          )}

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-username" className="label">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                value={form.username}
                onChange={handleFormChange('username')}
                className="input"
                maxLength={24}
                required
              />
            </div>
            <div>
              <label htmlFor="profile-avatar" className="label">
                Avatar URL
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={form.avatarUrl}
                onChange={handleFormChange('avatarUrl')}
                placeholder="https://example.com/avatar.jpg"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="profile-github" className="label">
                GitHub URL
              </label>
              <input
                id="profile-github"
                type="url"
                value={form.githubUrl}
                onChange={handleFormChange('githubUrl')}
                placeholder="https://github.com/username"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="profile-linkedin" className="label">
                LinkedIn URL
              </label>
              <input
                id="profile-linkedin"
                type="url"
                value={form.linkedinUrl}
                onChange={handleFormChange('linkedinUrl')}
                placeholder="https://linkedin.com/in/username"
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-bio" className="label">
                  Bio
                </label>
                <span className="text-xs text-slate-400">{form.bio.length}/320</span>
              </div>
              <textarea
                id="profile-bio"
                value={form.bio}
                onChange={handleFormChange('bio')}
                rows={3}
                maxLength={320}
                placeholder="What do you build? Where are you based? What are you learning?"
                className="input resize-y"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-majorelle-50 pt-5">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary min-w-[150px]">
              {saving ? <Spinner size={16} /> : <Save size={16} />}
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>
      )}

      <ZelligeDivider className="my-8" />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Activity</p>
            <h2 className="mt-2 font-display text-2xl text-majorelle-950 sm:text-3xl">
              Discussions by {profile.username}
            </h2>
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            {postCount} {postCount === 1 ? 'thread' : 'threads'}
          </span>
        </div>

        <div className="mt-6">
          {posts.length === 0 ? (
            <EmptyState
              icon={Pencil}
              title="No discussions yet"
              description={
                isOwn
                  ? 'You have not started a thread yet. Share a question, a project or a lesson learned.'
                  : `${profile.username} has not started a discussion yet. Check back soon.`
              }
              action={
                isOwn ? (
                  <Link to="/posts/new" className="btn-primary">
                    <Plus size={16} />
                    Start a discussion
                  </Link>
                ) : (
                  <Link to="/forum" className="btn-secondary">
                    Browse discussions
                  </Link>
                )
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post, index) => (
                  <Reveal key={post.id} delay={Math.min(index, 6) * 60} className="h-full">
                    <PostCard post={post} />
                  </Reveal>
                ))}
              </div>
              {pagination?.hasMore && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="btn-secondary min-w-[180px]"
                  >
                    {loadingMore ? 'Loading…' : 'Load more discussions'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
