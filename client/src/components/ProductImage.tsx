import { useEffect, useState } from 'react';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  compact?: boolean;
  loading?: 'lazy' | 'eager';
}

/**
 * Renders the real product/category photo and falls back to an honest,
 * branded placeholder if no image exists or loading fails — never swaps in
 * unrelated stock food photos.
 */
export default function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName = '',
  compact = false,
  loading = 'lazy',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-[#f4f4ec] text-[#8c8273] flex flex-col items-center justify-center gap-1.5 select-none p-2 text-center ${fallbackClassName}`}
        role="img"
        aria-label={alt}
      >
        <span
          className={`material-symbols-outlined text-[#6e3418]/45 ${
            compact ? 'text-xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          image_not_supported
        </span>
        {!compact && (
          <span className="text-[10px] font-medium uppercase tracking-wider text-[#7d7567] line-clamp-1">
            Photo Unavailable
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setHasError(true)}
    />
  );
}
