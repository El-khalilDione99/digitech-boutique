type Props = {
  src: string | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
};

/**
 * Photo produit. On utilise <img> plutôt que next/image : les photos viennent
 * de sources variées (Vercel Blob ou liens collés par l'admin) et sont déjà
 * compressées à l'envoi.
 */
export function ProductImage({ src, alt, className = "", eager = false }: Props) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-surface text-sm text-muted ${className}`} aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`bg-surface object-cover ${className}`}
    />
  );
}
