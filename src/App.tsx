import { useCallback, useEffect, useRef, useState } from 'react';
import { FestiveDecor, type DecorStage } from './components/FestiveDecor';
import { LuckyEnvelope, type EnvelopePhase } from './components/LuckyEnvelope';
import {
  NewYearCanvas,
  type AmbientLevel,
  type NewYearCanvasHandle,
  type ScenePhase,
} from './components/NewYearCanvas';
import { ClassAvatarFrame } from './components/ClassAvatarFrame';
import { CLASS_8A4_SLIDES } from './data/wishes8A4';
import {
  playEnvelopeOpenSound,
  playFireworkSound,
  playRevealChimeSound,
  playTenRingsSummonSound,
} from './utils/audio';

function detectLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) {
    return true;
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) {
    return true;
  }
  return false;
}

export default function App() {
  const [scenePhase, setScenePhase] = useState<ScenePhase>('closed');
  const [envelopePhase, setEnvelopePhase] = useState<EnvelopePhase>('closed');
  const [ambientLevel, setAmbientLevel] = useState<AmbientLevel>('calm');
  const [decorStage, setDecorStage] = useState<DecorStage>('intro');
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [showCrestAvatar, setShowCrestAvatar] = useState(false);
  const [showCrestCaption, setShowCrestCaption] = useState(false);

  const [isLiteMode] = useState<boolean>(() => detectLowPowerDevice());
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const canvasRef = useRef<NewYearCanvasHandle | null>(null);
  const timersRef = useRef<number[]>([]);
  const hasStartedRef = useRef(false);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const handleSlideChange = useCallback(
    (slideIdx: number) => {
      setActiveSlide(slideIdx);

      if (slideIdx === 1) {
        setDecorStage('branches');
      } else if (slideIdx === 5) {
        setDecorStage('full');
      } else if (slideIdx === 6) {
        // Trigger Ten Rings mystical summoning effect around the circular class 8A4 photo avatar
        schedule(() => {
          setShowCrestAvatar(true);
          playTenRingsSummonSound();
        }, 480);
      }
    },
    [schedule]
  );

  const handleSlideSettled = useCallback(
    (slideIdx: number) => {
      if (isReducedMotion) return;
      const w = window.innerWidth;
      const h = window.innerHeight;

      if (slideIdx === 0) {
        // Slide 1 settled: warm chime, bright lanterns, high-corner fireworks
        setAmbientLevel('celebration');
        setDecorStage('lanterns');
        playRevealChimeSound();
        canvasRef.current?.launchFirework(w * 0.2, h * 0.18, false);
        playFireworkSound();
        schedule(() => {
          canvasRef.current?.launchFirework(w * 0.8, h * 0.19, false);
        }, 380);
      } else if (slideIdx === 1) {
        canvasRef.current?.launchFirework(w * 0.18, h * 0.15, false);
      } else if (slideIdx === 2) {
        canvasRef.current?.launchFirework(w * 0.82, h * 0.16, false);
      } else if (slideIdx === 3) {
        canvasRef.current?.launchFirework(w * 0.2, h * 0.15, false);
      } else if (slideIdx === 4) {
        canvasRef.current?.launchFirework(w * 0.8, h * 0.16, false);
      } else if (slideIdx === 5) {
        // Grand slogan: twin golden fireworks framing the upper sky
        playRevealChimeSound();
        canvasRef.current?.launchFirework(w * 0.22, h * 0.16, true);
        playFireworkSound();
        schedule(() => {
          canvasRef.current?.launchFirework(w * 0.78, h * 0.16, true);
        }, 300);
      } else if (slideIdx === 6) {
        // Eternal circular class 8A4 photo avatar crest settled
        setAmbientLevel('finale');
        setDecorStage('full');
        setShowCrestAvatar(true);
        setShowCrestCaption(true);
        playRevealChimeSound();
        canvasRef.current?.launchFirework(w * 0.2, h * 0.17, true);
        schedule(() => {
          canvasRef.current?.launchFirework(w * 0.8, h * 0.17, true);
        }, 340);
      }
    },
    [isReducedMotion, schedule]
  );

  // Reduced-motion sequential fade-through for all 6 wishes + waving 8A4 crest
  const runReducedMotionSequence = useCallback(() => {
    let elapsed = 0;
    CLASS_8A4_SLIDES.forEach((slide, idx) => {
      if (idx === 0) {
        setActiveSlide(0);
        setDecorStage('lanterns');
        setAmbientLevel('celebration');
        playRevealChimeSound();
      } else {
        schedule(() => {
          setActiveSlide(idx);
          if (idx === 1) setDecorStage('branches');
          if (idx === 5) {
            setDecorStage('full');
            playRevealChimeSound();
          }
          if (idx === 6) {
            setAmbientLevel('finale');
            setShowCrestAvatar(true);
            setShowCrestCaption(true);
            playRevealChimeSound();
          }
        }, elapsed);
      }
      elapsed += (slide.holdSeconds === 999 ? 0 : slide.holdSeconds) * 1000;
    });
  }, [schedule]);

  const handleOpenEnvelope = useCallback(() => {
    if (scenePhase !== 'closed' || hasStartedRef.current) return;
    hasStartedRef.current = true;

    clearScheduledTimers();
    playEnvelopeOpenSound();

    if (isReducedMotion) {
      setAmbientLevel('gathering');
      setEnvelopePhase('opening');
      setScenePhase('opening');
      schedule(() => {
        setEnvelopePhase('gone');
        setScenePhase('revealed');
        runReducedMotionSequence();
      }, 380);
      return;
    }

    setAmbientLevel('gathering');
    setScenePhase('shaking');
    setEnvelopePhase('shaking');

    schedule(() => {
      setScenePhase('opening');
      setEnvelopePhase('opening');
      canvasRef.current?.triggerSequence(window.innerWidth / 2, window.innerHeight * 0.48);
    }, 520);

    schedule(() => {
      setEnvelopePhase('gone');
      setScenePhase('revealed');
    }, 1150);
  }, [scenePhase, isReducedMotion, clearScheduledTimers, schedule, runReducedMotionSequence]);

  const currentSlide = CLASS_8A4_SLIDES[activeSlide] ?? CLASS_8A4_SLIDES[0];

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden select-none touch-manipulation"
      aria-label="Món quà chúc Tết vui vẻ dành tặng tập thể lớp 8A4"
    >
      {/* Crisp pinpoint golden sand particle engine, fireworks, and drifting petals */}
      <NewYearCanvas
        ref={canvasRef}
        phase={scenePhase}
        ambientLevel={ambientLevel}
        isLiteMode={isLiteMode}
        isReducedMotion={isReducedMotion}
        onSlideChange={handleSlideChange}
        onSlideSettled={handleSlideSettled}
      />

      {/* Symmetrical Tết lanterns and corner hoa mai / hoa đào branches */}
      <FestiveDecor
        stage={decorStage}
        isReducedMotion={isReducedMotion}
        isLiteMode={isLiteMode}
      />

      {/* Centered Lucky Envelope (single tap starts the uninterrupted story) */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-safe">
        <div className={envelopePhase === 'closed' ? 'pointer-events-auto' : 'pointer-events-none'}>
          <LuckyEnvelope
            phase={envelopePhase}
            isReducedMotion={isReducedMotion}
            onOpen={handleOpenEnvelope}
          />
        </div>
      </div>

      {/* Revealed Story Overlay: screen-reader announcements, reduced-motion typography, and final crest caption */}
      {scenePhase === 'revealed' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center px-safe">
          <div
            aria-live="polite"
            className={
              isReducedMotion
                ? 'flex h-full w-full max-w-xl flex-col items-center justify-center px-6 pb-8 text-center'
                : 'sr-only'
            }
          >
            {isReducedMotion ? (
              <div
                key={currentSlide.id}
                className="flex flex-col items-center justify-center animate-soft-rise"
              >
                {currentSlide.withCrestRing ? (
                  <ClassAvatarFrame isReducedMotion={isReducedMotion} />
                ) : (
                  <>
                    {currentSlide.heroTop && (
                      <h1
                        className="font-display font-bold tracking-wide mb-3"
                        style={{
                          fontSize: 'clamp(3.2rem, 13vw, 4.9rem)',
                          backgroundImage:
                            'linear-gradient(180deg, #fff7d6 0%, #f5c654 52%, #dc9224 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        {currentSlide.heroTop}
                      </h1>
                    )}
                    <p
                      className={`${
                        currentSlide.fontStyle === 'display'
                          ? 'font-display font-bold'
                          : 'font-semibold'
                      } leading-[1.42] text-balance`}
                      style={{
                        fontSize:
                          currentSlide.fontStyle === 'display'
                            ? 'clamp(1.7rem, 7.2vw, 2.9rem)'
                            : 'clamp(1.26rem, 5.2vw, 2.05rem)',
                        backgroundImage:
                          'linear-gradient(180deg, #fff7d6 0%, #f6ca5c 55%, #de972a 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      {currentSlide.heroTop
                        ? currentSlide.mobileLines.join(' ')
                        : currentSlide.fullText}
                    </p>
                  </>
                )}
              </div>
            ) : (
              <h1>{currentSlide.fullText}</h1>
            )}
          </div>

          {/* Circular Tết-bordered class 8A4 photo avatar nestled inside the golden orbiting particle ring */}
          {!isReducedMotion && showCrestAvatar && (
            <div className="fixed left-1/2 top-[44%] sm:top-[45%] z-20 -translate-x-1/2 -translate-y-1/2">
              <ClassAvatarFrame isReducedMotion={isReducedMotion} />
            </div>
          )}

          {/* Quiet eternal keepsake subtitle sitting cleanly beneath the Ten Rings portal */}
          {showCrestCaption && (
            <div
              className={`absolute top-[74%] sm:top-[76%] left-1/2 w-full max-w-md -translate-x-1/2 px-6 text-center ${
                isReducedMotion ? '' : 'animate-soft-rise'
              }`}
            >
              <div
                className="mx-auto mb-3.5 flex items-center justify-center gap-2.5 opacity-80"
                aria-hidden="true"
              >
                <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#f0bd4d]" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#f7d57e]" />
                <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#f0bd4d]" />
              </div>
              <p
                className="text-[14px] sm:text-[15px] font-medium tracking-[0.06em] text-[#ffeec9]"
                style={{ textShadow: '0 2px 14px rgba(18, 2, 4, 0.85)' }}
              >
                Chúc mừng năm mới · Tập thể lớp 8A4
              </p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
