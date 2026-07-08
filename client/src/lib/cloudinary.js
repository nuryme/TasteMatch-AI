// Cloudinary on-the-fly transform: auto format (webp/avif), auto quality, resize to w px.
export function cld(url, w) {
  if (!url?.includes('/upload/')) return url // local fallback images untouched
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`)
}
