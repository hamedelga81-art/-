import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[var(--color-studio)] text-[var(--color-ink-muted)] px-6 text-center"
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
        {fallbackLabel ? (
          <span className="text-xs font-medium text-[var(--color-ink-muted)] line-clamp-2">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  const resolvedSrc =
    src.startsWith('/src/assets/') && import.meta.env.BASE_URL !== '/'
      ? `${import.meta.env.BASE_URL}${src.slice(1)}`
      : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
