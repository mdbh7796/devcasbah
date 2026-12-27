export function timeAgo(value) {
  const date = value instanceof Date ? value : new Date(value);
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));

  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ];

  for (const [unit, secondsInUnit] of units) {
    if (seconds >= secondsInUnit || unit === 'second') {
      const amount = Math.floor(seconds / secondsInUnit);
      return `${amount} ${unit}${amount === 1 ? '' : 's'} ago`;
    }
  }
  return 'just now';
}

export function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function stripMarkdown(text = '') {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^[#>\-*+]+\s*/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerpt(text = '', max = 190) {
  const plain = stripMarkdown(text);
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max).trimEnd()}…`;
}

export function initials(username = '?') {
  const clean = username.replace(/[^a-zA-Z0-9]/g, '');
  return (clean.slice(0, 2) || '?').toUpperCase();
}

export function readingTime(text = '') {
  const words = stripMarkdown(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const AVATAR_GRADIENTS = [
  'from-majorelle-500 to-majorelle-800',
  'from-terracotta-400 to-terracotta-700',
  'from-sand-500 to-terracotta-600',
  'from-majorelle-400 to-sand-500',
  'from-majorelle-600 to-terracotta-500',
  'from-sand-600 to-majorelle-700',
];

export function avatarGradient(username = '') {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash * 31 + username.charCodeAt(i)) % 997;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}
