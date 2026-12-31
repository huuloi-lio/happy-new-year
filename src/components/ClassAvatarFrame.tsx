import { memo, useState } from 'react';

interface ClassAvatarFrameProps {
  isReducedMotion: boolean;
}

const PHOTO_SRC = '/assets/aistudio/image_0673fa16.png';
const TEN_RING_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Circular class 8A4 photo avatar revealed through a mystical "Ten Rings"
 * (Thập Nhẫn) portal summoning sequence: ten forged golden rings swoop inward,
 * lock into orbit around tilted 3D energy arcs, unleash a soft golden shockwave,
 * and open the portal iris to reveal the Tết-framed class photo.
 */
export const ClassAvatarFrame = memo(function ClassAvatarFrame({
  isReducedMotion,
}: ClassAvatarFrameProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="pointer-events-none select-none relative flex items-center justify-center"
      style={{ perspective: '900px' }}
    >
      {/* Ambient mystical golden-ember energy aura */}
      <div
        className="pointer-events-none absolute inset-[-52px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,212,102,0.38) 0%, rgba(235,126,34,0.18) 44%, rgba(24,3,6,0) 74%)',
        }}
        aria-hidden="true"
      />

      {/* Responsive portal stage centered around the avatar */}
      <div className="relative h-[58vw] w-[58vw] max-h-[228px] max-w-[228px] sm:max-h-[272px] sm:max-w-[272px] md:max-h-[304px] md:max-w-[304px]">
        {/* Expanding energy shockwave unleashed when the 10th ring locks in */}
        {!isReducedMotion && (
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[112%] w-[112%] rounded-full border-[3px] border-[#ffe8a3] animate-tr-shockwave"
            style={{
              boxShadow:
                '0 0 24px rgba(255, 206, 84, 0.85), inset 0 0 18px rgba(255, 206, 84, 0.6)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Two tilted 3D mystical orbital energy bands behind the frame */}
        <div
          className="pointer-events-none absolute inset-[-22%] flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
          aria-hidden="true"
        >
          <div
            className={`absolute h-[108%] w-[108%] rounded-full border-[2px] border-[#ffd875]/75 ${
              isReducedMotion ? '' : 'animate-tr-tilt-a'
            }`}
            style={{
              boxShadow:
                '0 0 16px rgba(255, 190, 56, 0.65), inset 0 0 10px rgba(255, 180, 48, 0.4)',
            }}
          />
          <div
            className={`absolute h-[116%] w-[116%] rounded-full border-[1.6px] border-dashed border-[#ffe8a6]/65 ${
              isReducedMotion ? '' : 'animate-tr-tilt-b'
            }`}
            style={{
              boxShadow: '0 0 14px rgba(245, 165, 42, 0.5)',
            }}
          />
        </div>

        {/* Counter-rotating engraved mystic rune rings */}
        <svg
          viewBox="0 0 340 340"
          className={`pointer-events-none absolute inset-[-24%] h-[148%] w-[148%] ${
            isReducedMotion ? 'opacity-65' : 'animate-tr-spin-cw'
          }`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="trEnergyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff5cc" />
              <stop offset="50%" stopColor="#f6b93b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle
            cx="170"
            cy="170"
            r="156"
            stroke="url(#trEnergyGrad)"
            strokeWidth="1.6"
            strokeDasharray="24 12 8 12"
            opacity="0.72"
          />
          <circle
            cx="170"
            cy="170"
            r="146"
            stroke="#ffe49e"
            strokeWidth="1"
            strokeDasharray="4 10"
            opacity="0.58"
          />
        </svg>

        <svg
          viewBox="0 0 340 340"
          className={`pointer-events-none absolute inset-[-20%] h-[140%] w-[140%] ${
            isReducedMotion ? 'opacity-55' : 'animate-tr-spin-ccw'
          }`}
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="170"
            cy="170"
            r="150"
            stroke="#f7be4b"
            strokeWidth="1.8"
            strokeDasharray="42 22 10 22"
            opacity="0.65"
          />
        </svg>

        {/* THE TEN RINGS (Thập Nhẫn): 10 forged mystical golden bangles flying inward & orbiting */}
        <div
          className={`pointer-events-none absolute inset-[-18%] ${
            isReducedMotion ? '' : 'animate-tr-orbit-fast'
          }`}
          aria-hidden="true"
        >
          {TEN_RING_INDICES.map((idx) => {
            const angleDeg = idx * 36;
            const angleRad = (angleDeg * Math.PI) / 180;
            // Position evenly around orbital circle (radius = 49% of container)
            const leftPct = 50 + Math.cos(angleRad) * 48;
            const topPct = 50 + Math.sin(angleRad) * 48;
            const delayMs = idx * 65;
            const pulseDelayMs = idx * 190;

            return (
              <div
                key={idx}
                className={`absolute h-[12.5%] w-[12.5%] ${
                  isReducedMotion ? '' : 'animate-tr-ring-lock'
                }`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: 'translate(-50%, -50%)',
                  animationDelay: isReducedMotion ? '0ms' : `${delayMs}ms`,
                }}
              >
                <div
                  className={`h-full w-full rounded-full ${
                    isReducedMotion ? '' : 'animate-tr-bangle'
                  }`}
                  style={{
                    border: '2.6px solid #ffd972',
                    background:
                      'radial-gradient(circle, rgba(255,244,196,0.22) 0%, rgba(255,196,66,0.06) 55%, rgba(24,3,6,0) 100%)',
                    boxShadow:
                      '0 0 10px rgba(255, 206, 84, 0.85), inset 0 0 5px rgba(255, 240, 178, 0.9)',
                    animationDelay: `${pulseDelayMs}ms`,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Bright golden portal core flash right as the 10 rings lock together */}
        {!isReducedMotion && (
          <div
            className="pointer-events-none absolute inset-[6px] rounded-full animate-tr-flash"
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,224,0.98) 0%, rgba(255,204,76,0.75) 45%, rgba(245,148,32,0) 78%)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Circular class 8A4 photo revealed via mystical portal iris wipe */}
        <div
          className={`absolute inset-[10px] sm:inset-[12px] overflow-hidden rounded-full bg-[#3a0a10] shadow-[0_14px_42px_rgba(0,0,0,0.62)] ${
            isReducedMotion ? '' : 'animate-tr-iris'
          }`}
          style={{
            border: '2.5px solid #f7cf6a',
          }}
        >
          {!imgError ? (
            <img
              src={PHOTO_SRC}
              alt="Ảnh tập thể lớp 8A4"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-[50%_45%]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#8f1018] via-[#b81d25] to-[#5e0b10]">
              <span className="font-display text-4xl font-bold text-[#ffe6a3]">8A4</span>
            </div>
          )}
        </div>

        {/* Ornate festive Tết SVG border ring (exact square viewBox so circle aligns perfectly with photo) */}
        <svg
          viewBox="0 0 280 280"
          className={`pointer-events-none absolute inset-[-10px] h-[calc(100%+20px)] w-[calc(100%+20px)] overflow-visible ${
            isReducedMotion ? '' : 'animate-tr-border'
          }`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="tetRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff4c4" />
              <stop offset="35%" stopColor="#f4c14f" />
              <stop offset="70%" stopColor="#c9821d" />
              <stop offset="100%" stopColor="#ffe599" />
            </linearGradient>
            <linearGradient id="tetRingRed" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d92b32" />
              <stop offset="50%" stopColor="#b0161e" />
              <stop offset="100%" stopColor="#7a0c13" />
            </linearGradient>
          </defs>

          <circle cx="140" cy="140" r="123" stroke="url(#tetRingRed)" strokeWidth="12" />
          <circle cx="140" cy="140" r="129.5" stroke="url(#tetRingGold)" strokeWidth="2.4" />
          <circle cx="140" cy="140" r="116.5" stroke="url(#tetRingGold)" strokeWidth="1.8" />
          <circle
            cx="140"
            cy="140"
            r="123"
            stroke="#fff0b8"
            strokeWidth="2.2"
            strokeDasharray="1.5 11.2"
            strokeLinecap="round"
            opacity="0.82"
          />

          <g transform="translate(140 10.5)">
            <path d="M0 -8 L7 0 L0 8 L-7 0 Z" fill="url(#tetRingGold)" stroke="#8b4d12" strokeWidth="1" />
            <circle cx="0" cy="0" r="2.2" fill="#fff7d8" />
          </g>

          {/* Top-left golden Hoa Mai blossom cluster */}
          <g transform="translate(46 49)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={`m1-${deg}`}
                cx="0"
                cy="-9"
                rx="5.4"
                ry="7.4"
                transform={`rotate(${deg})`}
                fill="#fbd25a"
                stroke="#b86b14"
                strokeWidth="0.6"
              />
            ))}
            <circle cx="0" cy="0" r="3.6" fill="#c9481a" />
            <g transform="translate(-17 18) scale(0.68)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={`m2-${deg}`}
                  cx="0"
                  cy="-9"
                  rx="5.4"
                  ry="7.4"
                  transform={`rotate(${deg})`}
                  fill="#ffe17d"
                />
              ))}
              <circle cx="0" cy="0" r="3.4" fill="#c9481a" />
            </g>
            <ellipse cx="18" cy="-14" rx="7" ry="3.2" transform="rotate(-35 18 -14)" fill="#8d5e1b" opacity="0.85" />
          </g>

          {/* Top-right soft pink Hoa Đào blossom cluster */}
          <g transform="translate(234 49)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={`d1-${deg}`}
                cx="0"
                cy="-8.8"
                rx="5.2"
                ry="7.2"
                transform={`rotate(${deg})`}
                fill="#f8a4b4"
                stroke="#b84a62"
                strokeWidth="0.6"
              />
            ))}
            <circle cx="0" cy="0" r="3.4" fill="#b82545" />
            <g transform="translate(17 18) scale(0.66)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={`d2-${deg}`}
                  cx="0"
                  cy="-8.8"
                  rx="5.2"
                  ry="7.2"
                  transform={`rotate(${deg})`}
                  fill="#fdc2ce"
                />
              ))}
              <circle cx="0" cy="0" r="3.2" fill="#b82545" />
            </g>
          </g>

          {/* Bottom-left soft pink Hoa Đào accent */}
          <g transform="translate(48 228) scale(0.84)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={`d3-${deg}`}
                cx="0"
                cy="-8.6"
                rx="5"
                ry="7"
                transform={`rotate(${deg})`}
                fill="#f7a0b0"
                stroke="#b5445c"
                strokeWidth="0.6"
              />
            ))}
            <circle cx="0" cy="0" r="3.3" fill="#b82545" />
          </g>

          {/* Bottom-right golden Hoa Mai accent */}
          <g transform="translate(232 228) scale(0.86)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={`m3-${deg}`}
                cx="0"
                cy="-8.6"
                rx="5.2"
                ry="7.2"
                transform={`rotate(${deg})`}
                fill="#f8cf58"
                stroke="#b86b14"
                strokeWidth="0.6"
              />
            ))}
            <circle cx="0" cy="0" r="3.3" fill="#c9481a" />
          </g>

          {/* Bottom delicate red-gold Tết knot & short tassel */}
          <g transform="translate(140 269)">
            <path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill="#d2242c" stroke="url(#tetRingGold)" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="2.2" fill="#ffe799" />
            <line x1="0" y1="8" x2="0" y2="26" stroke="#f0bd4d" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="-2.6" y1="9" x2="-4" y2="23" stroke="#d2242c" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="2.6" y1="9" x2="4" y2="23" stroke="#d2242c" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
});
