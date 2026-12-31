import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { CLASS_8A4_SLIDES, type WishSlide } from '../data/wishes8A4';

export type ScenePhase = 'closed' | 'shaking' | 'opening' | 'revealed';
export type AmbientLevel = 'calm' | 'gathering' | 'celebration' | 'finale';

export interface NewYearCanvasHandle {
  triggerSequence: (originX?: number, originY?: number) => void;
  launchFirework: (x: number, y: number, isGrand?: boolean) => void;
}

interface NewYearCanvasProps {
  phase: ScenePhase;
  ambientLevel: AmbientLevel;
  isLiteMode: boolean;
  isReducedMotion: boolean;
  onSlideChange?: (slideIndex: number) => void;
  onSlideSettled?: (slideIndex: number) => void;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  colorIdx: number;
}

interface SandParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  spriteIdx: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  delay: number;
  swirlDir: number;
  swirlStrength: number;
  progress: number;
  driftAmp: number;
  driftSpeed: number;
  driftPhase: number;
  isRing: boolean;
  ringAngle: number;
  ringRadius: number;
  ringSpeed: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spriteIdx: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  spriteIdx: number;
  gravity: number;
  drag: number;
  twinkle: number;
  trailX: number;
  trailY: number;
}

interface FireworkRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BlossomPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  kind: 'mai' | 'dao';
  isFullFlower: boolean;
  alpha: number;
}

interface SlideLayout {
  points: Array<{ x: number; y: number; isRing?: boolean; ringAngle?: number; ringRadius?: number }>;
  textCanvas: HTMLCanvasElement;
  centerY: number;
  boxWidth: number;
  boxHeight: number;
  ringCenterY: number;
  ringRadius: number;
}

// 0 ivory-gold, 1 bright gold, 2 amber-gold, 3 warm orange, 4 soft peach-rose
const SPRITE_PALETTE: Array<{ inner: string; mid: string; outer: string }> = [
  { inner: 'rgba(255, 250, 224, 1)', mid: 'rgba(255, 225, 130, 0.72)', outer: 'rgba(255, 200, 80, 0)' },
  { inner: 'rgba(255, 238, 158, 1)', mid: 'rgba(246, 190, 66, 0.76)', outer: 'rgba(235, 145, 30, 0)' },
  { inner: 'rgba(255, 212, 108, 1)', mid: 'rgba(235, 145, 38, 0.72)', outer: 'rgba(205, 92, 22, 0)' },
  { inner: 'rgba(255, 188, 102, 1)', mid: 'rgba(238, 112, 46, 0.68)', outer: 'rgba(190, 52, 26, 0)' },
  { inner: 'rgba(255, 222, 214, 1)', mid: 'rgba(248, 142, 150, 0.68)', outer: 'rgba(220, 72, 92, 0)' },
];

function createGlowSprites(): HTMLCanvasElement[] {
  return SPRITE_PALETTE.map(({ inner, mid, outer }) => {
    const size = 24;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Tight pinpoint core with fast clean falloff so particles look like crisp tiny specs, not blurry blobs
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, inner);
      grad.addColorStop(0.24, inner);
      grad.addColorStop(0.46, mid);
      grad.addColorStop(0.75, outer);
      grad.addColorStop(1, outer);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    return c;
  });
}

