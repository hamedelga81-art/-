import defaultLogoUrl from '../assets/images/kenan_store_logo_1797756157014.jpg';

interface BrandLogoProps {
  logoUrl?: string;
  storeName: string;
  sizeClass?: string;
}

export function BrandLogo({
  logoUrl,
  storeName,
  sizeClass = 'w-8 h-8 rounded-lg',
}: BrandLogoProps) {
  const src = logoUrl && logoUrl.trim().length > 0 ? logoUrl : defaultLogoUrl;
  return (
    <img
      src={src}
      alt={`شعار ${storeName}`}
      referrerPolicy="no-referrer"
      className={`${sizeClass} object-cover shrink-0 border border-[var(--color-border-subtle)]/60`}
    />
  );
}
