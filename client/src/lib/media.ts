/** Ask Cloudinary for a resized, modern-format image. Other hosts are left untouched. */
export function optimizedImageUrl(url: string, width: number): string {
  const marker = '/image/upload/';
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(marker)) return url;
  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
}

/**
 * Corrects lighting and restores edge sharpness. Deliberately avoids Cloudinary's AI upscaling
 * (`e_upscale`), which invents detail and visibly changes people's faces in small photos.
 */
const PHOTO_CLEANUP = 'e_improve:indoor:50/e_sharpen:60';

function photoUrl(url: string, width: number): string {
  const marker = '/image/upload/';
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(marker)) return url;
  return url.replace(marker, `${marker}c_limit,w_${width}/${PHOTO_CLEANUP}/f_auto,q_auto:good/`);
}

/** Image attributes for a clinic photo, with a double-size version for high-density screens. */
export function photoSources(url: string, width: number): { src: string; srcSet?: string } {
  const src = photoUrl(url, width);
  if (src === url) return { src };
  return { src, srcSet: `${src} 1x, ${photoUrl(url, width * 2)} 2x` };
}
