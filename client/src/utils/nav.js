export function isActiveNavLink(to, pathname, search = '') {
  const [path, query] = to.split('?');
  if (pathname !== path) return false;

  const linkParams = new URLSearchParams(query || '');
  const currentParams = new URLSearchParams(search);

  // Bare links (like /forum) are only active when no filters are applied,
  // so category links never double-highlight the Forum tab.
  if ([...linkParams.keys()].length === 0) return [...currentParams.keys()].length === 0;

  return [...linkParams.entries()].every(([key, value]) => currentParams.get(key) === value);
}