function buildSlideLayout(
  slide: WishSlide,
  width: number,
  height: number,
  targetCount: number,
  dpr: number
): SlideLayout {
  const isPortrait = width < 760 || height > width * 1.08;
  const lines = isPortrait ? slide.mobileLines : slide.desktopLines;

  const off = document.createElement('canvas');
  const sampleScale = Math.min(2, dpr);
  off.width = Math.max(1, Math.floor(width * sampleScale));
  off.height = Math.max(1, Math.floor(height * sampleScale));
  const ctx = off.getContext('2d', { willReadFrequently: true });

  // Clean glowing text overlay canvas kept in sync for crisp Vietnamese diacritics when settled
  const textCanvas = document.createElement('canvas');
  textCanvas.width = Math.max(1, Math.floor(width * sampleScale));
  textCanvas.height = Math.max(1, Math.floor(height * sampleScale));
  const tctx = textCanvas.getContext('2d');

  if (!ctx || !tctx) {
    return {
      points: [],
      textCanvas,
      centerY: height * 0.48,
      boxWidth: width * 0.8,
      boxHeight: 180,
      ringCenterY: height * 0.45,
      ringRadius: 110,
    };
  }

  ctx.scale(sampleScale, sampleScale);
  tctx.scale(sampleScale, sampleScale);
  ctx.clearRect(0, 0, width, height);
  tctx.clearRect(0, 0, width, height);

  const displayFont = '"Playfair Display", Georgia, serif';
  const bodyFont = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
  const mainFamily = slide.fontStyle === 'display' ? displayFont : bodyFont;
  const mainWeight = slide.fontStyle === 'display' ? 700 : 600;

  const maxLineWidth = width * (isPortrait ? 0.86 : 0.72);
  const centerY = slide.withCrestRing
    ? isPortrait
      ? height * 0.44
      : height * 0.45
    : isPortrait
      ? height * 0.48
      : height * 0.48;

  // Determine proportional font sizes ensuring zero overflow on narrow screens
  let heroFontSize = 0;
  let bodyFontSize = 0;

  if (slide.withCrestRing) {
    // Eternal avatar crest ring: keep center clear and skip text mask sampling
    heroFontSize = Math.min(isPortrait ? width * 0.25 : Math.min(width * 0.13, height * 0.19), 152);
    heroFontSize = Math.max(66, heroFontSize);
  } else if (slide.heroTop) {
    // Slide 5: Big "8A4" hero + slogan below
    heroFontSize = Math.min(isPortrait ? width * 0.22 : Math.min(width * 0.115, height * 0.16), 132);
    heroFontSize = Math.max(60, heroFontSize);

    bodyFontSize = Math.min(isPortrait ? width * 0.08 : width * 0.048, 56);
    bodyFontSize = Math.max(24, bodyFontSize);
    tctx.font = `700 ${bodyFontSize}px ${displayFont}`;
    const widest = Math.max(...lines.map((l) => tctx.measureText(l).width), 1);
    if (widest > maxLineWidth) {
      bodyFontSize *= maxLineWidth / widest;
    }
  } else {
    const lineCount = Math.max(1, lines.length);
    if (slide.fontStyle === 'display') {
      bodyFontSize = Math.min(isPortrait ? width * 0.1 : Math.min(width * 0.068, height * 0.11), 86);
    } else {
      bodyFontSize = Math.min(
        isPortrait
          ? lineCount >= 4
            ? width * 0.072
            : width * 0.08
          : Math.min(width * 0.046, height * 0.075),
        54
      );
    }
    bodyFontSize = Math.max(22, bodyFontSize);
    tctx.font = `${mainWeight} ${bodyFontSize}px ${mainFamily}`;
    const widest = Math.max(...lines.map((l) => tctx.measureText(l).width), 1);
    if (widest > maxLineWidth) {
      bodyFontSize *= maxLineWidth / widest;
    }
  }

  const lineHeight = bodyFontSize * (slide.fontStyle === 'display' ? 1.38 : 1.48);

  // Draw crisp luminous gold gradient onto textCanvas (revealed softly once particles settle)
  const renderGoldText = (
    target: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    size: number,
    family: string,
    weight: number,
    isMaskOnly: boolean
  ) => {
    target.font = `${weight} ${size}px ${family}`;
    target.textAlign = 'center';
    target.textBaseline = 'middle';

    if (isMaskOnly) {
      target.fillStyle = '#ffffff';
      target.strokeStyle = '#ffffff';
      target.lineWidth = Math.max(1.2, size * 0.032);
      target.fillText(text, x, y);
      target.strokeText(text, x, y);
    } else {
      const grad = target.createLinearGradient(x, y - size * 0.65, x, y + size * 0.65);
      grad.addColorStop(0, '#fff7d6');
      grad.addColorStop(0.5, '#f8cc5a');
      grad.addColorStop(1, '#e19a2a');

      target.save();
      target.shadowColor = 'rgba(255, 196, 72, 0.52)';
      target.shadowBlur = Math.min(22, size * 0.34);
      target.fillStyle = grad;
      target.fillText(text, x, y);
      target.restore();
    }
  };

  let boxHeight = 160;
  let boxWidth = width * 0.72;

  if (slide.withCrestRing) {
    // Keep the center completely clear so the circular Tết class photo avatar shines unobstructed
    boxHeight = heroFontSize * 2.2;
    boxWidth = heroFontSize * 2.4;
  } else if (slide.heroTop) {
    const gap = Math.max(18, heroFontSize * 0.25);
    const totalH = heroFontSize + gap + lines.length * lineHeight;
    const topY = centerY - totalH / 2;
    const heroY = topY + heroFontSize * 0.5;

    renderGoldText(ctx, slide.heroTop, width / 2, heroY, heroFontSize, displayFont, 700, true);
    renderGoldText(tctx, slide.heroTop, width / 2, heroY, heroFontSize, displayFont, 700, false);

    // Subtle hairline ornament between 8A4 and slogan on the crisp overlay
    const sepY = topY + heroFontSize + gap * 0.45;
    tctx.save();
    tctx.strokeStyle = 'rgba(248, 204, 90, 0.6)';
    tctx.lineWidth = 1.2;
    tctx.beginPath();
    tctx.moveTo(width / 2 - 44, sepY);
    tctx.lineTo(width / 2 + 44, sepY);
    tctx.stroke();
    tctx.restore();

    lines.forEach((line, i) => {
      const ly = topY + heroFontSize + gap + (i + 0.5) * lineHeight;
      renderGoldText(ctx, line, width / 2, ly, bodyFontSize, displayFont, 700, true);
      renderGoldText(tctx, line, width / 2, ly, bodyFontSize, displayFont, 700, false);
    });
    boxHeight = totalH;
    boxWidth = maxLineWidth;
  } else {
    const totalH = lines.length * lineHeight;
    const startY = centerY - totalH / 2 + lineHeight * 0.5;
    lines.forEach((line, i) => {
      const ly = startY + i * lineHeight;
      renderGoldText(ctx, line, width / 2, ly, bodyFontSize, mainFamily, mainWeight, true);
      renderGoldText(tctx, line, width / 2, ly, bodyFontSize, mainFamily, mainWeight, false);
    });
    boxHeight = totalH;
    boxWidth = maxLineWidth;
  }

  // Skip expensive offscreen pixel readback when rendering the pure orbital crest ring
  const candidates: Array<{ x: number; y: number }> = [];
  if (!slide.withCrestRing) {
    const imgData = ctx.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(2, Math.floor(sampleScale * (width < 520 ? 2.25 : 2.75)));
    for (let py = 0; py < off.height; py += step) {
      for (let px = 0; px < off.width; px += step) {
        if (imgData[(py * off.width + px) * 4 + 3] > 105) {
          candidates.push({ x: px / sampleScale, y: py / sampleScale });
        }
      }
    }

    // Shuffle organic distribution
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }
  }

  const ringRadius = Math.min(isPortrait ? width * 0.37 : Math.min(width * 0.21, height * 0.28), 202);
  const ringTargetCount = slide.withCrestRing ? Math.floor(targetCount * 0.55) : 0;
  const textTargetCount = slide.withCrestRing ? 0 : targetCount;

  const points: Array<{
    x: number;
    y: number;
    isRing?: boolean;
    ringAngle?: number;
    ringRadius?: number;
  }> = [];

  if (!slide.withCrestRing && candidates.length > 0) {
    if (candidates.length >= textTargetCount) {
      for (let i = 0; i < textTargetCount; i++) {
        points.push(candidates[i]);
      }
    } else {
      for (let i = 0; i < candidates.length; i++) {
        points.push(candidates[i]);
      }
      const needed = textTargetCount - candidates.length;
      for (let i = 0; i < needed; i++) {
        const base = candidates[i % candidates.length];
        points.push({
          x: base.x + (Math.random() - 0.5) * 2.2,
          y: base.y + (Math.random() - 0.5) * 2.2,
        });
      }
    }
  }

  // Add ornate double-ring golden particle halo orbiting the circular class 8A4 photo avatar
  if (slide.withCrestRing) {
    for (let i = 0; i < ringTargetCount; i++) {
      const layer = i % 3;
      const angle = (Math.PI * 2 * i) / ringTargetCount + (Math.random() - 0.5) * 0.09;
      const rOffset =
        layer === 0
          ? 12 + (Math.random() - 0.5) * 8
          : layer === 1
            ? (Math.random() - 0.5) * 6
            : -8 + (Math.random() - 0.5) * 4;
      const rad = ringRadius + rOffset;
      points.push({
        x: width / 2 + Math.cos(angle) * rad,
        y: centerY + Math.sin(angle) * rad,
        isRing: true,
        ringAngle: angle,
        ringRadius: rad,
      });
    }
  }

  return {
    points,
    textCanvas,
    centerY,
    boxWidth,
    boxHeight,
    ringCenterY: centerY,
    ringRadius,
  };
}

