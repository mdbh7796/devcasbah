import { describe, expect, it } from 'vitest';
import { excerpt, readingTime, stripMarkdown } from './format';

describe('stripMarkdown', () => {
  it('removes headings, emphasis, links and code fences', () => {
    const input = '# Title\n\nSome **bold** and [a link](https://example.com).\n\n```js\nconst x = 1;\n```';
    expect(stripMarkdown(input)).toBe('Title Some bold and a link.');
  });
});

describe('excerpt', () => {
  it('shortens long text and appends an ellipsis', () => {
    const result = excerpt('word '.repeat(40), 20);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(21);
  });

  it('leaves short text untouched', () => {
    expect(excerpt('Hello **Casbah**')).toBe('Hello Casbah');
  });
});

describe('readingTime', () => {
  it('never returns less than one minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('short post')).toBe(1);
  });

  it('rounds up based on 200 words per minute', () => {
    expect(readingTime(Array.from({ length: 600 }, () => 'word').join(' '))).toBe(3);
  });
});
