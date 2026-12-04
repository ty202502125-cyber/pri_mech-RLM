'use client';

import { useEffect, useRef, useState } from 'react';
import './ShapeWaves.css';

const DEFAULT_SPEED = 1;
const DEFAULT_SCALE = 1;
const DEFAULT_PAUSED = false;
const TAU = Math.PI * 2;

const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);

/**
 * Mechanism field — a drifting field of outlined gear logos (cogs with
 * spokes and a hub) that brighten and swell along rolling waves. Each
 * gear rotates continuously; paired gears counter-rotate like a real
 * mechanism. Replaces the previous triangle/circle/square field.
 */
const ShapeWaves = ({
  color = '#888888',
  hoverColor = '#ffffff',
  backgroundColor = '#050505',
  speed = DEFAULT_SPEED,
  scale = DEFAULT_SCALE,
  interactive = true,
  paused = DEFAULT_PAUSED,
  motionOverride = false,
  className = ''
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Static display when the visitor prefers reduced motion, unless they
    // explicitly opt back into the background animation.
    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches && !motionOverride;

    let animationId = null;
    let lastTime = 0;
    let pointerX = -1000;
    let pointerY = -1000;
    let hovering = false;
    let disposed = false;
    let time = 0;

    const updateSize = () => {
      const dpr = getDpr();
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Reset the transform before scaling so resizes never compound the DPR.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    };

    let { width, height } = updateSize();

    /** Build a field of gear clusters — a main cog plus occasional meshing cog. */
    const createGearField = (w, h) => {
      // Keep the density readable: fewer, larger cogs on very large screens.
      const viewportScale = Math.max(1, Math.min(w, h) / 1100);
      const cellSize = Math.max(170, Math.round((250 / scale) * viewportScale));
      const cols = Math.ceil(w / cellSize) + 1;
      const rows = Math.ceil(h / cellSize) + 1;
      const gears = [];

      const addGear = (x, y, radius) => {
        const choices = radius > 32 ? [12, 14, 16] : radius > 22 ? [10, 12, 14] : [8, 10, 12];
        const teeth = choices[Math.floor(Math.random() * choices.length)];
        const direction = Math.random() > 0.5 ? 1 : -1;
        const gear = {
          baseX: x,
          baseY: y,
          x,
          y,
          radius,
          teeth,
          spokes: radius > 28 ? 6 : radius > 18 ? 5 : 4,
          baseRotation: Math.random() * TAU,
          rotation: 0,
          spin: direction * (0.055 + Math.random() * 0.085) * (26 / radius),
          phase: Math.random() * TAU,
          lineWidth: radius > 28 ? 1.5 : 1.15,
        };
        gear.rotation = gear.baseRotation;
        gears.push(gear);
        return gear;
      };

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const x = c * cellSize + (r % 2 ? cellSize * 0.5 : 0) + (Math.random() - 0.5) * cellSize * 0.3;
          const y = r * cellSize + (Math.random() - 0.5) * cellSize * 0.3;
          const large = Math.random() < 0.14;
          const radius = cellSize * (0.075 + Math.random() * 0.055) * (large ? 1.7 : 1);
          const main = addGear(x, y, radius);

          // A nearby smaller cog makes each cluster read as a mechanism.
          if (Math.random() < 0.4) {
            const companionRadius = radius * (0.42 + Math.random() * 0.2);
            const angle = Math.random() * TAU;
            const distance = radius + companionRadius + 3;
            const companion = addGear(
              x + Math.cos(angle) * distance,
              y + Math.sin(angle) * distance,
              companionRadius
            );
            companion.spin = -main.spin * (main.teeth / companion.teeth);
            companion.baseRotation = main.baseRotation + Math.PI;
          }
        }
      }

      return { gears, cellSize };
    };

    let { gears } = createGearField(width, height);

    const handlePointerMove = (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      hovering = true;
    };

    const handlePointerLeave = () => {
      hovering = false;
      pointerX = -1000;
      pointerY = -1000;
    };

    const handleResize = () => {
      const size = updateSize();
      width = size.width;
      height = size.height;
      gears = createGearField(width, height).gears;
      if (reduceMotion) drawFrame();
    };

    /** Outlined cog: toothed rim, inner ring, spokes and a hub. */
    const drawGear = (gear, alpha, colorValue, glow, sizeScale) => {
      const { radius, teeth } = gear;
      const root = radius * 0.8;
      const step = TAU / teeth;

      ctx.save();
      ctx.translate(gear.x, gear.y);
      ctx.rotate(gear.rotation);
      ctx.scale(sizeScale, sizeScale);
      ctx.strokeStyle = colorValue;
      ctx.fillStyle = colorValue;
      ctx.lineWidth = gear.lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Shadows are expensive, so only the wave crests and cursor halo glow.
      if (glow > 0.3) {
        ctx.shadowColor = hoverColor;
        ctx.shadowBlur = (glow - 0.3) * 18;
      }

      // Toothed outer rim
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a = i * step;
        const points = [
          [root, a],
          [radius, a + step * 0.22],
          [radius, a + step * 0.4],
          [root, a + step * 0.62],
          [root, a + step * 0.82],
        ];
        points.forEach(([r, angle], index) => {
          const px = Math.cos(angle) * r;
          const py = Math.sin(angle) * r;
          if (i === 0 && index === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
      }
      ctx.closePath();
      ctx.globalAlpha = alpha * 0.14;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.stroke();

      // Inner ring
      ctx.beginPath();
      ctx.arc(0, 0, root * 0.68, 0, TAU);
      ctx.stroke();

      // Spokes
      const hub = root * 0.24;
      const inner = root * 0.66;
      ctx.beginPath();
      for (let i = 0; i < gear.spokes; i++) {
        const a = (i / gear.spokes) * TAU - Math.PI / 2;
        ctx.moveTo(Math.cos(a) * hub, Math.sin(a) * hub);
        ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
      }
      ctx.stroke();

      // Hub and axle
      ctx.beginPath();
      ctx.arc(0, 0, root * 0.22, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, radius * 0.055), 0, TAU);
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);

      gears.forEach(gear => {
        // Rolling wave — the mechanism breathes as the pattern passes through.
        const wave1 = Math.sin(gear.baseX * 0.008 + time * 0.55 + gear.phase);
        const wave2 = Math.cos(gear.baseY * 0.009 - time * 0.45 + gear.phase * 1.3);
        const waveFactor = ((wave1 + wave2) * 0.5 + 1) * 0.5;
        const sizeScale = 0.9 + waveFactor * 0.16;
        const alpha = 0.16 + waveFactor * 0.34;
        let glow = waveFactor * 0.35;
        let renderColor = color;

        // Cursor interaction — push the mechanism apart and light it up.
        let targetX = gear.baseX;
        let targetY = gear.baseY;
        if (hovering && interactive) {
          const dx = gear.baseX - pointerX;
          const dy = gear.baseY - pointerY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 180;

          if (dist < maxDist && dist > 0.001) {
            const pull = 1 - dist / maxDist;
            targetX = gear.baseX + (dx / dist) * pull * 26;
            targetY = gear.baseY + (dy / dist) * pull * 26;
            glow += pull;
            renderColor = hoverColor;
          }
        }

        gear.x += (targetX - gear.x) * 0.1;
        gear.y += (targetY - gear.y) * 0.1;
        gear.rotation = gear.baseRotation + time * gear.spin;

        drawGear(gear, alpha, renderColor, glow, sizeScale);
      });
    };

    const animate = (now) => {
      if (disposed) return;
      if (!lastTime) lastTime = now;
      const delta = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (!paused) {
        time += delta * speed;
      }

      drawFrame();
      animationId = requestAnimationFrame(animate);
    };

    if (reduceMotion) {
      drawFrame();
    } else {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);
      animationId = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', handleResize);
    setReady(true);

    return () => {
      disposed = true;
      if (animationId) cancelAnimationFrame(animationId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [color, hoverColor, backgroundColor, speed, scale, interactive, paused, motionOverride]);

  return (
    <div
      ref={rootRef}
      className={`shape-waves ${className}`}
      data-ready={ready}
      style={{ backgroundColor }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="shape-waves__canvas" />
    </div>
  );
};

export default ShapeWaves;
