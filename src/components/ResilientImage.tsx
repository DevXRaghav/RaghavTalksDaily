import { useState } from 'react';
import { Play } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'RAGHAV TALKS DAILY',
  priority = false,
  width,
  height,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#CCFF00] text-[#0A0A0A] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 bg-[#0A0A0A] text-[#CCFF00] flex items-center justify-center mb-3 border-2 border-[#0A0A0A]">
          <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
        </div>
        <span className="font-display font-extrabold text-sm uppercase tracking-tight max-w-[200px] leading-tight">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
