import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface MenuImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
}

export function MenuImage({ src, alt, title, className = '' }: MenuImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface text-muted p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Coffee className="w-7 h-7 stroke-[1.25] mb-2 text-ink/40" aria-hidden="true" />
        <span className="font-serif text-lg text-ink/70">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
