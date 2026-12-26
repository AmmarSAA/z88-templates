import { useState } from 'react';

interface ImgProps {
  /** Tried in order; the next one is used when a picture fails to load. */
  sources: string[];
  alt: string;
  className?: string;
  /** Shown when no source loads. */
  fallback?: React.ReactNode;
  loading?: 'lazy' | 'eager';
}

export function Img({ sources, alt, className, fallback = null, loading = 'lazy' }: ImgProps) {
  const list = sources.filter(Boolean);
  const [i, setI] = useState(0);
  if (i >= list.length) return <>{fallback}</>;
  return (
    <img
      src={list[i]}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => setI((n) => n + 1)}
    />
  );
}
