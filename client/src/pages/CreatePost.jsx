import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { categoriesApi, postsApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import PostForm from '../components/PostForm';
import ZelligeDivider from '../components/ZelligeDivider';
import { EmptyState, PageLoader } from '../components/Loading';

export default function CreatePost() {
  const navigate = useNavigate();
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    categoriesApi
      .list(controller.signal)
      .then((data) => setCategories(data.categories))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Could not load categories.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const handleSubmit = async (payload) => {
    const data = await postsApi.create(payload);
    toast.success('Your discussion is live!');
    navigate(`/posts/${data.post.id}`);
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <Link
        to="/forum"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-majorelle-600 transition hover:text-majorelle-800"
      >
        <ArrowLeft size={16} />
        Back to discussions
      </Link>

      <div className="mt-5">
        <p className="eyebrow">New thread</p>
        <h1 className="mt-3 font-display text-3xl text-majorelle-950 sm:text-[2.5rem] sm:leading-tight">
          Start a discussion
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          Ask a question, share what you are building, post a role or tell a story. Write in English,
          French or Darija — whatever feels natural.
        </p>
      </div>

      <ZelligeDivider className="my-7" />

      {loading ? (
        <PageLoader label="Preparing the editor…" />
      ) : error ? (
        <EmptyState
          icon={RefreshCw}
          title="Could not prepare the editor"
          description={error}
          action={
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-primary">
              <RefreshCw size={16} />
              Try again
            </button>
          }
        />
      ) : (
        <PostForm categories={categories} submitLabel="Publish discussion" cancelTo="/forum" onSubmit={handleSubmit} />
      )}
    </div>
  );
}
