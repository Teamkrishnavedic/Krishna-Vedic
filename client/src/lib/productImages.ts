/**
 * Shared image URL normalization & resolution utilities.
 * Keeps real product/category photography as-is and avoids substituting
 * unrelated stock photos when an asset is missing or fails to load.
 */

export function normalizeImageUrl(raw: unknown): string | null {
  let candidate: unknown = raw;
  if (candidate && typeof candidate === 'object' && 'url' in candidate) {
    candidate = (candidate as { url?: unknown }).url;
  }

  if (typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;

  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }

  return null;
}

export function resolveImageUrl(imagesOrItem: any): string | null {
  if (!imagesOrItem) return null;

  if (Array.isArray(imagesOrItem)) {
    for (const entry of imagesOrItem) {
      const normalized = normalizeImageUrl(entry);
      if (normalized) return normalized;
    }
    return null;
  }

  if (typeof imagesOrItem === 'object') {
    if ('imageUrl' in imagesOrItem) {
      const direct = normalizeImageUrl(imagesOrItem.imageUrl);
      if (direct) return direct;
    }
    if ('images' in imagesOrItem) {
      return resolveImageUrl(imagesOrItem.images);
    }
  }

  return normalizeImageUrl(imagesOrItem);
}

export function resolveImageList(images: unknown): string[] {
  if (!Array.isArray(images)) return [];
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const img of images) {
    const url = normalizeImageUrl(img);
    if (url && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }

  return urls;
}

export function resolveCategoryImage(category: any): string | null {
  if (!category) return null;
  const customUrl = normalizeImageUrl(category.imageUrl);
  const previewUrl =
    normalizeImageUrl(category.previewImageUrl) ||
    normalizeImageUrl(category.products?.[0]?.images?.[0]);

  if (customUrl && !customUrl.includes('images.unsplash.com')) {
    return customUrl;
  }

  return previewUrl || customUrl || null;
}
