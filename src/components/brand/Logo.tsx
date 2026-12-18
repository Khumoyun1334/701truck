import { useState } from 'react';
import { restaurant } from '../../config/restaurant';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

const sizes = {
  sm: { badge: 'h-9 w-9 text-[13px] rounded-[11px]', word: 'text-[15px]', tag: 'text-[9px]' },
  md: { badge: 'h-11 w-11 text-[15px] rounded-[13px]', word: 'text-lg', tag: 'text-[10px]' },
  lg: { badge: 'h-16 w-16 text-2xl rounded-[18px]', word: 'text-3xl', tag: 'text-xs' },
  xl: { badge: 'h-24 w-24 text-4xl rounded-[26px]', word: 'text-5xl', tag: 'text-sm' },
};

/** The official logo already contains "701 TRUCK", so the image is shown a little larger than the vector badge. */
const imageSizes = {
  sm: 'h-11 w-11 rounded-[12px]',
  md: 'h-14 w-14 rounded-[16px]',
  lg: 'h-28 w-28 rounded-[28px]',
  xl: 'h-36 w-36 rounded-[34px]',
};

/**
 * 701 TRUCK wordmark. If `restaurant.logoUrl` is set (official logo in /public/brand),
 * that image is used instead of the vector wordmark.
 */
export function Logo({ size = 'md', showTagline = true, className = '' }: LogoProps) {
  const s = sizes[size];
  const [imgFailed, setImgFailed] = useState(false);
  if (restaurant.logoUrl && !imgFailed) {
    const stacked = size === 'lg' || size === 'xl';
    return (
      <div className={`flex items-center gap-3 ${stacked ? 'flex-col' : ''} ${className}`} aria-label="701 TRUCK">
        <img
          src={restaurant.logoUrl}
          alt="701 TRUCK"
          onError={() => setImgFailed(true)}
          className={`${imageSizes[size]} shrink-0 bg-black object-cover ring-1 ring-white/10 shadow-[0_10px_30px_-12px_rgba(255,38,61,0.6)]`}
        />
        {showTagline && !stacked && (
          <div className="leading-tight">
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-white">Coffee &</div>
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-red">Fast Food</div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={`flex items-center gap-2.5 ${className}`} aria-label="701 TRUCK">
      <div
        className={`${s.badge} relative grid place-items-center bg-red font-display font-black tracking-tight text-white shadow-glow`}
      >
        <span className="relative z-10">701</span>
        <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/25 to-transparent" />
      </div>
      <div className="leading-none">
        <div className={`${s.word} font-display font-extrabold tracking-[0.12em] text-white`}>TRUCK</div>
        {showTagline && (
          <div className={`${s.tag} mt-1 font-semibold uppercase tracking-[0.22em] text-muted`}>{restaurant.tagline}</div>
        )}
      </div>
    </div>
  );
}
