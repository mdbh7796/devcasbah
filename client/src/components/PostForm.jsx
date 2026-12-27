import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Lightbulb, PenLine, Send, Tags } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Markdown from './Markdown';
import { Spinner } from './Loading';

const EMPTY_VALUES = { title: '', body: '', categoryId: '', tags: [] };

export default function PostForm({
  initialValues = EMPTY_VALUES,
  categories = [],
  submitLabel = 'Publish discussion',
  submittingLabel = 'Publishing…',
  cancelTo = '/forum',
  onSubmit,
}) {
  const toast = useToast();
  const [title, setTitle] = useState(initialValues.title || '');
  const [body, setBody] = useState(initialValues.body || '');
  const [categoryId, setCategoryId] = useState(initialValues.categoryId || '');
  const [tagsInput, setTagsInput] = useState((initialValues.tags || []).join(', '));
  const [tab, setTab] = useState('write');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const parsedTags = useMemo(
    () =>
      [
        ...new Set(
          tagsInput
            .split(',')
            .map((tag) => tag.trim().toLowerCase().replace(/^#/, ''))
            .filter(Boolean)
        ),
      ].slice(0, 6),
    [tagsInput]
  );

  const validate = () => {
    const nextErrors = {};
    if (title.trim().length < 5) nextErrors.title = 'Title must be at least 5 characters.';
    if (title.trim().length > 140) nextErrors.title = 'Title must be 140 characters or fewer.';
    if (!categoryId) nextErrors.categoryId = 'Please choose a category.';
    if (body.trim().length < 10) nextErrors.body = 'Body must be at least 10 characters.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        categoryId,
        tags: parsedTags,
      });
    } catch (err) {
      const message = err.message || 'Could not save your discussion.';
      setSubmitError(message);
      toast.error(message);
      if (err.errors?.length) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setErrors((current) => ({ ...current, ...mapped }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <form onSubmit={handleSubmit} noValidate className="card p-5 sm:p-7">
        {submitError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-medium text-terracotta-800"
          >
            {submitError}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="post-title" className="label">
              Title
            </label>
            <span className="text-xs text-slate-400">{title.length}/140</span>
          </div>
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={140}
            placeholder="A clear, specific title — e.g. How do you structure Express + Prisma projects?"
            className={`input ${errors.title ? '!border-terracotta-400 !ring-terracotta-100' : ''}`}
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.title}</p>}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="post-category" className="label">
              Category
            </label>
            <select
              id="post-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className={`input ${errors.categoryId ? '!border-terracotta-400' : ''}`}
              aria-invalid={Boolean(errors.categoryId)}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.categoryId}</p>
            )}
          </div>

          <div>
            <label htmlFor="post-tags" className="label">
              Tags <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="post-tags"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="react, career, casablanca"
              className="input"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              {parsedTags.length > 0 ? (
                <span className="flex flex-wrap gap-1">
                  {parsedTags.map((tag) => (
                    <span key={tag} className="rounded bg-majorelle-50 px-1.5 py-0.5 font-medium text-majorelle-700">
                      #{tag}
                    </span>
                  ))}
                </span>
              ) : (
                'Comma separated, up to 6 tags.'
              )}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="label !mb-0">Body</span>
            <div className="inline-flex rounded-lg bg-majorelle-50 p-1" role="tablist" aria-label="Editor mode">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'write'}
                onClick={() => setTab('write')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'write' ? 'bg-white text-majorelle-700 shadow-sm' : 'text-slate-500 hover:text-majorelle-700'
                }`}
              >
                <PenLine size={13} />
                Write
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'preview'}
                onClick={() => setTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'preview' ? 'bg-white text-majorelle-700 shadow-sm' : 'text-slate-500 hover:text-majorelle-700'
                }`}
              >
                <Eye size={13} />
                Preview
              </button>
            </div>
          </div>

          {tab === 'write' ? (
            <>
              <label htmlFor="post-body" className="sr-only">
                Body (Markdown supported)
              </label>
              <textarea
                id="post-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={15}
                placeholder={'Write your question, story or project update…\n\nMarkdown is supported: **bold**, lists, `code`, > quotes and code blocks.'}
                className={`input resize-y font-mono text-[13.5px] leading-6 ${
                  errors.body ? '!border-terracotta-400 !ring-terracotta-100' : ''
                }`}
                aria-invalid={Boolean(errors.body)}
              />
            </>
          ) : (
            <div className="min-h-[372px] rounded-xl border border-majorelle-100 bg-paper/60 p-4 sm:p-5">
              {body.trim() ? (
                <Markdown>{body}</Markdown>
              ) : (
                <p className="text-sm italic text-slate-400">Nothing to preview yet — start writing.</p>
              )}
            </div>
          )}
          {errors.body && <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.body}</p>}
          <p className="mt-2 text-xs text-slate-400">
            Markdown supported: **bold**, *italic*, lists, links, `code` and fenced code blocks.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-majorelle-50 pt-6">
          <Link to={cancelTo} className="btn-ghost">
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className="btn-primary min-w-[170px]">
            {submitting ? <Spinner size={16} /> : <Send size={16} />}
            {submitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </form>

      <aside className="space-y-5">
        <div className="card p-5">
          <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-sand-50 text-sand-700">
            <Lightbulb size={19} />
          </span>
          <h2 className="mt-4 text-xl text-majorelle-900">Tips for a great post</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-500">
            <li className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
              Lead with the question or the point.
            </li>
            <li className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
              Share what you already tried, and what happened.
            </li>
            <li className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
              Add stack versions when asking about a bug.
            </li>
            <li className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-sand-500" />
              Format code with triple backticks for readability.
            </li>
          </ul>
        </div>

        <div className="card p-5">
          <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-majorelle-50 text-majorelle-600">
            <Tags size={19} />
          </span>
          <h2 className="mt-4 text-xl text-majorelle-900">Choosing tags</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Tags help people find your thread. Use lowercase keywords like <code className="rounded bg-majorelle-50 px-1 text-majorelle-700">react</code>,{' '}
            <code className="rounded bg-majorelle-50 px-1 text-majorelle-700">prisma</code> or{' '}
            <code className="rounded bg-majorelle-50 px-1 text-majorelle-700">remote</code>.
          </p>
        </div>
      </aside>
    </div>
  );
}
