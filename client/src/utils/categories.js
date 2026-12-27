import { Briefcase, Code2, MessagesSquare, Rocket, Server } from 'lucide-react';

const CATEGORY_META = {
  frontend: { Icon: Code2, classes: 'bg-majorelle-50 text-majorelle-700 border-majorelle-100' },
  backend: { Icon: Server, classes: 'bg-sand-50 text-sand-800 border-sand-200' },
  'career-jobs': { Icon: Briefcase, classes: 'bg-terracotta-50 text-terracotta-700 border-terracotta-100' },
  'show-your-project': { Icon: Rocket, classes: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  general: { Icon: MessagesSquare, classes: 'bg-majorelle-50 text-majorelle-600 border-majorelle-100' },
};

export function categoryMeta(slug) {
  return CATEGORY_META[slug] || CATEGORY_META.general;
}

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'top', label: 'Most upvoted' },
  { value: 'discussed', label: 'Most commented' },
];
