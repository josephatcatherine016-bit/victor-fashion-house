import React, { useState } from 'react';
import { isSafeUrl } from '../lib/defaults';
import { EditorialVisual } from './EditorialVisual';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  category?: string;
  fallbackTitle?: string;
  className?: string;
}

export function SafeImage({
  src,
  alt,
  category = 'Bespoke Tailoring',
  fallbackTitle,
  className = 'w-full h-full object-cover object-top',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || !isSafeUrl(src) || failed) {
    return (
      <EditorialVisual
        title={fallbackTitle || alt}
        category={category}
        className="w-full h-full"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
