import { LoaderCircle } from 'lucide-react';

export function Spinner({ size = 18, className = '' }) {
  return <LoaderCircle size={size} className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-majorelle-600">
      <div className="relative grid h-14 w-14 place-items-center">
        <span className="absolute inset-0 animate-spin rounded-2xl border-2 border-dashed border-majorelle-300 [animation-duration:3s]" />
        <span className="h-5 w-5 rotate-45 rounded-sm bg-gradient-to-br from-majorelle-500 to-sand-500" />
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="card p-5">
      <div className="skeleton h-5 w-24 rounded-full" />
      <div className="skeleton mt-4 h-6 w-4/5" />
      <div className="skeleton mt-2.5 h-4 w-full" />
      <div className="skeleton mt-2 h-4 w-2/3" />
      <div className="mt-5 flex items-center gap-3">
        <div className="skeleton h-9 w-9 rounded-full" />
        <div className="skeleton h-4 w-28" />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-majorelle-50 text-majorelle-500">
          <Icon size={26} />
        </span>
      )}
      <h3 className="text-xl text-majorelle-900">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
