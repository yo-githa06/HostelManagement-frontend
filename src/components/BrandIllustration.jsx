import React from 'react';

/**
 * Custom brand illustration — a stylized dormitory block at dusk with a
 * giant key tag motif, built entirely in SVG so it matches the app's
 * ink/brass palette exactly and never depends on external image hosting.
 */
export default function BrandIllustration({ className }) {
  return (
    <svg viewBox="0 0 560 520" className={className} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of a hostel building">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#24365E" />
          <stop offset="100%" stopColor="#1B2A4A" />
        </linearGradient>
        <linearGradient id="bldgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B3E64" />
          <stop offset="100%" stopColor="#1F3050" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#B8863B" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#B8863B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="560" height="520" fill="url(#skyGrad)" rx="24" />
      <circle cx="440" cy="90" r="90" fill="url(#glow)" />
      <circle cx="452" cy="86" r="34" fill="#EFDCB0" opacity="0.9" />

      {/* Background low building */}
      <rect x="40" y="300" width="130" height="180" fill="#233658" rx="4" />
      {[0,1,2].map(r => [0,1].map(c => (
        <rect key={`bl-${r}-${c}`} x={58 + c*48} y={320 + r*48} width="26" height="30" rx="2"
          fill={(r+c)%2===0 ? '#E9C77A' : '#3A4E77'} opacity={(r+c)%2===0 ? 0.9 : 0.6} />
      )))}

      {/* Main building */}
      <rect x="190" y="150" width="230" height="330" fill="url(#bldgGrad)" rx="6" />
      <rect x="190" y="150" width="230" height="14" fill="#B8863B" rx="3" />

      {/* Windows grid */}
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, c) => {
          const lit = (r * 5 + c) % 3 !== 0;
          return (
            <rect
              key={`w-${r}-${c}`}
              x={212 + c * 40}
              y={182 + r * 46}
              width="26"
              height="30"
              rx="3"
              fill={lit ? '#F1D48C' : '#33456C'}
              opacity={lit ? 0.95 : 0.55}
            />
          );
        })
      )}

      {/* Entrance */}
      <rect x="278" y="430" width="64" height="50" fill="#15223B" rx="4" />
      <rect x="278" y="430" width="64" height="50" fill="none" stroke="#B8863B" strokeWidth="2" rx="4" />

      {/* Right building */}
      <rect x="440" y="230" width="100" height="250" fill="#233658" rx="4" />
      {[0,1,2,3].map(r => [0,1].map(c => (
        <rect key={`rr-${r}-${c}`} x={458 + c*38} y={252 + r*48} width="22" height="26" rx="2"
          fill={(r+c)%2===1 ? '#E9C77A' : '#3A4E77'} opacity={(r+c)%2===1 ? 0.9 : 0.55} />
      )))}

      {/* Ground */}
      <rect x="0" y="480" width="560" height="40" fill="#16233F" />

      {/* Giant key tag motif, laid on the ground like a signpost */}
      <g transform="translate(120,455) rotate(-6)">
        <rect x="0" y="0" width="120" height="46" rx="10" fill="#B8863B" />
        <circle cx="20" cy="23" r="7" fill="#1B2A4A" />
        <text x="46" y="30" fontFamily="'JetBrains Mono', monospace" fontSize="20" fontWeight="700" fill="#1B2A4A">A-101</text>
      </g>
    </svg>
  );
}
