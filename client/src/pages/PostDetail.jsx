import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowBigUp,
  ArrowLeft,
  Clock3,
  LogIn,
  MessageCircle,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { commentsApi, postsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Markdown from '../components/Markdown';
import { EmptyState, PageLoader } from '../components/Loading';
import ZelligeDivider from '../components/ZelligeDivider';
import { categoryMeta } from '../utils/categories';
import { readingTime, timeAgo } from '../utils/format';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const toast = useToast();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [likingPost, setLikingPost] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likingComments, setLikingComments] = useState({});
  const [deletingComments, setDeletingComments] = useState({});
  const [confirmingCommentId, setConfirmingCommentId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setPost(null);
    setConfirmingDelete(false);
    setConfirmingCommentId(null);

    postsApi
      .get(id, controller.signal)
      .then((data) => setPost(data.post))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError({ message: err.message || 'Could not load this discussion.', status: err.status });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const requireLogin = (message) => {
    toast.info(message);
    navigate('/login', { state: { from: location.pathname } });
  };

  const handleTogglePostLike = async () => {
    if (!user) return requireLogin('Sign in to upvote discussions.');
    if (!post || likingPost) return undefined;

    const previous = post;
    const nextLiked = !post.likedByMe;
    setLikingPost(true);
    setPost({
      ...post,
      likedByMe: nextLiked,
      likeCount: Math.max(0, post.likeCount + (nextLiked ? 1 : -1)),
    });

    try {
      const result = await postsApi.toggleLike(post.id);
      setPost((current) =>
        current
          ? { ...current, likedByMe: result.liked, likeCount: result.likeCount }
          : current
      );
    } catch (err) {
      setPost(previous);
      toast.error(err.message || 'Could not update your upvote.');
    } finally {
      setLikingPost(false);
    }
    return undefined;
  };

  const handleDeletePost = async () => {
    setDeletingPost(true);
    try {
      await postsApi.remove(post.id);
      toast.success('Discussion deleted.');
      navigate('/forum');
    } catch (err) {
      toast.error(err.message || 'Could not delete the discussion.');
      setDeletingPost(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    const body = commentText.trim();
    if (!body) return;
    if (!user) return requireLogin('Sign in to join the conversation.');

    setSubmittingComment(true);
    try {
      const data = await postsApi.addComment(post.id, { body });
      setPost((current) =>
        current
          ? {
              ...current,
              comments: [...current.comments, data.comment],
              commentCount: current.commentCount + 1,
            }
          : current
      );
      setCommentText('');
      toast.success('Reply posted.');
    } catch (err) {
      toast.error(err.message || 'Could not post your reply.');
    } finally {
      setSubmittingComment(false);
    }
    return undefined;
  };

  const handleToggleCommentLike = async (commentId) => {
    if (!user) return requireLogin('Sign in to upvote replies.');
    if (likingComments[commentId]) return undefined;

    const target = post.comments.find((comment) => comment.id === commentId);
    if (!target) return undefined;

    const previous = post.comments;
    const nextLiked = !target.likedByMe;
    setLikingComments((current) => ({ ...current, [commentId]: true }));
    setPost((current) =>
      current
        ? {
            ...current,
            comments: current.comments.map((comment) =>
              comment.id === commentId
                ? {
                    ...comment,
                    likedByMe: nextLiked,
                    likeCount: Math.max(0, comment.likeCount + (nextLiked ? 1 : -1)),
                  }
                : comment
            ),
          }
        : current
    );

    try {
      const result = await commentsApi.toggleLike(commentId);
      setPost((current) =>
        current
          ? {
              ...current,
              comments: current.comments.map((comment) =>
                comment.id === commentId
                  ? { ...comment, likedByMe: result.liked, likeCount: result.likeCount }
                  : comment
              ),
            }
          : current
      );
    } catch (err) {
      setPost((current) => (current ? { ...current, comments: previous } : current));
      toast.error(err.message || 'Could not update your upvote.');
    } finally {
      setLikingComments((current) => ({ ...current, [commentId]: false }));
    }
    return undefined;
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingComments[commentId]) return;

    setDeletingComments((current) => ({ ...current, [commentId]: true }));
    try {
      await commentsApi.remove(commentId);
      setPost((current) =>
        current
          ? {
              ...current,
              comments: current.comments.filter((comment) => comment.id !== commentId),
              commentCount: Math.max(0, current.commentCount - 1),
            }
          : current
      );
      setConfirmingCommentId((current) => (current === commentId ? null : current));
      toast.success('Reply deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete the reply.');
    } finally {
      setDeletingComments((current) => ({ ...current, [commentId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12">
        <PageLoader label="Opening the discussion…" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container-page max-w-2xl py-14">
        <EmptyState
          icon={RefreshCw}
          title={error?.status === 404 ? 'Discussion not found' : 'Could not load this discussion'}
          description={
            error?.status === 404
              ? 'It may have been deleted by its author, or the link might be wrong.'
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
                <ArrowLeft size={16} />
                Back to the forum
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const isOwner = user && post.author?.id === user.id;
  const { Icon, classes } = categoryMeta(post.category?.slug);
  const isEdited =
    post.updatedAt && new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 60000;
  const comments = post.comments || [];

  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        to="/forum"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-majorelle-600 transition hover:text-majorelle-800"
      >
        <ArrowLeft size={16} />
        Back to discussions
      </Link>

      <article className="card mt-5 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-majorelle-500 via-sand-400 to-terracotta-400" />
        <div className="p-5 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/forum?category=${post.category?.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 ${classes}`}
            >
              <Icon size={14} strokeWidth={2.4} />
              {post.category?.name}
            </Link>

            {isOwner && (
              <div className="flex flex-wrap items-center gap-2">
                {confirmingDelete ? (
                  <>
                    <span className="text-xs font-medium text-slate-500">Delete for good?</span>
                    <button
                      type="button"
                      onClick={handleDeletePost}
                      disabled={deletingPost}
                      className="btn-danger !px-3 !py-1.5 text-xs"
                    >
                      {deletingPost ? 'Deleting…' : 'Yes, delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="btn-ghost !px-3 !py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <Link to={`/posts/${post.id}/edit`} className="btn-secondary !px-3 !py-1.5 text-xs">
                      <Pencil size={14} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(true)}
                      className="btn-ghost !px-3 !py-1.5 text-xs text-terracotta-600 hover:bg-terracotta-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl leading-tight text-majorelle-950 sm:text-[2.5rem]">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-majorelle-50 pb-6">
            <Link to={`/users/${post.author?.id}`} className="group flex items-center gap-3">
              <Avatar user={post.author} size="md" />
              <span>
                <span className="block text-sm font-semibold text-majorelle-900 transition-colors group-hover:text-majorelle-600">
                  {post.author?.username}
                </span>
                <span className="block text-xs text-slate-500">
                  {timeAgo(post.createdAt)}
                  {isEdited ? ' · edited' : ''}
                </span>
              </span>
            </Link>
            <span className="hidden h-8 w-px bg-majorelle-100 sm:block" />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock3 size={14} className="text-sand-600" />
              {readingTime(post.body)} min read
            </span>
          </div>

          <Markdown className="mt-7">{post.body}</Markdown>

          {post.tags?.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <Link key={tag} to={`/forum?tag=${encodeURIComponent(tag)}`} className="tag-pill">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-majorelle-50 pt-6">
            <button
              type="button"
              onClick={handleTogglePostLike}
              aria-pressed={post.likedByMe}
              className={`inline-flex items-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-semibold transition-all duration-200 ease-smooth active:scale-95 ${
                post.likedByMe
                  ? 'border-majorelle-500 bg-majorelle-500 text-white shadow-card'
                  : 'border-majorelle-100 bg-majorelle-50/60 text-majorelle-700 hover:-translate-y-0.5 hover:border-majorelle-300 hover:bg-majorelle-50'
              }`}
            >
              <ArrowBigUp size={20} strokeWidth={2.4} className={post.likedByMe ? 'fill-white' : ''} />
              {post.likedByMe ? 'Upvoted' : 'Upvote'}
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  post.likedByMe ? 'bg-white/20' : 'bg-white text-majorelle-700'
                }`}
              >
                {post.likeCount}
              </span>
            </button>

            <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
              <MessageCircle size={17} className="text-sand-600" />
              {post.commentCount} {post.commentCount === 1 ? 'reply' : 'replies'}
            </span>
          </div>
        </div>
      </article>

      <ZelligeDivider className="my-8" />

      {/* Comments */}
      <section className="mx-auto max-w-3xl" aria-labelledby="conversation-heading">
        <div className="flex items-center gap-3">
          <h2 id="conversation-heading" className="font-display text-2xl text-majorelle-950 sm:text-3xl">
            The conversation
          </h2>
          <span className="rounded-full bg-majorelle-50 px-2.5 py-1 text-xs font-bold text-majorelle-700">
            {comments.length}
          </span>
        </div>

        {user ? (
          <form onSubmit={handleAddComment} className="card mt-5 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Avatar user={user} size="sm" className="mt-1 hidden sm:inline-grid" />
              <div className="flex-1">
                <label htmlFor="comment-body" className="sr-only">
                  Write a reply
                </label>
                <textarea
                  id="comment-body"
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  rows={3}
                  maxLength={2000}
                  placeholder="Share your thoughts, answer the question, or ask for more context…"
                  className="input resize-y"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">{commentText.length}/2000</span>
                  <button
                    type="submit"
                    disabled={submittingComment || !commentText.trim()}
                    className="btn-primary !px-4 !py-2"
                  >
                    <Send size={15} />
                    {submittingComment ? 'Posting…' : 'Post reply'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="card mt-5 flex flex-wrap items-center justify-between gap-4 border-dashed p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-majorelle-50 text-majorelle-600">
                <LogIn size={19} />
              </span>
              <div>
                <p className="text-sm font-semibold text-majorelle-900">Join the conversation</p>
                <p className="text-xs text-slate-500">Sign in to reply and upvote helpful answers.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="btn-secondary !px-3.5 !py-2 text-xs"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                state={{ from: location.pathname }}
                className="btn-primary !px-3.5 !py-2 text-xs"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {comments.length === 0 ? (
            <div className="card border-dashed px-6 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-sand-50 text-sand-700">
                <MessageCircle size={22} />
              </span>
              <h3 className="mt-3 text-lg text-majorelle-900">No replies yet</h3>
              <p className="mt-1 text-sm text-slate-500">
                Be the first to share your thoughts on this discussion.
              </p>
            </div>
          ) : (
            comments.map((comment) => {
              const commentOwner = user && comment.author?.id === user.id;
              return (
                <article key={comment.id} className="card p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <Link to={`/users/${comment.author?.id}`} className="shrink-0">
                      <Avatar user={comment.author} size="sm" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <Link
                            to={`/users/${comment.author?.id}`}
                            className="text-sm font-semibold text-majorelle-900 hover:text-majorelle-600"
                          >
                            {comment.author?.username}
                          </Link>
                          <span className="text-xs text-slate-400">{timeAgo(comment.createdAt)}</span>
                        </div>
                        {commentOwner &&
                          (confirmingCommentId === comment.id ? (
                            <span className="inline-flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-medium text-slate-500">Delete reply?</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment.id)}
                                disabled={deletingComments[comment.id]}
                                className="rounded-lg bg-terracotta-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-terracotta-700 disabled:opacity-50"
                              >
                                {deletingComments[comment.id] ? 'Deleting…' : 'Yes, delete'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingCommentId(null)}
                                disabled={deletingComments[comment.id]}
                                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmingCommentId(comment.id)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-terracotta-50 hover:text-terracotta-600"
                              aria-label="Delete your reply"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          ))}
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                        {comment.body}
                      </p>
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => handleToggleCommentLike(comment.id)}
                          aria-pressed={comment.likedByMe}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                            comment.likedByMe
                              ? 'border-majorelle-200 bg-majorelle-50 text-majorelle-700'
                              : 'border-transparent bg-slate-50 text-slate-500 hover:border-majorelle-100 hover:bg-majorelle-50 hover:text-majorelle-700'
                          }`}
                        >
                          <ArrowBigUp
                            size={15}
                            strokeWidth={2.4}
                            className={comment.likedByMe ? 'fill-majorelle-500 text-majorelle-500' : ''}
                          />
                          {comment.likeCount > 0 ? comment.likeCount : 'Helpful'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