export const NewYearCanvas = forwardRef<NewYearCanvasHandle, NewYearCanvasProps>(
  function NewYearCanvas(
    { phase, ambientLevel, isLiteMode, isReducedMotion, onSlideChange, onSlideSettled },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const phaseRef = useRef<ScenePhase>(phase);
    const ambientRef = useRef<AmbientLevel>(ambientLevel);
    const liteRef = useRef<boolean>(isLiteMode);
    const reducedRef = useRef<boolean>(isReducedMotion);
    const onSlideChangeRef = useRef(onSlideChange);
    const onSlideSettledRef = useRef(onSlideSettled);

    phaseRef.current = phase;
    ambientRef.current = ambientLevel;
    liteRef.current = isLiteMode;
    reducedRef.current = isReducedMotion;
    onSlideChangeRef.current = onSlideChange;
    onSlideSettledRef.current = onSlideSettled;

    const simRef = useRef<{
      width: number;
      height: number;
      dpr: number;
      sprites: HTMLCanvasElement[];
      stars: Star[];
      motes: AmbientMote[];
      sand: SandParticle[];
      sparks: FireworkSpark[];
      rings: FireworkRing[];
      petals: BlossomPetal[];
      ambientFwTimer: number;
      lastFrameTime: number;
      raysOpacity: number;
      petalVisibility: number;
      // Slide choreography state
      active: boolean;
      slideIndex: number;
      slideStage: 'idle' | 'burst' | 'holding' | 'dispersing';
      stageTime: number;
      currentLayout: SlideLayout | null;
      textOverlayOpacity: number;
      settledSignaled: boolean;
      layoutWidth: number;
      layoutHeight: number;
    }>({
      width: 0,
      height: 0,
      dpr: 1,
      sprites: [],
      stars: [],
      motes: [],
      sand: [],
      sparks: [],
      rings: [],
      petals: [],
      ambientFwTimer: 1.8,
      lastFrameTime: 0,
      raysOpacity: 0,
      petalVisibility: 0.25,
      active: false,
      slideIndex: 0,
      slideStage: 'idle',
      stageTime: 0,
      currentLayout: null,
      textOverlayOpacity: 0,
      settledSignaled: false,
      layoutWidth: 0,
      layoutHeight: 0,
    });

    const getParticleCount = (w: number, lite: boolean): number => {
      if (lite) return w < 520 ? 1700 : 2300;
      if (w < 460) return 2800;
      if (w < 900) return 3500;
      return 4200;
    };

    const spawnFireworkAt = (x: number, y: number, isGrand = false) => {
      const sim = simRef.current;
      const lite = liteRef.current;
      const reduced = reducedRef.current;

      const paletteChoices = [
        [0, 1, 2], // champagne gold
        [1, 2, 3], // warm amber
        [0, 1, 4], // peach-gold blossom
        [0, 3, 4], // soft coral & ivory
      ];
      const colors = paletteChoices[Math.floor(Math.random() * paletteChoices.length)];

      const maxSparks = lite ? 160 : 420;
      if (sim.sparks.length > maxSparks) {
        sim.sparks.splice(0, sim.sparks.length - maxSparks + 36);
      }

      const count = reduced ? 16 : isGrand ? (lite ? 34 : 62) : lite ? 20 : 38;

      sim.rings.push({
        x,
        y,
        radius: 5,
        maxRadius: isGrand ? (lite ? 80 : 115) : 70,
        life: 0,
        maxLife: reduced ? 0.5 : 0.72,
        color: colors.includes(4) ? 'rgba(255, 198, 200,' : 'rgba(255, 224, 130,',
      });

      const baseSpeed = isGrand ? (lite ? 145 : 195) : 120;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
        const speedLayer = i % 3 === 0 ? 0.55 : i % 3 === 1 ? 0.85 : 1.08;
        const speed = baseSpeed * speedLayer * (0.72 + Math.random() * 0.5);
        const spriteIdx = colors[Math.floor(Math.random() * colors.length)];

        sim.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed * (reduced ? 0.35 : 1),
          vy: Math.sin(angle) * speed * (reduced ? 0.35 : 1),
          life: 0,
          maxLife: reduced ? 0.85 : 1.15 + Math.random() * 0.85,
          size: (isGrand ? 5.2 : 4.2) + Math.random() * 4.4,
          spriteIdx,
          gravity: reduced ? 10 : 68 + Math.random() * 26,
          drag: 0.968 + Math.random() * 0.012,
          twinkle: Math.random() * Math.PI * 2,
          trailX: x,
          trailY: y,
        });
      }
    };

    /** Assigns current particles to a target SlideLayout for smooth morphing */
    const assignSlideTargets = (slideIdx: number, isInitialBurst: boolean, originX?: number, originY?: number) => {
      const sim = simRef.current;
      const slide = CLASS_8A4_SLIDES[slideIdx];
      if (!slide || sim.width === 0 || sim.height === 0) return;

      const count = getParticleCount(sim.width, liteRef.current);
      const layout = buildSlideLayout(slide, sim.width, sim.height, count, sim.dpr);
      sim.currentLayout = layout;
      sim.layoutWidth = sim.width;
      sim.layoutHeight = sim.height;
      sim.slideIndex = slideIdx;
      sim.slideStage = 'burst';
      sim.stageTime = 0;
      sim.settledSignaled = false;
      sim.textOverlayOpacity = 0;

      const ox = originX ?? sim.width / 2;
      const oy = originY ?? sim.height * 0.49;

      // Ensure particle pool matches target point count cleanly
      const points = layout.points;
      const prevLen = sim.sand.length;
      const nextSand: SandParticle[] = [];

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const normX = Math.abs(pt.x - sim.width / 2) / Math.max(1, sim.width * 0.45);
        const r = Math.random();
        const spriteIdx = r < 0.24 ? 0 : r < 0.68 ? 1 : r < 0.92 ? 2 : 3;

        if (isInitialBurst || prevLen === 0) {
          const spread = (Math.random() - 0.5) * Math.PI * 1.18;
          const speed = 155 + Math.random() * (sim.height < 680 ? 310 : 410);
          nextSand.push({
            x: ox + (Math.random() - 0.5) * 60,
            y: oy + (Math.random() - 0.5) * 28,
            vx: Math.sin(spread) * speed * 0.85,
            vy: -Math.abs(Math.cos(spread)) * speed - 95 - Math.random() * 145,
            tx: pt.x,
            ty: pt.y,
            size: (liteRef.current ? 3.0 : 2.3) + Math.random() * 2.2,
            spriteIdx,
            alpha: 0.9,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 2.6 + Math.random() * 4.2,
            delay: 0.3 + normX * 0.35 + Math.random() * 0.52,
            swirlDir: Math.random() > 0.5 ? 1 : -1,
            swirlStrength: 34 + Math.random() * 78,
            progress: 0,
            driftAmp: pt.isRing ? 0.9 : 0.36 + Math.random() * 0.72,
            driftSpeed: 1.1 + Math.random() * 1.7,
            driftPhase: Math.random() * Math.PI * 2,
            isRing: Boolean(pt.isRing),
            ringAngle: pt.ringAngle ?? 0,
            ringRadius: pt.ringRadius ?? 120,
            ringSpeed: (i % 3 === 0 ? -0.18 : 0.14) * (0.85 + Math.random() * 0.3),
          });
        } else {
          // Reuse existing particle positions for seamless morphing between wishes!
          const existing = sim.sand[i % prevLen];
          const swirlAngle = Math.atan2(existing.y - sim.height * 0.48, existing.x - sim.width / 2);
          const kickAngle = swirlAngle + (existing.swirlDir * Math.PI) / 2.6;
          const kick = 55 + Math.random() * 115;
          nextSand.push({
            ...existing,
            vx: Math.cos(kickAngle) * kick,
            vy: Math.sin(kickAngle) * kick - 48 - Math.random() * 55,
            tx: pt.x,
            ty: pt.y,
            delay: 0.08 + normX * 0.32 + Math.random() * 0.42,
            progress: 0,
            driftAmp: pt.isRing ? 0.9 : 0.36 + Math.random() * 0.72,
            isRing: Boolean(pt.isRing),
            ringAngle: pt.ringAngle ?? 0,
            ringRadius: pt.ringRadius ?? 120,
            ringSpeed: (i % 3 === 0 ? -0.18 : 0.14) * (0.85 + Math.random() * 0.3),
          });
        }
      }

      sim.sand = nextSand;
      onSlideChangeRef.current?.(slideIdx);
    };

    /** Non-destructively updates layout target coordinates on resize or font load without resetting active stage timers */
    const refreshLayoutTargets = () => {
      const sim = simRef.current;
      if (!sim.active || reducedRef.current || sim.sand.length === 0) return;
      const slide = CLASS_8A4_SLIDES[sim.slideIndex];
      if (!slide || sim.width === 0 || sim.height === 0) return;

      const count = getParticleCount(sim.width, liteRef.current);
      const refreshed = buildSlideLayout(slide, sim.width, sim.height, count, sim.dpr);
      sim.currentLayout = refreshed;
      sim.layoutWidth = sim.width;
      sim.layoutHeight = sim.height;

      const len = Math.min(sim.sand.length, refreshed.points.length);
      for (let i = 0; i < len; i++) {
        const pt = refreshed.points[i];
        sim.sand[i].tx = pt.x;
        sim.sand[i].ty = pt.y;
        sim.sand[i].isRing = Boolean(pt.isRing);
        if (pt.isRing && typeof pt.ringRadius === 'number') {
          sim.sand[i].ringRadius = pt.ringRadius;
        }
        if (pt.isRing && typeof pt.ringAngle === 'number') {
          sim.sand[i].ringAngle = pt.ringAngle;
        }
      }
    };

    useImperativeHandle(ref, () => ({
      triggerSequence: (originX?: number, originY?: number) => {
        const sim = simRef.current;
        sim.active = true;
        if (reducedRef.current) {
          onSlideChangeRef.current?.(0);
          return;
        }
        assignSlideTargets(0, true, originX, originY);
      },
      launchFirework: (x: number, y: number, isGrand = false) => {
        spawnFireworkAt(x, y, isGrand);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sim = simRef.current;
      sim.sprites = createGlowSprites();

      const seedAmbientEntities = () => {
        const w = sim.width;
        const h = sim.height;
        const lite = liteRef.current;

        const starCount = lite ? 34 : w < 520 ? 50 : 82;
        sim.stars = Array.from({ length: starCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h * 0.85,
          radius: 0.6 + Math.random() * 1.45,
          baseAlpha: 0.2 + Math.random() * 0.48,
          phase: Math.random() * Math.PI * 2,
          speed: 0.9 + Math.random() * 2.1,
          colorIdx: Math.random() < 0.72 ? 0 : 1,
        }));

        const moteCount = lite ? 18 : 38;
        sim.motes = Array.from({ length: moteCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 10,
          vy: -8 - Math.random() * 14,
          size: 2.0 + Math.random() * 3.2,
          spriteIdx: Math.random() < 0.6 ? 1 : 0,
          alpha: 0.22 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 2.4,
        }));

        const petalCount = lite ? 7 : w < 520 ? 11 : 15;
        sim.petals = Array.from({ length: petalCount }, () => {
          const kind: 'mai' | 'dao' = Math.random() < 0.52 ? 'mai' : 'dao';
          return {
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.42) * 16,
            vy: 16 + Math.random() * 22,
            size: 5 + Math.random() * 4.8,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 1.1,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.8 + Math.random() * 1.2,
            swayAmp: 12 + Math.random() * 20,
            kind,
            isFullFlower: Math.random() < 0.28,
            alpha: 0.36 + Math.random() * 0.36,
          };
        });
      };

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, liteRef.current ? 1.5 : 2);
        sim.width = w;
        sim.height = h;
        sim.dpr = dpr;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        seedAmbientEntities();
        if (
          sim.active &&
          !reducedRef.current &&
          (Math.abs(w - sim.layoutWidth) > 24 || Math.abs(h - sim.layoutHeight) > 24)
        ) {
          refreshLayoutTargets();
        }
      };

      resize();
      window.addEventListener('resize', resize);

      // Re-sample active text slide once Google Fonts finish loading so Vietnamese diacritics are exact
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          const slide = CLASS_8A4_SLIDES[sim.slideIndex];
          if (sim.active && !reducedRef.current && slide && !slide.withCrestRing) {
            refreshLayoutTargets();
          }
        });
      }

      const drawBlossomPetal = (p: BlossomPetal, alphaFactor: number) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha * alphaFactor;

        if (p.isFullFlower) {
          const r = p.size * 0.6;
          ctx.fillStyle = p.kind === 'mai' ? '#f8cf58' : '#f7a1b1';
          for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -r * 0.9, r * 0.56, r * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = p.kind === 'mai' ? '#c8581d' : '#b82545';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.kind === 'mai' ? '#fad66b' : '#f7aab9';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.44, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      let rafId = 0;
      sim.lastFrameTime = performance.now();

      const render = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - sim.lastFrameTime) / 1000));
        sim.lastFrameTime = now;
        const t = now * 0.001;

        const w = sim.width;
        const h = sim.height;
        const currentPhase = phaseRef.current;
        const currentAmbient = ambientRef.current;
        const reduced = reducedRef.current;
        const lite = liteRef.current;

        // 1. Rich warm New Year's Eve night sky gradient
        const bgGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.47,
          Math.min(w, h) * 0.06,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.8
        );
        if (currentPhase === 'revealed') {
          bgGrad.addColorStop(0, '#5a1310');
          bgGrad.addColorStop(0.38, '#36080e');
          bgGrad.addColorStop(0.74, '#1f0409');
          bgGrad.addColorStop(1, '#110205');
        } else {
          bgGrad.addColorStop(0, '#4f1010');
          bgGrad.addColorStop(0.4, '#30070d');
          bgGrad.addColorStop(0.78, '#1b0308');
          bgGrad.addColorStop(1, '#110205');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // 2. Subtle rotating warm golden light rays behind the greeting & finale
        const targetRays =
          currentAmbient === 'celebration' || currentAmbient === 'finale' ? 1 : 0;
        sim.raysOpacity += (targetRays - sim.raysOpacity) * Math.min(1, dt * 1.1);

        if (sim.raysOpacity > 0.01 && !lite) {
          ctx.save();
          ctx.globalAlpha = sim.raysOpacity;
          ctx.translate(w * 0.5, sim.currentLayout?.centerY ?? h * 0.46);
          ctx.rotate(reduced ? 0 : t * 0.024);
          const rayCount = 10;
          const rayLen = Math.max(w, h) * 0.66;
          for (let i = 0; i < rayCount; i++) {
            const angle = (i / rayCount) * Math.PI * 2;
            ctx.save();
            ctx.rotate(angle);
            const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
            rg.addColorStop(0, 'rgba(255, 206, 102, 0.062)');
            rg.addColorStop(0.55, 'rgba(240, 148, 42, 0.018)');
            rg.addColorStop(1, 'rgba(240, 148, 42, 0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(rayLen, -rayLen * 0.14);
            ctx.lineTo(rayLen, rayLen * 0.14);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }

        // 3. Twinkling stars in the night sky
        for (let i = 0; i < sim.stars.length; i++) {
          const s = sim.stars[i];
          const tw = reduced ? 1 : 0.6 + 0.4 * Math.sin(t * s.speed + s.phase);
          ctx.globalAlpha = s.baseAlpha * tw;
          ctx.fillStyle = s.colorIdx === 0 ? '#ffe8b5' : '#ffcf8f';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 4. Safe-margin ambient fireworks (high sky & outer edges so wishes stay 100% readable)
        if (!reduced && (currentAmbient === 'calm' || currentAmbient === 'finale')) {
          sim.ambientFwTimer -= dt;
          if (sim.ambientFwTimer <= 0) {
            const side = Math.random() < 0.5;
            const fx =
              currentAmbient === 'finale'
                ? side
                  ? w * (0.14 + Math.random() * 0.16)
                  : w * (0.7 + Math.random() * 0.16)
                : side
                  ? w * (0.15 + Math.random() * 0.14)
                  : w * (0.71 + Math.random() * 0.14);
            const fy = h * (0.13 + Math.random() * 0.13);
            spawnFireworkAt(fx, fy, false);
            sim.ambientFwTimer =
              currentAmbient === 'finale'
                ? (lite ? 4.8 : 3.6) + Math.random() * 2.2
                : (lite ? 4.8 : 3.4) + Math.random() * 2.4;
          }
        }

        // 5. Ambient floating golden dust motes
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < sim.motes.length; i++) {
          const m = sim.motes[i];
          if (!reduced) {
            m.x += m.vx * dt + Math.sin(t * 0.8 + m.phase) * 6 * dt;
            m.y += m.vy * dt;
            if (m.y < -18) {
              m.y = h + 16;
              m.x = Math.random() * w;
            }
            if (m.x < -20) m.x = w + 18;
            if (m.x > w + 20) m.x = -18;
          }
          const pulse = reduced ? 1 : 0.58 + 0.42 * Math.sin(t * m.speed + m.phase);
          ctx.globalAlpha = m.alpha * pulse;
          const sprite = sim.sprites[m.spriteIdx];
          ctx.drawImage(sprite, m.x - m.size / 2, m.y - m.size / 2, m.size, m.size);
        }

        // 6. Firework glow rings
        for (let i = sim.rings.length - 1; i >= 0; i--) {
          const r = sim.rings[i];
          r.life += dt;
          if (r.life >= r.maxLife) {
            sim.rings.splice(i, 1);
            continue;
          }
          const p = r.life / r.maxLife;
          const ease = 1 - Math.pow(1 - p, 3);
          r.radius = r.maxRadius * ease;
          ctx.globalAlpha = 1;
          ctx.strokeStyle = `${r.color}${((1 - p) * 0.34).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, 2.1 * (1 - p));
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 7. Firework sparks with soft trailing streak
        for (let i = sim.sparks.length - 1; i >= 0; i--) {
          const sp = sim.sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sim.sparks.splice(i, 1);
            continue;
          }
          sp.trailX = sp.x;
          sp.trailY = sp.y;

          const dragFactor = Math.pow(sp.drag, dt * 60);
          sp.vx *= dragFactor;
          sp.vy = sp.vy * dragFactor + sp.gravity * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;

          const p = sp.life / sp.maxLife;
          const fade = Math.pow(1 - p, 1.48);
          const twinkle = reduced ? 1 : 0.72 + 0.28 * Math.sin(t * 16 + sp.twinkle);

          ctx.globalAlpha = fade * 0.38 * twinkle;
          ctx.strokeStyle = sp.spriteIdx === 4 ? '#ffd0d4' : '#ffdd88';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sp.trailX, sp.trailY);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();

          ctx.globalAlpha = fade * twinkle;
          const sz = sp.size * (0.55 + 0.45 * (1 - p));
          ctx.drawImage(sim.sprites[sp.spriteIdx], sp.x - sz / 2, sp.y - sz / 2, sz, sz);
        }

        // 8. Golden Sand Morphing Text Engine across all 5 wishes + eternal 8A4 crest
        if (!reduced && sim.active && sim.sand.length > 0 && sim.currentLayout) {
          const slide = CLASS_8A4_SLIDES[sim.slideIndex];
          const isFinalSlide = sim.slideIndex === CLASS_8A4_SLIDES.length - 1;
          sim.stageTime += dt;

          const layout = sim.currentLayout;

          // Gentle warm aura halo behind the active wish for effortless contrast on mobile
          const haloStrength =
            sim.slideStage === 'dispersing'
              ? Math.max(0.06, 0.24 * (1 - sim.stageTime / 0.72))
              : Math.min(0.24, 0.08 + sim.stageTime * 0.12);
          const rx = Math.max(180, layout.boxWidth * 0.62);
          const ry = Math.max(120, layout.boxHeight * 0.85);
          ctx.globalAlpha = 1;
          const hg = ctx.createRadialGradient(w * 0.5, layout.centerY, rx * 0.06, w * 0.5, layout.centerY, rx);
          hg.addColorStop(0, `rgba(255, 198, 76, ${haloStrength.toFixed(3)})`);
          hg.addColorStop(0.55, `rgba(220, 108, 30, ${(haloStrength * 0.34).toFixed(3)})`);
          hg.addColorStop(1, 'rgba(220, 108, 30, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.ellipse(w * 0.5, layout.centerY, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          // Crisp luminous golden text core fades IN once particles lock so every Vietnamese word pops cleanly
          const targetCoreOpacity =
            !slide.withCrestRing && sim.slideStage === 'holding' ? 0.9 : 0;
          const fadeRate = sim.slideStage === 'dispersing' ? 5.2 : 2.5;
          sim.textOverlayOpacity +=
            (targetCoreOpacity - sim.textOverlayOpacity) * Math.min(1, dt * fadeRate);

          if (!slide.withCrestRing && sim.textOverlayOpacity > 0.01) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = sim.textOverlayOpacity;
            ctx.drawImage(layout.textCanvas, 0, 0, w, h);
            ctx.restore();
          }

          let settledCount = 0;

          for (let i = 0; i < sim.sand.length; i++) {
            const p = sim.sand[i];

            if (sim.slideStage === 'dispersing') {
              // Dissolve smoothly outward & upward in a swirling golden ribbon
              const swirlAngle = Math.atan2(p.y - layout.centerY, p.x - w / 2);
              const tangX = -Math.sin(swirlAngle) * p.swirlDir;
              const tangY = Math.cos(swirlAngle) * p.swirlDir;
              p.vx += (tangX * 145 + (p.x - w / 2) * 0.32) * dt;
              p.vy += (tangY * 115 - 65) * dt;
              p.vx *= Math.pow(0.975, dt * 60);
              p.vy *= Math.pow(0.975, dt * 60);
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.progress = Math.max(0, p.progress - dt * 2.5);
            } else if (sim.stageTime < p.delay) {
              // Rising swirling golden sand ribbon before converging
              p.vx *= Math.pow(0.972, dt * 60);
              p.vy = p.vy * Math.pow(0.972, dt * 60) + (sim.slideIndex === 0 ? 115 : 22) * dt;
              const swirlPush =
                Math.sin(sim.stageTime * 4.5 + p.twinklePhase) * p.swirlStrength * p.swirlDir;
              p.x += (p.vx + swirlPush) * dt;
              p.y += p.vy * dt;
            } else {
              // Compute living target (orbit gently if part of the eternal 8A4 ring crest)
              let targetX = p.tx;
              let targetY = p.ty;
              if (p.isRing && sim.slideStage === 'holding') {
                p.ringAngle += p.ringSpeed * dt;
                targetX = w / 2 + Math.cos(p.ringAngle) * p.ringRadius;
                targetY = layout.ringCenterY + Math.sin(p.ringAngle) * p.ringRadius;
              }

              const dx = targetX - p.x;
              const dy = targetY - p.y;
              const dist = Math.hypot(dx, dy);

              if (dist > 2.5 && !p.isRing) {
                const pull = Math.min(1, 0.068 + (sim.stageTime - p.delay) * 0.095);
                const swirlFade = Math.min(1, dist / 140);
                const nx = -dy / (dist || 1);
                const ny = dx / (dist || 1);
                const stepLerp = 1 - Math.pow(1 - pull, dt * 60);
                p.x += (dx + nx * p.swirlDir * 12 * swirlFade) * stepLerp;
                p.y += (dy + ny * p.swirlDir * 12 * swirlFade) * stepLerp;
                p.vx = dx * 0.45;
                p.vy = dy * 0.45;
              } else if (dist > 2.8 && p.isRing) {
                const pull = Math.min(1, 0.072 + (sim.stageTime - p.delay) * 0.09);
                const stepLerp = 1 - Math.pow(1 - pull, dt * 60);
                p.x += dx * stepLerp;
                p.y += dy * stepLerp;
              } else {
                settledCount++;
                p.progress = Math.min(1, p.progress + dt * 2.2);
                const oscX = Math.sin(t * p.driftSpeed + p.driftPhase) * p.driftAmp;
                const oscY = Math.cos(t * p.driftSpeed * 0.85 + p.driftPhase) * p.driftAmp * 0.85;
                p.x += (targetX + oscX - p.x) * Math.min(1, dt * 9);
                p.y += (targetY + oscY - p.y) * Math.min(1, dt * 9);
              }
            }

            const twinkle = 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
            // Tiny crisp sand specks: brighter during swirl/morph, delicate shimmer when text is locked
            const settledDim = p.isRing ? 0.96 : 0.58 + (1 - sim.textOverlayOpacity) * 0.42;
            const ringBoost = p.isRing ? 1.35 : 1;
            const sz =
              p.size *
              ringBoost *
              (p.progress > 0.5 ? 0.78 + twinkle * 0.32 : 0.95 + twinkle * 0.25);
            ctx.globalAlpha = Math.min(1, p.alpha * settledDim * (0.58 + twinkle * 0.42));
            ctx.drawImage(sim.sprites[p.spriteIdx], p.x - sz / 2, p.y - sz / 2, sz, sz);
          }

          // Slide state machine transitions
          if (sim.slideStage === 'burst') {
            if (settledCount > sim.sand.length * 0.62 || sim.stageTime > 2.25) {
              sim.slideStage = 'holding';
              sim.stageTime = 0;
              if (!sim.settledSignaled) {
                sim.settledSignaled = true;
                onSlideSettledRef.current?.(sim.slideIndex);
              }
            }
          } else if (sim.slideStage === 'holding' && !isFinalSlide) {
            if (sim.stageTime >= slide.holdSeconds) {
              sim.slideStage = 'dispersing';
              sim.stageTime = 0;
            }
          } else if (sim.slideStage === 'dispersing') {
            if (sim.stageTime >= 0.74) {
              const nextIdx = sim.slideIndex + 1;
              if (nextIdx < CLASS_8A4_SLIDES.length) {
                assignSlideTargets(nextIdx, false);
              }
            }
          }
        }

        // 9. Switch back to normal blending for drifting hoa mai / hoa đào petals
        const targetPetalVis =
          currentAmbient === 'celebration' || currentAmbient === 'finale'
            ? 0.95
            : currentAmbient === 'gathering'
              ? 0.22
              : 0.38;
        sim.petalVisibility += (targetPetalVis - sim.petalVisibility) * Math.min(1, dt * 1.1);

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        for (let i = 0; i < sim.petals.length; i++) {
          const p = sim.petals[i];
          if (!reduced) {
            p.y += p.vy * dt;
            p.x += (p.vx + Math.sin(t * p.swaySpeed + p.swayPhase) * p.swayAmp) * dt;
            p.rotation += p.rotSpeed * dt;
            if (p.y > h + 24) {
              p.y = -20;
              p.x = Math.random() * w;
            }
            if (p.x < -30) p.x = w + 26;
            if (p.x > w + 30) p.x = -26;
          }
          // Keep petals softly framing corners & lower edges so center wishes read cleanly
          const petalAlphaFactor =
            i < 5 ? Math.max(0.5, sim.petalVisibility) : sim.petalVisibility * 0.85;
          if (petalAlphaFactor > 0.03) {
            drawBlossomPetal(p, petalAlphaFactor);
          }
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full block"
        aria-hidden="true"
      />
    );
  }
);
