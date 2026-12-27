// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Reveal from './Reveal';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Reveal', () => {
  it('shows content immediately when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<Reveal>Hello Casbah</Reveal>);

    const wrapper = screen.getByText('Hello Casbah').closest('.reveal');
    expect(wrapper).toHaveClass('is-visible');
  });

  it('shows content immediately when already inside the viewport', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      }
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 300,
      left: 0,
      right: 300,
      width: 300,
      height: 200,
      x: 0,
      y: 100,
      toJSON: () => {},
    });

    render(<Reveal>Visible section</Reveal>);
    const wrapper = screen.getByText('Visible section').closest('.reveal');
    expect(wrapper).toHaveClass('is-visible');
  });

  it('reveals below-the-fold content when the observer reports it intersecting', () => {
    let trigger;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback) {
          trigger = callback;
        }
        observe() {}
        disconnect() {
          disconnect();
        }
      }
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 2000,
      bottom: 2200,
      left: 0,
      right: 300,
      width: 300,
      height: 200,
      x: 0,
      y: 2000,
      toJSON: () => {},
    });

    render(<Reveal>Bottom call to action</Reveal>);
    const wrapper = screen.getByText('Bottom call to action').closest('.reveal');
    expect(wrapper).not.toHaveClass('is-visible');

    act(() => trigger([{ isIntersecting: true }]));
    expect(wrapper).toHaveClass('is-visible');
    expect(disconnect).toHaveBeenCalled();
  });
});
