/** Static vector illustration of the 701 TRUCK — shown when WebGL is unavailable or while the 3D scene loads. */
export function StaticTruck({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 340" className={className} role="img" aria-label="701 TRUCK qora food truck">
      <defs>
        <linearGradient id="st-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23252e" />
          <stop offset="0.5" stopColor="#0e0f14" />
          <stop offset="1" stopColor="#050609" />
        </linearGradient>
        <linearGradient id="st-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3d48" />
          <stop offset="1" stopColor="#07080b" />
        </linearGradient>
        <linearGradient id="st-warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="1" stopColor="#b5602a" />
        </linearGradient>
        <radialGradient id="st-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff263d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff263d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.8" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="320" cy="300" rx="290" ry="26" fill="url(#st-shadow)" />
      {/* roof sign */}
      <rect x="250" y="22" width="160" height="34" rx="4" fill="#0b0c11" stroke="#ff263d" strokeWidth="3" />
      <text x="330" y="47" textAnchor="middle" fontFamily="Unbounded, Arial Black, sans-serif" fontWeight="900" fontSize="20" fill="#ff263d">
        701 <tspan fill="#fff" fontSize="14">TRUCK</tspan>
      </text>
      {/* body */}
      <rect x="40" y="60" width="400" height="200" rx="14" fill="url(#st-body)" />
      {/* cab */}
      <path d="M440 110 L500 110 L560 190 L590 196 Q604 200 604 214 L604 262 L440 262 Z" fill="url(#st-body)" />
      <path d="M452 122 L496 122 L546 190 L452 190 Z" fill="url(#st-glass)" />
      {/* hatch */}
      <rect x="70" y="100" width="170" height="80" rx="3" fill="url(#st-warm)" />
      <rect x="70" y="100" width="170" height="80" rx="3" fill="none" stroke="#cfd2d8" strokeWidth="3" />
      <path d="M58 84 L252 84 L262 104 L48 104 Z" fill="#ff263d" />
      <rect x="64" y="180" width="182" height="8" fill="#cfd2d8" />
      {/* livery */}
      <text x="345" y="150" textAnchor="middle" fontFamily="Unbounded, Arial Black, sans-serif" fontWeight="900" fontSize="44" fill="#ff263d">701</text>
      <text x="345" y="180" textAnchor="middle" fontFamily="Unbounded, Arial Black, sans-serif" fontWeight="800" fontSize="22" fill="#fff" letterSpacing="4">TRUCK</text>
      <text x="345" y="202" textAnchor="middle" fontFamily="Manrope, Arial, sans-serif" fontWeight="700" fontSize="10" fill="#a1a1aa" letterSpacing="3">COFFEE &amp; FAST FOOD</text>
      <path d="M40 236 L604 222 L604 230 L40 244 Z" fill="#ff263d" />
      {/* headlight */}
      <circle cx="602" cy="226" r="40" fill="url(#st-glow)" />
      <circle cx="600" cy="226" r="9" fill="#ff4d5f" />
      {/* wheels */}
      {[130, 510].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="262" r="42" fill="#0b0b0d" />
          <circle cx={cx} cy="262" r="26" fill="#2a2c33" stroke="#cfd2d8" strokeWidth="2" />
          <circle cx={cx} cy="262" r="6" fill="#ff263d" />
        </g>
      ))}
    </svg>
  );
}
