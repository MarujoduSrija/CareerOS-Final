import {useState} from 'react';
import {ImageOff} from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accent?: 'blue' | 'purple' | 'cyan';
  priority?: boolean;
}

const FALLBACK_GRADIENTS: Record<'blue' | 'purple' | 'cyan', string> = {
  blue: 'from-slate-950 via-blue-950/70 to-slate-900',
  purple: 'from-slate-950 via-purple-950/70 to-slate-900',
  cyan: 'from-slate-950 via-cyan-950/70 to-slate-900',
};

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  accent = 'cyan',
  priority = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${FALLBACK_GRADIENTS[accent]} p-6 text-center ${className}`}
      >
        <ImageOff className="mb-3 h-7 w-7 text-slate-400" aria-hidden="true" />
        <p className="font-display text-sm font-semibold text-slate-200">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
