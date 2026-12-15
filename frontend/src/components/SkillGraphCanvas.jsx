import { useEffect, useRef } from 'react';

export default function SkillGraphCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;
    let width = 480;
    let height = 480;
    let rafId = null;
    let rotY = 0.4;
    let rotX = 0.25;
    let targetOffsetX = 0;
    let targetOffsetY = 0;

    const count = 14;
    const nodes = [];
    for (let i = 0; i < count; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      nodes.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
        core: i < 4,
      });
    }

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(i * 78.233) * 43758.5453) % 1,
      z: 0.3 + (i % 5) * 0.15,
      speed: 0.0004 + (i % 4) * 0.0002,
    }));

    function render(time) {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.32;

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.45);
      grad.addColorStop(0, 'rgba(57, 123, 255, 0.18)');
      grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReduced) {
        rotY += 0.0035;
        rotX = 0.25 + targetOffsetY;
      }
      const curY = rotY + targetOffsetX;

      ctx.strokeStyle = 'rgba(117, 183, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.18, radius * 0.42, curY * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(57, 123, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.08, radius * 0.36, -curY * 0.35 + 1.1, 0, Math.PI * 2);
      ctx.stroke();

      particles.forEach((p, idx) => {
        const px = ((Math.abs(p.x) + (prefersReduced ? 0 : time * p.speed * 0.1)) % 1) * width;
        const py =
          ((Math.abs(p.y) + (prefersReduced ? 0 : Math.sin(time * 0.001 + idx) * 0.02)) % 1) *
          height;
        ctx.fillStyle = `rgba(117, 183, 255, ${0.25 * p.z})`;
        ctx.fillRect(px, py, 2, 2);
      });

      const projected = nodes.map((n) => {
        const x1 = n.x * Math.cos(curY) - n.z * Math.sin(curY);
        const z1 = n.z * Math.cos(curY) + n.x * Math.sin(curY);
        const y2 = n.y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = z1 * Math.cos(rotX) + n.y * Math.sin(rotX);
        const scale = 2.4 / (2.4 - z2);
        return {
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          core: n.core,
        };
      });

      for (let i = 0; i < projected.length; i += 1) {
        for (let j = i + 1; j < projected.length; j += 1) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < radius * 1.15) {
            const alpha = Math.max(0.08, 0.38 - dist / (radius * 3));
            ctx.strokeStyle = `rgba(57, 123, 255, ${alpha})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      projected
        .slice()
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const r = p.core ? 4.5 : 3;
          ctx.fillStyle = p.core ? '#75B7FF' : '#397BFF';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fill();
        });

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    }

    function resize() {
      if (!canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(280, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) {
        render(0);
      }
    }

    function onPointerMove(e) {
      if (prefersReduced) return;
      targetOffsetX = (e.clientX / window.innerWidth - 0.5) * 0.25;
      targetOffsetY = (e.clientY / window.innerHeight - 0.5) * 0.25;
    }

    function onMotionChange(e) {
      prefersReduced = e.matches;
      if (prefersReduced && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
        render(0);
      } else if (!prefersReduced && rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    motionQuery.addEventListener?.('change', onMotionChange);

    if (prefersReduced) {
      render(0);
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      motionQuery.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label="Interactive 3D visualization of connected engineering skills and industry role requirements"
    />
  );
}
