import { Link } from 'react-router-dom';
import { ArrowBigUp, Clock3, MessageCircle } from 'lucide-react';
import Avatar from './Avatar';
import { categoryMeta } from '../utils/categories';
import { excerpt, readingTime, timeAgo } from '../utils/format';

export default function PostCard({ post }) {
  const { Icon, classes } = categoryMeta(post.category?.slug);

  return (
    <article className="group card relative flex h-full flex-col overflow-hidden p-5 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-majorelle-200 hover:shadow-lift sm:p-6">
      <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-majorelle-500 via-sand-400 to-terracotta-400 transition-transform duration-500 ease-smooth group-hover:scale-x-100" />

      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={`/forum?category=${post.category?.slug}`}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${classes}`}
        >
          <Icon size={13} strokeWidth={2.4} />
          {post.category?.name}
        </Link>
        {post.likedByMe && (
          <span className="rounded-full bg-majorelle-500/10 px-2 py-0.5 text-[11px] font-semibold text-majorelle-700">
            You upvoted
          </span>
        )}
      </div>

      <h3 className="mt-3.5 text-[1.3rem] font-normal leading-snug text-majorelle-950">
        <Link to={`/posts/${post.id}`} className="transition-colors group-hover:text-majorelle-600">
          {post.title}
        </Link>
      </h3>

      <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-6 text-slate-500">
        {excerpt(post.body, 180)}
      </p>

      {post.tags?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.slice(0, 4).map((tag) => (
            <Link key={tag} to={`/forum?search=${encodeURIComponent(tag)}`} className="tag-pill">
              #{tag}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-majorelle-50 pt-4">
        <Link
          to={`/users/${post.author?.id}`}
          className="flex min-w-0 items-center gap-2.5 text-sm"
        >
          <Avatar user={post.author} size="sm" />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-majorelle-900">
              {post.author?.username}
            </span>
            <span className="block text-xs text-slate-400">
              {timeAgo(post.createdAt)} · {readingTime(post.body)} min read
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1" title={`${post.likeCount} upvotes`}>
            <ArrowBigUp size={17} className="text-majorelle-500" />
            {post.likeCount}
          </span>
          <span className="inline-flex items-center gap-1" title={`${post.commentCount} comments`}>
            <MessageCircle size={15} className="text-sand-600" />
            {post.commentCount}
          </span>
        </div>
      </div>
    </article>
  );
}
