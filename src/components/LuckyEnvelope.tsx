import { memo } from 'react';

export type EnvelopePhase = 'closed' | 'shaking' | 'opening' | 'gone';

interface LuckyEnvelopeProps {
  phase: EnvelopePhase;
  isReducedMotion: boolean;
  onOpen: () => void;
}

/**
 * Finely crafted Vietnamese red lucky envelope (bao lì xì) with golden border
 * filigree, cloud corner flourishes, an embossed golden seal, and smooth 3D flap opening.
 */
export const LuckyEnvelope = memo(function LuckyEnvelope({
  phase,
  isReducedMotion,
  onOpen,
}: LuckyEnvelopeProps) {
  if (phase === 'gone') return null;

  const isShaking = phase === 'shaking';
  const isOpening = phase === 'opening';
  const isInteractive = phase === 'closed';

  return (
    <div
      className={`relative z-20 flex flex-col items-center justify-center transition-all duration-700 ease-out ${
        isOpening ? 'pointer-events-none scale-95 opacity-0 translate-y-12' : 'opacity-100'
      }`}
    >
      {/* Warm golden aura breathing softly behind the envelope */}
      <div
        className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[310px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[360px] sm:w-[300px] ${
          isReducedMotion ? 'opacity-65' : 'animate-aura-breathe'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(255,196,77,0.42) 0%, rgba(226,88,34,0.22) 42%, rgba(24,3,6,0) 74%)',
        }}
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={onOpen}
        disabled={!isInteractive}
        aria-label="Chạm để mở lì xì năm mới"
        className={`group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe28a] focus-visible:ring-offset-4 focus-visible:ring-offset-[#260508] rounded-3xl p-3 sm:p-4 ${
          isInteractive ? 'cursor-pointer active:scale-[0.97] transition-transform duration-150' : 'cursor-default'
        }`}
      >
        <div
          className={`envelope-perspective relative w-[204px] h-[288px] sm:w-[234px] sm:h-[330px] md:w-[248px] md:h-[348px] ${
            isShaking && !isReducedMotion
              ? 'animate-envelope-shake'
              : phase === 'closed' && !isReducedMotion
                ? 'animate-envelope-float'
                : ''
          }`}
        >
          {/* Radiant golden burst spilling out as the flap opens */}
          {isOpening && !isReducedMotion && (
            <div
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-[170px] h-[140px] rounded-full animate-inner-burst z-20"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,244,196,0.95) 0%, rgba(246,189,66,0.65) 45%, rgba(246,189,66,0) 78%)',
              }}
            />
          )}

          {/* Envelope inner back (visible when flap lifts) */}
          <div
            className="absolute inset-0 rounded-[18px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            style={{
              background: 'linear-gradient(180deg, #6e0c14 0%, #9b121c 40%, #c01e26 100%)',
            }}
          >
            {/* Subtle golden silk sheen inside pocket */}
            <div
              className="absolute inset-x-3 top-2 h-24 rounded-t-[12px] transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,220,125,0.85) 0%, rgba(245,168,54,0.35) 55%, rgba(160,22,28,0) 100%)',
                opacity: isOpening ? 1 : 0.15,
              }}
            />
          </div>

          {/* Front envelope body */}
          <div
            className="absolute inset-0 rounded-[18px] overflow-hidden"
            style={{
              background:
                'linear-gradient(160deg, #d7262e 0%, #bd1b23 48%, #8f1018 100%)',
              boxShadow:
                'inset 0 1px 1px rgba(255, 224, 150, 0.4), inset 0 -10px 24px rgba(70, 5, 10, 0.45), 0 18px 42px rgba(0,0,0,0.48)',
            }}
          >
            {/* Delicate embossed silk diamond texture */}
            <svg
              className="absolute inset-0 h-full w-full opacity-[0.14]"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="silkLattice"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M12 0 L24 12 L12 24 L0 12 Z"
                    fill="none"
                    stroke="#ffe08a"
                    strokeWidth="0.65"
                  />
                  <circle cx="12" cy="12" r="1.4" fill="#ffe08a" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#silkLattice)" />
            </svg>

            {/* Intricate golden double border & traditional corner flourishes */}
            <svg
              viewBox="0 0 240 340"
              className="absolute inset-0 h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff0b5" />
                  <stop offset="45%" stopColor="#f0bd4d" />
                  <stop offset="80%" stopColor="#c98520" />
                  <stop offset="100%" stopColor="#ffe18c" />
                </linearGradient>
              </defs>

              {/* Outer border */}
              <rect
                x="11"
                y="11"
                width="218"
                height="318"
                rx="11"
                stroke="url(#goldFoil)"
                strokeWidth="1.6"
              />
              {/* Inner hairline border */}
              <rect
                x="17"
                y="17"
                width="206"
                height="306"
                rx="8"
                stroke="url(#goldFoil)"
                strokeWidth="0.85"
                strokeOpacity="0.85"
              />

              {/* Bottom traditional corner motifs */}
              <path
                d="M17 295 H36 V323 M22 295 V318 H40"
                stroke="url(#goldFoil)"
                strokeWidth="1.2"
              />
              <path
                d="M223 295 H204 V323 M218 295 V318 H200"
                stroke="url(#goldFoil)"
                strokeWidth="1.2"
              />

              {/* Delicate bottom golden cloud wave */}
              <path
                d="M42 294 Q68 278 96 292 T150 290 T198 294"
                stroke="url(#goldFoil)"
                strokeWidth="1.2"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
              <path
                d="M58 304 Q90 292 120 302 T182 304"
                stroke="url(#goldFoil)"
                strokeWidth="0.95"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />

              {/* Center ornamental ring */}
              <circle
                cx="120"
                cy="188"
                r="52"
                stroke="url(#goldFoil)"
                strokeWidth="1.35"
                strokeOpacity="0.9"
              />
              <circle
                cx="120"
                cy="188"
                r="45"
                stroke="url(#goldFoil)"
                strokeWidth="0.8"
                strokeOpacity="0.65"
                strokeDasharray="3 3"
              />

              {/* Subtle 4-direction golden diamond accents */}
              <circle cx="120" cy="136" r="2.2" fill="url(#goldFoil)" />
              <circle cx="120" cy="240" r="2.2" fill="url(#goldFoil)" />
              <circle cx="68" cy="188" r="2.2" fill="url(#goldFoil)" />
              <circle cx="172" cy="188" r="2.2" fill="url(#goldFoil)" />

              {/* Golden mai flower accents flanking bottom emblem */}
              <g transform="translate(120 264)">
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-6.5"
                    rx="3.6"
                    ry="5"
                    transform={`rotate(${deg})`}
                    fill="url(#goldFoil)"
                    fillOpacity="0.85"
                  />
                ))}
                <circle cx="0" cy="0" r="2.2" fill="#8f1018" />
              </g>
            </svg>

            {/* Centered embossed Vietnamese greeting mark */}
            <div className="absolute left-0 right-0 top-[46%] flex flex-col items-center justify-center">
              <span
                className="font-display text-[32px] font-bold tracking-wide sm:text-[38px]"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, #fff4c9 0%, #f5c453 55%, #d68d21 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 2px 6px rgba(60, 4, 8, 0.55))',
                }}
              >
                Tết
              </span>
              <span className="mt-0.5 text-[12px] font-semibold tracking-[0.16em] text-[#ffe19c]/92">
                Lớp 8A4
              </span>
            </div>

            {/* Subtle specular sweep on hover */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-[#fff0b5]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              aria-hidden="true"
            />
          </div>

          {/* 3D Animated Top Flap */}
          <div
            className={`envelope-flap absolute inset-x-0 top-0 h-[44%] z-10 ${
              isOpening ? 'envelope-flap-open' : ''
            }`}
          >
            <svg
              viewBox="0 0 240 150"
              preserveAspectRatio="none"
              className="h-full w-full drop-shadow-[0_10px_16px_rgba(0,0,0,0.34)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="flapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#df2d34" />
                  <stop offset="68%" stopColor="#b91922" />
                  <stop offset="100%" stopColor="#941018" />
                </linearGradient>
                <linearGradient id="flapGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#d18e24" />
                  <stop offset="50%" stopColor="#fff0b5" />
                  <stop offset="100%" stopColor="#d18e24" />
                </linearGradient>
              </defs>
              {/* Curved lucky envelope flap shape */}
              <path
                d="M18 0 H222 Q240 0 240 18 V28 Q240 76 142 128 Q120 140 98 128 Q0 76 0 28 V18 Q0 0 18 0 Z"
                fill="url(#flapGrad)"
              />
              {/* Golden trim along flap curve */}
              <path
                d="M4 32 Q6 73 101 124 Q120 134 139 124 Q234 73 236 32"
                fill="none"
                stroke="url(#flapGold)"
                strokeWidth="2.4"
              />
              <path
                d="M16 12 H224"
                stroke="url(#flapGold)"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
            </svg>

            {/* Golden circular seal clasp on the tip of the flap */}
            <div className="absolute left-1/2 bottom-[8px] -translate-x-1/2 translate-y-[42%] flex h-[54px] w-[54px] sm:h-[60px] sm:w-[60px] items-center justify-center rounded-full shadow-[0_6px_18px_rgba(45,6,8,0.55)]"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #fff2c2 0%, #f1be4f 48%, #c07b18 100%)',
                border: '1.5px solid #fff0b8',
              }}
            >
              <svg viewBox="0 0 36 36" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true">
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="18"
                    cy="10"
                    rx="4.2"
                    ry="6"
                    transform={`rotate(${deg} 18 18)`}
                    fill="#9b121b"
                    fillOpacity="0.9"
                  />
                ))}
                <circle cx="18" cy="18" r="3.4" fill="#ffe699" />
              </svg>
            </div>
          </div>
        </div>

        {/* Clear, warm Vietnamese call-to-action prompt below envelope */}
        <span
          className={`mt-7 text-[15px] sm:text-base font-medium tracking-[0.02em] text-[#ffe8b3] ${
            phase === 'closed' && !isReducedMotion ? 'animate-prompt-glow' : ''
          }`}
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.55)' }}
        >
          Chạm để mở lì xì
        </span>
      </button>
    </div>
  );
});
