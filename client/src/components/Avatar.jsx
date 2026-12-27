import { useState } from 'react';
import { avatarGradient, initials } from '../utils/format';

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-28 w-28 text-3xl',
};

export default function Avatar({ user, size = 'md', className = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const username = user?.username || '?';
  const sizeClass = SIZES[size] || SIZES.md;

  if (user?.avatarUrl && failedUrl !== user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={`${username}'s avatar`}
        onError={() => setFailedUrl(user.avatarUrl)}
        className={`${sizeClass} shrink-0 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-majorelle-100 ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={`${username}'s avatar`}
      className={`${sizeClass} inline-grid shrink-0 place-items-center rounded-full border-2 border-white bg-gradient-to-br ${avatarGradient(
        username
      )} font-bold tracking-wide text-white shadow-sm ring-1 ring-majorelle-100 ${className}`}
    >
      {initials(username)}
    </span>
  );
}
