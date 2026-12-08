import type { SyntheticEvent } from 'react';

const FALLBACK_PRODUCT_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f1f5f9"/><rect x="220" y="130" width="200" height="150" rx="12" fill="none" stroke="#94a3b8" stroke-width="12"/><circle cx="275" cy="180" r="15" fill="#94a3b8"/><path d="m235 260 65-65 42 42 27-27 36 50" fill="none" stroke="#94a3b8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><text x="320" y="340" text-anchor="middle" fill="#64748b" font-family="Arial,sans-serif" font-size="24">Image unavailable</text></svg>'
)}`;

export const handleProductImageError = (event: SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (image.src !== FALLBACK_PRODUCT_IMAGE) {
    image.src = FALLBACK_PRODUCT_IMAGE;
  }
};
