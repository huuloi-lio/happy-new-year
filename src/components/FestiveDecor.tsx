import { memo } from 'react';

export type DecorStage = 'intro' | 'lanterns' | 'branches' | 'full';

interface FestiveDecorProps {
  stage: DecorStage;
  isReducedMotion: boolean;
  isLiteMode: boolean;
}

/**
 * Subtle corner Tết decorations: two warm swaying red-gold lanterns
 * and delicate hoa mai / hoa đào blossom silhouettes that gracefully
 * brighten and bloom into view during the celebration sequence.
 */
export const FestiveDecor = memo(function FestiveDecor({
  stage,
  isReducedMotion,
  isLiteMode,
}: FestiveDecorProps) {
  const swayLeft = isReducedMotion ? '' : 'animate-lantern-slow';
  const swayRight = isReducedMotion ? '' : 'animate-lantern-delayed';

  const lanternsBright = stage === 'lanterns' || stage === 'branches' || stage === 'full';
  const branchesVisible = stage === 'branches' || stage === 'full';
  const isFull = stage === 'full';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Top-left warm lantern */}
      <div
        className={`absolute -top-1 left-2 sm:left-6 md:left-10 transition-all duration-[1400ms] ease-out ${
          lanternsBright
            ? 'opacity-95 translate-y-0 scale-100'
            : 'opacity-70 -translate-y-2 scale-[0.96]'
        }`}
      >
        <div className={swayLeft}>
        <svg
          width="54"
          height="128"
          viewBox="0 0 54 128"
          fill="none"
          className="h-[92px] w-auto opacity-90 sm:h-[118px] md:h-[132px]"
        >
          <line x1="27" y1="0" x2="27" y2="26" stroke="#d9a441" strokeWidth="1.4" />
          <defs>
            <radialGradient id="lanternGlowL" cx="50%" cy="48%" r="54%">
              <stop offset="0%" stopColor="#ffcf70" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#e24228" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#8d1118" stopOpacity="0.98" />
            </radialGradient>
            <radialGradient id="lanternHaloL" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffae42" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#ffae42" stopOpacity="0" />
            </radialGradient>
          </defs>
          {!isLiteMode && <circle cx="27" cy="54" r="26" fill="url(#lanternHaloL)" />}
          {/* Top cap */}
          <rect x="17" y="25" width="20" height="6" rx="2" fill="#d9a441" />
          <rect x="19" y="29" width="16" height="2" fill="#f7d77f" opacity="0.7" />
          {/* Body */}
          <ellipse cx="27" cy="54" rx="20" ry="23" fill="url(#lanternGlowL)" />
          {/* Ribs */}
          <ellipse cx="27" cy="54" rx="11.5" ry="22.8" stroke="#f0b84b" strokeWidth="0.9" strokeOpacity="0.45" />
          <line x1="27" y1="31" x2="27" y2="77" stroke="#f0b84b" strokeWidth="0.9" strokeOpacity="0.38" />
          {/* Bottom cap */}
          <rect x="17" y="76" width="20" height="5.5" rx="2" fill="#d9a441" />
          {/* Tassel */}
          <circle cx="27" cy="86" r="2.8" fill="#f0c05a" />
          <path d="M27 88.5 L27 116" stroke="#d9a441" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M24 91 L22 112" stroke="#c73124" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M30 91 L32 112" stroke="#c73124" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M25.5 92 L24.5 118" stroke="#f0c05a" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
          <path d="M28.5 92 L29.5 118" stroke="#f0c05a" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
        </svg>
        </div>
      </div>

      {/* Top-right companion lantern (balanced on mobile since no buttons occupy top-right) */}
      <div
        className={`absolute -top-1 right-2 sm:right-6 md:right-10 transition-all duration-[1500ms] ease-out ${
          lanternsBright
            ? 'opacity-92 translate-y-0 scale-100'
            : 'opacity-58 -translate-y-2 scale-[0.95]'
        }`}
      >
        <div className={swayRight}>
        <svg
          width="48"
          height="114"
          viewBox="0 0 54 128"
          fill="none"
          className="h-[82px] w-auto sm:h-[104px] md:h-[118px]"
        >
          <line x1="27" y1="0" x2="27" y2="26" stroke="#d9a441" strokeWidth="1.4" />
          <defs>
            <radialGradient id="lanternGlowR" cx="50%" cy="48%" r="54%">
              <stop offset="0%" stopColor="#ffd782" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#dc3b26" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#851017" stopOpacity="0.98" />
            </radialGradient>
            <radialGradient id="lanternHaloR" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffae42" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ffae42" stopOpacity="0" />
            </radialGradient>
          </defs>
          {!isLiteMode && <circle cx="27" cy="54" r="26" fill="url(#lanternHaloR)" />}
          <rect x="17" y="25" width="20" height="6" rx="2" fill="#d9a441" />
          <ellipse cx="27" cy="54" rx="20" ry="23" fill="url(#lanternGlowR)" />
          <ellipse cx="27" cy="54" rx="11.5" ry="22.8" stroke="#f0b84b" strokeWidth="0.9" strokeOpacity="0.42" />
          <line x1="27" y1="31" x2="27" y2="77" stroke="#f0b84b" strokeWidth="0.9" strokeOpacity="0.35" />
          <rect x="17" y="76" width="20" height="5.5" rx="2" fill="#d9a441" />
          <circle cx="27" cy="86" r="2.8" fill="#f0c05a" />
          <path d="M27 88.5 L27 115" stroke="#d9a441" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M24.2 91 L22.6 111" stroke="#c73124" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M29.8 91 L31.4 111" stroke="#c73124" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        </div>
      </div>

      {/* Bottom-left delicate Hoa Mai branch silhouette */}
      <svg
        viewBox="0 0 220 180"
        fill="none"
        className={`absolute -bottom-3 -left-4 w-[148px] sm:w-[196px] md:w-[240px] origin-bottom-left transition-all duration-[1600ms] ease-out ${
          isFull
            ? 'opacity-82 translate-x-0 translate-y-0 scale-100'
            : branchesVisible
              ? 'opacity-68 translate-x-0 translate-y-0 scale-[0.98]'
              : 'opacity-28 -translate-x-3 translate-y-3 scale-[0.92]'
        }`}
      >
        <path
          d="M-10 185 C30 148, 72 128, 128 118 C154 113, 178 96, 198 76"
          stroke="#4c1614"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M68 134 C78 106, 86 82, 102 64"
          stroke="#4c1614"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M126 118 C136 132, 148 142, 162 146"
          stroke="#4c1614"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Golden apricot blossoms */}
        {[
          { x: 102, y: 64, r: 9 },
          { x: 138, y: 108, r: 10.5 },
          { x: 194, y: 78, r: 7.5 },
          { x: 54, y: 122, r: 8 },
        ].map((f, idx) => (
          <g key={idx} transform={`translate(${f.x} ${f.y})`}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy={-f.r * 0.65}
                rx={f.r * 0.42}
                ry={f.r * 0.56}
                transform={`rotate(${deg})`}
                fill="#f8cd58"
                fillOpacity="0.88"
              />
            ))}
            <circle cx="0" cy="0" r={f.r * 0.24} fill="#c44a1c" />
          </g>
        ))}
        {/* Tiny buds */}
        <circle cx="80" cy="96" r="3.4" fill="#ffdf7d" opacity="0.8" />
        <circle cx="164" cy="146" r="3.2" fill="#ffdf7d" opacity="0.72" />
      </svg>

      {/* Bottom-right delicate Hoa Đào branch silhouette */}
      <svg
        viewBox="0 0 220 180"
        fill="none"
        className={`absolute -bottom-3 -right-4 w-[148px] sm:w-[196px] md:w-[240px] origin-bottom-right transition-all duration-[1750ms] ease-out ${
          isFull
            ? 'opacity-82 translate-x-0 translate-y-0 scale-100'
            : branchesVisible
              ? 'opacity-68 translate-x-0 translate-y-0 scale-[0.98]'
              : 'opacity-28 translate-x-3 translate-y-3 scale-[0.92]'
        }`}
      >
        <path
          d="M230 185 C192 152, 152 130, 96 116 C68 109, 44 90, 26 70"
          stroke="#4c1614"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M150 130 C140 102, 130 80, 114 64"
          stroke="#4c1614"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Soft pink peach blossoms */}
        {[
          { x: 114, y: 64, r: 8.5 },
          { x: 84, y: 112, r: 10 },
          { x: 30, y: 74, r: 7.5 },
          { x: 174, y: 128, r: 8 },
        ].map((f, idx) => (
          <g key={idx} transform={`translate(${f.x} ${f.y})`}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy={-f.r * 0.65}
                rx={f.r * 0.42}
                ry={f.r * 0.56}
                transform={`rotate(${deg})`}
                fill="#f59bab"
                fillOpacity="0.86"
              />
            ))}
            <circle cx="0" cy="0" r={f.r * 0.23} fill="#b82442" />
          </g>
        ))}
        <circle cx="136" cy="96" r="3.2" fill="#fbc0cb" opacity="0.8" />
        <circle cx="58" cy="100" r="3.0" fill="#fbc0cb" opacity="0.72" />
      </svg>
    </div>
  );
});
