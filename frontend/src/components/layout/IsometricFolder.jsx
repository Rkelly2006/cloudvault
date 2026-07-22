/**
 * Decorative 3D-style isometric graphic: an open folder with documents rising
 * out of it and a magnifying glass. Pure inline SVG — no image asset, so it
 * scales cleanly and re-tints for dark mode via currentColor-free explicit fills.
 */
export default function IsometricFolder({ className = '' }) {
  return (
    <svg
      viewBox="0 0 160 120"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="iso-doc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
        <linearGradient id="iso-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
      </defs>

      {/* soft ground shadow */}
      <ellipse cx="80" cy="104" rx="50" ry="12" fill="#4338ca" opacity="0.14" />

      {/* documents floating out of the folder */}
      <g opacity="0.95">
        <polygon points="70,20 96,33 70,46 44,33" fill="url(#iso-doc)" />
        <polygon points="70,46 96,33 96,37 70,50" fill="#c7d2fe" />
        <polygon points="70,32 92,43 70,54 48,43" fill="url(#iso-doc)" />
        <polygon points="70,54 92,43 92,47 70,58" fill="#c7d2fe" />
      </g>

      {/* back walls of the open folder */}
      <polygon points="26,80 80,53 80,27 26,54" fill="#818cf8" />
      <polygon points="134,80 80,53 80,27 134,54" fill="#a5b4fc" />

      {/* folder base */}
      <polygon points="80,53 134,80 80,107 26,80" fill="#4f46e5" />
      {/* front lip, gives it thickness */}
      <polygon points="26,80 80,107 80,113 26,86" fill="url(#iso-front)" />
      <polygon points="134,80 80,107 80,113 134,86" fill="#3730a3" />

      {/* magnifying glass */}
      <g>
        <line x1="122" y1="40" x2="136" y2="56" stroke="#312e81" strokeWidth="6" strokeLinecap="round" />
        <circle cx="114" cy="31" r="14" fill="#ffffff" opacity="0.55" />
        <circle cx="114" cy="31" r="14" stroke="#312e81" strokeWidth="5" />
      </g>
    </svg>
  );
}
