import { useEffect, useRef } from 'react';

interface FragranceParticlesCanvasProps {
  /** Accent color hex used for glowing gold/botanical dust specks. */
  accentHex?: string;
  /** Secondary mist tint hex. */
  mistHex?: string;
  /** Number of ambient particles (capped for mobile smoothness). */
  count?: number;
  /** 0..1 intensity multiplier for fragrance spray dispersion. */
  burstIntensity?: number;
  /** Normalized origin (0..1) inside canvas for emerging mist particles. */
  originX?: number;
  originY?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  isMist: boolean;
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return '212, 175, 55';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

/**
 * Pure Canvas 2D ambient dust and fragrance-mist layer.
 * Strictly avoids WebGL/WebGPU/Three.js, caps DPR at 2, pauses off-screen,
 * and respects prefers-reduced-motion.
 */
export function FragranceParticlesCanvas({
  accentHex = '#D4AF37',
  mistHex = '#F5F1E8',
  count = 42,
  burstIntensity = 0,
  originX = 0.5,
  originY = 0.36,
  className = '',
}: FragranceParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(burstIntensity);
  const originRef = useRef({ x: originX, y: originY });

  useEffect(() => {
    burstRef.current = burstIntensity;
  }, [burstIntensity]);

  useEffect(() => {
    originRef.current = { x: originX, y: originY };
  }, [originX, originY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = canvas.clientWidth || 1;
    let height = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const accentRgb = hexToRgb(accentHex);
    const mistRgb = hexToRgb(mistHex);
    const safeCount = Math.min(72, Math.max(12, count));

    const spawn = (isMist: boolean, initial = false): Particle => {
      if (isMist) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
        const speed = 0.45 + Math.random() * 1.45;
        return {
          x: originRef.current.x * width + (Math.random() - 0.5) * 18,
          y: originRef.current.y * height + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          size: 4 + Math.random() * 14,
          alpha: 0.06 + Math.random() * 0.14,
          life: initial ? Math.random() * 90 : 0,
          maxLife: 80 + Math.random() * 90,
          isMist: true,
        };
      }
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + Math.random() * 24,
        vx: (Math.random() - 0.5) * 0.26,
        vy: -(0.12 + Math.random() * 0.34),
        size: 0.9 + Math.random() * 2.2,
        alpha: 0.2 + Math.random() * 0.55,
        life: initial ? Math.random() * 220 : 0,
        maxLife: 240 + Math.random() * 260,
        isMist: false,
      };
    };

    // Pre-render soft mist sprite once to avoid per-frame createRadialGradient cost
    const spriteSize = 64;
    const mistSprite = document.createElement('canvas');
    mistSprite.width = spriteSize;
    mistSprite.height = spriteSize;
    const sctx = mistSprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(
        spriteSize / 2,
        spriteSize / 2,
        0,
        spriteSize / 2,
        spriteSize / 2,
        spriteSize / 2,
      );
      grad.addColorStop(0, `rgba(${mistRgb}, 0.9)`);
      grad.addColorStop(0.5, `rgba(${accentRgb}, 0.42)`);
      grad.addColorStop(1, `rgba(${mistRgb}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, spriteSize, spriteSize);
    }

    const particles: Particle[] = [
      ...Array.from({ length: safeCount }, () => spawn(false, true)),
      ...Array.from({ length: 14 }, () => spawn(true, true)),
    ];

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const burst = Math.max(0, Math.min(1, burstRef.current));

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx * (p.isMist ? 1 + burst * 0.9 : 1);
        p.y += p.vy * (p.isMist ? 1 + burst * 0.8 : 1);

        if (p.life >= p.maxLife || p.y < -32 || p.x < -32 || p.x > width + 32) {
          particles[i] = spawn(p.isMist);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fade = Math.sin(progress * Math.PI);

        if (p.isMist) {
          if (burst <= 0.04) continue;
          const r = p.size * (0.85 + progress * 1.65);
          ctx.globalAlpha = Math.min(0.85, p.alpha * fade * burst * 1.25);
          ctx.drawImage(mistSprite, p.x - r, p.y - r, r * 2, r * 2);
        } else {
          ctx.globalAlpha = Math.min(0.95, p.alpha * fade * (0.75 + burst * 0.45));
          ctx.fillStyle = `rgb(${accentRgb})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReduced) {
      renderFrame();
      return () => {
        ro.disconnect();
      };
    }

    let rafId = 0;
    let visible = true;
    let running = false;

    const loop = () => {
      if (!visible || document.hidden) {
        running = false;
        rafId = 0;
        return;
      }
      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
    };
  }, [accentHex, mistHex, count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
