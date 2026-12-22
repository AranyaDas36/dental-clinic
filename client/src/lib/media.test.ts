import { describe, expect, it } from 'vitest';
import { photoSources } from './media';

describe('photoSources', () => {
  it('offers a double-size version for high-density screens', () => {
    const { srcSet } = photoSources('https://res.cloudinary.com/x/image/upload/a.jpg', 500);
    expect(srcSet).toMatch(/w_500\/.* 1x, .*w_1000\/.* 2x$/);
  });

  it('never uses generative upscaling, which alters faces', () => {
    const { src } = photoSources('https://res.cloudinary.com/x/image/upload/a.jpg', 500);
    expect(src).not.toMatch(/upscale|gen_/);
  });

  it('leaves other hosts untouched', () => {
    expect(photoSources('https://example.com/a.jpg', 500)).toEqual({
      src: 'https://example.com/a.jpg',
    });
  });
});
