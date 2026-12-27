import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, ShieldAlert } from 'lucide-react';
import { categoriesApi, postsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostForm from '../components/PostForm';
import ZelligeDivider from '../components/ZelligeDivider';
import { EmptyState, PageLoader } from '../components/Loading';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([postsApi.get(id, controller.signal), categoriesApi.list(controller.signal)])
      .then(([postData, categoriesData]) => {
        setPost(postData.post);
        setCategories(categoriesData.categories);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError({ message: err.message || 'Could not load this discussion.', status: err.status });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const handleSubmit = async (payload) => {
    const data = await postsApi.update(id, payload);
    toast.success('Changes saved.');
    navigate(`/posts/${data.post.id}`);
  };

  if (loading) {
    return (
      <div className="container-page py-14">
        <PageLoader label="Loading your discussion…" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container-page max-w-2xl py-14">
        <EmptyState
          icon={RefreshCw}
          title={error?.status === 404 ? 'Discussion not found' : 'Could not load this discussion'}
          description={error?.message}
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

  if (user && post.author?.id !== user.id) {
    return (
      <div className="container-page max-w-2xl py-14">
        <EmptyState
          icon={ShieldAlert}
          title="You can only edit your own posts"
          description="This discussion belongs to another member of the Casbah."
          action={
            <Link to={`/posts/${post.id}`} className="btn-primary">
              Back to the discussion
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <Link
        to={`/posts/${post.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-majorelle-600 transition hover:text-majorelle-800"
      >
        <ArrowLeft size={16} />
        Back to the discussion
      </Link>

      <div className="mt-5">
        <p className="eyebrow">Edit thread</p>
        <h1 className="mt-3 font-display text-3xl text-majorelle-950 sm:text-[2.5rem] sm:leading-tight">
          Edit your discussion
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Fix a typo, add context or update your project. Your edits are visible right away.
        </p>
      </div>

      <ZelligeDivider className="my-7" />

      <PostForm
        key={post.id}
        categories={categories}
        initialValues={{
          title: post.title,
          body: post.body,
          categoryId: post.category?.id || '',
          tags: post.tags || [],
        }}
        submitLabel="Save changes"
        submittingLabel="Saving…"
        cancelTo={`/posts/${post.id}`}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
