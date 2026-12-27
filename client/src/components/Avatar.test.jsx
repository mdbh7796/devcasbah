// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Avatar from './Avatar';

afterEach(cleanup);

describe('Avatar', () => {
  it('falls back to initials when the image fails to load and recovers when the URL changes', () => {
    const { rerender } = render(<Avatar user={{ username: 'salma', avatarUrl: 'https://example.com/broken.png' }} />);

    const image = screen.getByRole('img', { name: "salma's avatar" });
    fireEvent.error(image);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('SA')).toBeInTheDocument();

    rerender(<Avatar user={{ username: 'salma', avatarUrl: 'https://example.com/fixed.png' }} />);
    expect(screen.getByRole('img', { name: "salma's avatar" })).toHaveAttribute(
      'src',
      'https://example.com/fixed.png'
    );
  });
});
