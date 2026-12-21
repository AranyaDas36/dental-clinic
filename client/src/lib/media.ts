/** Ask Cloudinary for a resized, modern-format image. Other hosts are left untouched. */
export function optimizedImageUrl(url: string, width: number): string {
  const marker = '/image/upload/';
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(marker)) return url;
  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
}
