import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface DestinationImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function DestinationImage({ src, alt, className = 'w-full h-48 object-cover' }: DestinationImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container to-light-surface-container-highest dark:from-dark-surface-container dark:to-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant px-4 text-center`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-8 h-8 text-light-primary dark:text-dark-primary opacity-80" aria-hidden="true" />
        <span className="font-display text-lg font-semibold text-light-on-surface dark:text-dark-on-surface leading-tight">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
