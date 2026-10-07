import React, { useEffect, useRef, useState } from 'react';

/**
 * ConstellationField — Subtle 3D Perspective Particle Network & Architectural Grid
 * 
 * Tuned Aesthetics:
 * - Controlled density (subtle, airy, uncrowded)
 * - Muted desaturated hue (restrained copper, champagne, warm neutral slate)
 * - Soft, restrained brightness & hairline streaks (subordinate to editorial typography)
 * - Calmer speed for expensive, cinematic background motion
 * - Viewport-locked (fixed) behind About, Projects, Skills, Journey, and Contact
 * - Graceful fadeout when user is on the Hero section
 */

// Muted, desaturated palette with gentle warmth and low color saturation
const MUTED_PALETTE = [
  { r: 175, g: 125, b: 90 },   // Muted soft copper
  { r: 195, g: 185, b: 175 },  // Subdued warm champagne off-white
  { r: 160, g: 118, b: 80 },   // Restrained bronze
  { r: 170, g: 175, b: 185 },  // Technical neutral slate
  { r: 185, g: 175, b: 165 },  // Soft warm gray / dust
];

export default function ConstellationField({
  speed = 1.50,
  particleCount = 200,
  lengthMultiplier = 1.80,
  brightness = 0.75,
}) {
  const canvasRef = useRef(null);
  const [inView, setInView] = useState(false);

  // ── 1. Track visibility of non-hero sections ─────────────────────────────────
  useEffect(() => {
    const checkVisibility = () => {
      const flow = document.getElementById('content-flow') || document.getElementById('about');
      if (!flow) {
        setInView(true);
        return;
      }

      const rect = flow.getBoundingClientRect();
      // Flow is active if any part is inside the viewport
      const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      setInView(isVisible);
    };

    checkVisibility();
    window.addEventListener('scroll', checkVisibility, { passive: true });
    window.addEventListener('resize', checkVisibility);

    return () => {
      window.removeEventListener('scroll', checkVisibility);
      window.removeEventListener('resize', checkVisibility);
    };
  }, []);

  // ── 2. Canvas 3D Particle Network Simulation ────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = 0;
    let height = 0;
    let isRunning = true;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      // Deep dark charcoal background fill
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);
    }

    resize();
    window.addEventListener('resize', resize);

    // Particle Object with gentle motion & muted appearance
    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        const angle = Math.random() * Math.PI * 2;
        // Natural, even spatial distribution across the full frame
        const radius = Math.pow(Math.random(), 0.85) * (Math.max(width, height) * 0.75);

        this.x = Math.cos(angle) * radius;
        this.y = Math.sin(angle) * radius * 0.92;

        this.z = initial ? Math.random() * 1000 : 1000;
        this.speed = (Math.random() * 1.6 + 0.6) * speed;

        const colorObj = MUTED_PALETTE[Math.floor(Math.random() * MUTED_PALETTE.length)];
        this.rgb = `${colorObj.r}, ${colorObj.g}, ${colorObj.b}`;

        // Compact, subtle streak length
        this.length = (Math.random() * 2.5 + 0.6) * lengthMultiplier;
      }

      update() {
        this.z -= this.speed;
        if (this.z <= 0) {
          this.reset(false);
        }
      }

      draw(originX, originY) {
        const fov = 320;
        const scale = fov / Math.max(1, this.z);
        const px = originX + this.x * scale;
        const py = originY + this.y * scale;

        const prevZ = this.z + this.speed * this.length;
        const prevScale = fov / Math.max(1, prevZ);
        const prevPx = originX + this.x * prevScale;
        const prevPy = originY + this.y * prevScale;

        // Skip particles outside viewport bounds
        if (
          (px < -20 && prevPx < -20) ||
          (px > width + 20 && prevPx > width + 20) ||
          (py < -20 && prevPy < -20) ||
          (py > height + 20 && prevPy > height + 20)
        ) {
          return;
        }

        let opacity = 1 - this.z / 1000;
        if (this.z < 60) opacity = this.z / 60;
        if (opacity < 0) opacity = 0;

        // Muted, gentle opacity falloff for understated technical backdrop
        const finalAlpha = Math.min(0.68, opacity * brightness);

        // Draw crisp hairline motion trail streak
        ctx.beginPath();
        ctx.moveTo(prevPx, prevPy);
        ctx.lineTo(px, py);

        ctx.strokeStyle = `rgba(${this.rgb}, ${finalAlpha * 0.72})`;
        ctx.lineWidth = Math.max(0.25, (1 - this.z / 1000) * 0.75 * brightness);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Very subtle micro-spark head only for the closest particles
        if (this.z < 400 && finalAlpha > 0.3) {
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.4, (1 - this.z / 1000) * 0.85), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.rgb}, ${finalAlpha * 0.85})`;
          ctx.fill();
        }
      }
    }

    const count = window.innerWidth < 768 ? Math.round(particleCount * 0.55) : particleCount;
    const particles = Array.from({ length: count }, () => new Particle());

    function animate() {
      if (!isRunning) return;

      // Only animate when sections are visible to maintain 60 FPS performance
      if (inView && !document.hidden) {
        const originX = width * 0.5;
        const originY = height * 0.5;

        // Clean decay fill
        ctx.fillStyle = 'rgba(5, 5, 5, 0.42)';
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          particles[i].update();
          particles[i].draw(originX, originY);
        }
      }

      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [inView, speed, particleCount, lengthMultiplier, brightness]);

  return (
    <>
      {/* ── 1. FIXED VIEWPORT 3D PARTICLE FIELD (Visible across About, Projects, Skills, Journey, Contact) ── */}
      <div
        className={`fixed inset-0 pointer-events-none select-none z-0 transition-opacity duration-700 ${
          inView ? 'opacity-85' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <canvas
          id="constellation-canvas"
          ref={canvasRef}
          className="w-full h-full block"
        />

        {/* Ambient Subtle Optical Blooms (Deep & Subdued) */}
        <div
          className="absolute top-[18%] -right-[15%] w-[680px] h-[680px] rounded-full pointer-events-none blur-[160px] opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(175,125,90,0.3) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[20%] -left-[12%] w-[640px] h-[640px] rounded-full pointer-events-none blur-[160px] opacity-08"
          style={{ background: 'radial-gradient(circle, rgba(160,118,80,0.25) 0%, transparent 70%)' }}
        />

        {/* Directional Vignettes for Smooth Visual Transitions */}
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#050505] via-[#050505]/75 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050505] via-[#050505]/85 to-transparent pointer-events-none" />
      </div>

      {/* ── 2. STRUCTURAL 4-COLUMN ARCHITECTURAL GRID SCAFFOLD (Full container height) ── */}
      <div className="absolute inset-0 pointer-events-none select-none flex justify-center w-full z-0" aria-hidden="true">
        <div className="w-full max-w-7xl h-full grid grid-cols-1 md:grid-cols-4 border-x border-white/[0.035] divide-y-0 md:divide-x divide-white/[0.03] relative">
          {/* Structural Line Cross Markers along column borders */}
          <div className="hidden md:block absolute top-[10%] -left-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[10%] -right-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[28%] -left-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[28%] -right-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[48%] -left-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[48%] -right-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[68%] -left-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[68%] -right-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[88%] -left-1.5 w-3 h-[1px] bg-white/15" />
          <div className="hidden md:block absolute top-[88%] -right-1.5 w-3 h-[1px] bg-white/15" />

          {/* Vertical micro tick markers at top of columns */}
          <div className="relative">
            <div className="absolute top-0 right-0 w-[1px] h-6 bg-accent/30" />
            <div className="absolute top-0 right-0 w-2 h-[1px] bg-accent/30" />
          </div>
          <div className="hidden md:block relative">
            <div className="absolute top-0 right-0 w-[1px] h-4 bg-white/10" />
          </div>
          <div className="hidden md:block relative">
            <div className="absolute top-0 right-0 w-[1px] h-4 bg-white/10" />
          </div>
          <div className="hidden md:block relative">
            <div className="absolute top-0 right-0 w-[1px] h-6 bg-accent/30" />
            <div className="absolute top-0 right-0 w-2 h-[1px] bg-accent/30" />
          </div>
        </div>
      </div>
    </>
  );
}
