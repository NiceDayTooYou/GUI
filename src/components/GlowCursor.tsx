import { useEffect, useRef } from 'react';

type Point = { x: number; y: number; t: number };
type Smoke = { x: number; y: number; vx: number; vy: number; r: number; t: number; life: number };

export default function GlowCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    let points: Point[] = [];
    let smoke: Smoke[] = [];
    const MAX_SMOKE = 120;
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      points.push({ x: e.clientX, y: e.clientY, t: now });
      for (let i = 0; i < 2; i++) {
        if (smoke.length >= MAX_SMOKE) smoke.shift();
        smoke.push({
          x: e.clientX + (Math.random() - 0.5) * 14,
          y: e.clientY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.25 - Math.random() * 0.45,
          r: 12 + Math.random() * 18,
          t: now,
          life: 1200,
        });
      }
    };
    window.addEventListener('mousemove', onMove);
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const now = performance.now();
      points = points.filter((p) => now - p.t < 600);
      smoke = smoke.filter((s) => now - s.t < s.life);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of smoke) {
        const age = (now - s.t) / s.life;
        const alpha = Math.max(0, 1 - age) * 0.16;
        const r = s.r * (1 + age * 2.2);
        const x = s.x + s.vx * (now - s.t) * 0.06;
        const y = s.y + s.vy * (now - s.t) * 0.06;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(34, 255, 136, ' + alpha.toFixed(3) + ')');
        g.addColorStop(0.55, 'rgba(34, 255, 136, ' + (alpha * 0.45).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(34, 255, 136, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      if (points.length < 2) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = '#22ff88';
      ctx.shadowBlur = 18;
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const age = (now - p1.t) / 600;
        const alpha = Math.max(0, 1 - age);
        ctx.strokeStyle = 'rgba(34, 255, 136, ' + (alpha * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 1 + alpha * 5;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    />
  );
}
