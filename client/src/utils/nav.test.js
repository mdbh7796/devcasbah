import { describe, expect, it } from 'vitest';
import { isActiveNavLink } from './nav';

describe('isActiveNavLink', () => {
  it('highlights Forum only when no filters are active', () => {
    expect(isActiveNavLink('/forum', '/forum', '')).toBe(true);
    expect(isActiveNavLink('/forum', '/forum', '?category=frontend')).toBe(false);
    expect(isActiveNavLink('/forum', '/forum', '?sort=top')).toBe(false);
  });

  it('highlights Projects when filtering on its category', () => {
    expect(isActiveNavLink('/forum?category=show-your-project', '/forum', '?category=show-your-project')).toBe(true);
    expect(isActiveNavLink('/forum?category=show-your-project', '/forum', '?category=career-jobs')).toBe(false);
    expect(isActiveNavLink('/forum', '/forum', '?category=show-your-project')).toBe(false);
  });

  it('keeps category links active when additional filters are applied', () => {
    expect(
      isActiveNavLink('/forum?category=show-your-project', '/forum', '?category=show-your-project&sort=top')
    ).toBe(true);
  });

  it('ignores query strings on other pages', () => {
    expect(isActiveNavLink('/forum', '/posts/123', '')).toBe(false);
  });
});
