import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ImageWithFallback from '../ui/ImageWithFallback.svelte';

describe('ImageWithFallback', () => {
  it('shows the image', () => {
    render(ImageWithFallback, { props: { src: 'spin.svg', alt: 'Spin', fallbackText: 'Spin' } });
    expect(screen.getByRole('img', { name: 'Spin' })).toHaveAttribute('src', 'spin.svg');
  });

  it('shows the fallback text when the image cannot be loaded', async () => {
    render(ImageWithFallback, { props: { src: 'broken.png', alt: 'Spin', fallbackText: 'Spin' } });

    await fireEvent.error(screen.getByRole('img'));

    const fallback = screen.getByRole('img', { name: 'Spin' });
    expect(fallback.tagName).toBe('SPAN');
    expect(fallback).toHaveTextContent('Spin');
  });
});
