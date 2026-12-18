import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { thumb } from '../../data/images';

interface Props {
  src: string;
  alt: string;
  width?: number;
  className?: string;
  eager?: boolean;
}

/** Photo with shimmer placeholder, fade-in and a graceful offline fallback. */
export function ProductImage({ src, alt, width = 480, className = '', eager = false }: Props) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
      {state === 'loading' && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-card to-surface" />}
      {state === 'error' ? (
        <div className="absolute inset-0 grid place-items-center text-white/25">
          <ImageOff className="h-7 w-7" />
        </div>
      ) : (
        <img
          src={thumb(src, width)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={`h-full w-full object-cover transition duration-700 ${state === 'ok' ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
        />
      )}
    </div>
  );
}
