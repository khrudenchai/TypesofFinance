import { useEffect, useRef } from 'react';

interface RibbonConfettiProps {
  active: boolean;
}

interface RibbonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  color: string;
  opacity: number;
}

const RIBBON_COLORS = [
  '#0071E3',
  '#34C759',
  '#FF9500',
  '#FF2D55',
  '#5856D6',
  '#FFCC00',
  '#00C7BE',
];

export default function RibbonConfetti({ active }: RibbonConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: RibbonParticle[] = [];
    const total = 110;
    const originXLeft = canvas.width * 0.25;
    const originXRight = canvas.width * 0.75;
    const originY = canvas.height * 0.55;

    for (let i = 0; i < total; i++) {
      const fromLeft = i % 2 === 0;
      const spreadAngle = (Math.random() - 0.5) * 1.4;
      const speed = 7 + Math.random() * 11;
      particles.push({
        x: fromLeft ? originXLeft : originXRight,
        y: originY + (Math.random() - 0.5) * 80,
        vx: (fromLeft ? 1 : -1) * Math.sin(spreadAngle) * speed + (Math.random() - 0.5) * 6,
        vy: -Math.cos(spreadAngle * 0.5) * speed - Math.random() * 4,
        width: 8 + Math.random() * 8,
        height: 16 + Math.random() * 16,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.08 + Math.random() * 0.08,
        color: RIBBON_COLORS[i % RIBBON_COLORS.length],
        opacity: 1,
      });
    }

    let animationFrameId = 0;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let aliveCount = 0;
      for (const p of particles) {
        p.vy += 0.24; // gravity
        p.vx *= 0.99; // air drag
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        if (frame > 95) {
          p.opacity = Math.max(0, p.opacity - 0.02);
        }

        if (p.opacity > 0 && p.y < canvas.height + 60) {
          aliveCount++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          const scaleX = Math.cos(p.tilt);
          ctx.scale(scaleX, 1);

          // Draw curved ribbon strip
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.width / 2, -p.height / 2);
          ctx.quadraticCurveTo(p.width * 0.35, 0, -p.width / 2, p.height / 2);
          ctx.lineTo(p.width / 2, p.height / 2);
          ctx.quadraticCurveTo(p.width * 0.85, 0, p.width / 2, -p.height / 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (aliveCount > 0 && frame < 200) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120]"
    />
  );
}
