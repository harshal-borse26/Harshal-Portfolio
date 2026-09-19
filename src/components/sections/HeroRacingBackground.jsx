/**
 * HeroRacingBackground.jsx — Cinematic Racing Environment + Engineering Telemetry Panel
 *
 * v2 Changes:
 *   • Mobile track completely redesigned as a purpose-built right/lower-right circuit
 *     – vanishing point at ~75% W so the road sweeps naturally (not a vertical strip)
 *     – meaningful curve with visible leftward sweep through midground
 *     – foreground expands to ~25% W for proper perspective width
 *     – strict composition-first protection (track stays right, not darkened centre)
 *   • Engineering Telemetry Panel overlay
 *     – hover on desktop / tap on mobile
 *     – small (~240px), premium dark-glass UI
 *     – absolute positioned, zero layout shift
 *     – smooth opacity + translateY enter/exit
 *   • Desktop composition unchanged (S-curve, broad foreground, 46% left clear)
 *
 * v3 Changes (additive environment only — track, car, track lights untouched):
 *   • Grandstand readability pass (layer alphas, canopy rim, crowd specks)
 *   • New drawGrandstandFence() — subtle catch-fencing outside the barrier
 *   • New drawTechnicalPanel() — small distant BUILD/DEPLOY/SCALE/REPEAT_ sign
 *   • Background lamp glow modestly lifted; pulse frozen under reduced-motion
 *
 * v4 Changes (grandstand mass rework — track, car, track lights still untouched):
 *   • Unified filled body-mass silhouette per depth layer (solid, not strokes)
 *   • Taller seating stacks, thicker tiers, stronger separators/columns/roof
 *   • Brighter warm lamp cores + compact halos + local wash on the stand face
 */

import { useEffect, useRef, useState, useCallback } from "react";

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg: "#050505",
  orange: "#B15A2B",
  orangeHex: "177,90,43",
  carBody: "#141419",
  carUpper: "#22222c",
  carLower: "#0a0a0e",
  carHalo: "#3a3a48",
  carVisor: "#d8d8e4",
  carAccent: "#B15A2B",
  carTire: "#111116",
  carRim: "#1b1b24",
};


// ─── Track Geometry ───────────────────────────────────────────────────────────
function buildTrack(W, H) {
  const isMobile = W < 768;
  const isTablet = W >= 768 && W < 1024;
  const isCenteredLayout = W < 1024; // Hero switches to centered layout at lg
  const steps = 90;

  let vpX, vpY, fgY;
  let maxSweepLeft, maxSweepRight, hwFactor;

  if (!isCenteredLayout) {
    // ── DESKTOP: large sweeping S-curve filling right 55-65% ──
    vpX = W * 0.65;
    vpY = -H * 0.02;         // slightly past top — no polygon cap
    fgY = H * 1.06;
    maxSweepLeft = W * 0.08;
    maxSweepRight = W * 0.22;
    hwFactor = 0.28;
  } else if (isTablet) {
    // ── TABLET: moderate right-side sweep ──
    vpX = W * 0.74;
    vpY = H * 0.03;
    fgY = H * 1.06;
    maxSweepLeft = W * 0.06;
    maxSweepRight = W * 0.16;
    hwFactor = 0.20;
  } else {
    // ── MOBILE: purpose-built right/lower-right circuit composition ──
    //
    // Geometric targets:
    //  • Vanishing point at 76% W (upper right, clear of centered text)
    //  • Controlled apex sweep (6% W) keeps road left edge safely in the 64-70% zone
    //  • Generous foreground exit (18% W) sweeps dynamically into the lower-right
    //  • Wider foreground half-width (26% W) provides convincing perspective scale
    //
    vpX = W * 0.76;
    vpY = H * 0.08;
    fgY = H * 1.06;
    maxSweepLeft = W * 0.06;
    maxSweepRight = W * 0.18;
    hwFactor = 0.26;
  }

  const left = [];
  const right = [];
  const center = [];

  for (let i = 0; i <= steps; i++) {
    const s = i / steps; // 0 = horizon, 1 = foreground

    // Ground-plane perspective compression
    const cy = vpY + (fgY - vpY) * Math.pow(s, 1.58);

    // S-curve spine:
    // sweepApex: peaks in mid-distance, creating the characteristic bend
    // sweepExit: grows in foreground, creating the wide exit / entry sweep
    const sweepApex = Math.sin(Math.pow(s, 1.30) * Math.PI);
    const sweepExit = Math.pow(Math.max(0, s - 0.38) / 0.62, 1.9);

    const cx = vpX - sweepApex * maxSweepLeft + sweepExit * maxSweepRight;

    // Road half-width: exactly 0 at horizon (no flat cap), expands toward camera
    const hw = W * (hwFactor * Math.pow(s, 1.82));

    // Subtle banking tilt through the curve
    const banking = Math.sin(s * Math.PI) * 0.03 * hw;

    center.push({ x: cx, y: cy, t: s });
    left.push({ x: cx - hw, y: cy + banking, t: s });
    right.push({ x: cx + hw, y: cy - banking, t: s });
  }

  return { left, right, center, vpX, vpY, isMobile, isTablet, isCenteredLayout };
}

// ─── Sample Car Position Along Track ─────────────────────────────────────────
// p = 0 → foreground (bottom), p = 1 → horizon (top)
function sampleCar(p, center, isMobile) {
  const n = center.length - 1;
  const trackIdx = (1.0 - p) * n;
  const idx = Math.max(0, Math.min(Math.floor(trackIdx), n - 1));
  const f = trackIdx - idx;
  const a = center[idx];
  const b = center[Math.min(idx + 1, n)];

  const x = a.x + (b.x - a.x) * f;
  const y = a.y + (b.y - a.y) * f;
  const s = a.t + (b.t - a.t) * f;

  // Tangent pointing toward horizon (direction of travel)
  const fi = Math.max(0, idx - 2);
  const bi = Math.min(n, idx + 2);
  const angle = Math.atan2(center[fi].y - center[bi].y, center[fi].x - center[bi].x);

  // Perspective scale: foreground large, horizon tiny
  const scaleBase = isMobile ? 0.20 : 0.28;
  const scaleMulti = isMobile ? 0.44 : 0.68;
  const scale = scaleBase + scaleMulti * Math.pow(s, 1.35);

  // Alpha: solid mid/foreground, dissolves near horizon
  const alpha = Math.min(1, Math.max(0, (s - 0.04) * 10));

  return { x, y, s, angle, scale, alpha };
}

// ─── Distant Horizon Atmospheric Haze ────────────────────────────────────────
function drawDistantHaze(ctx, W, H, vpX, vpY, isMobile) {
  const hazeR = W * (isMobile ? 0.28 : 0.38);
  const safeY = Math.max(10, vpY);
  const haze = ctx.createRadialGradient(vpX, safeY, 0, vpX, safeY, hazeR);
  haze.addColorStop(0, "rgba(177, 90, 43, 0.055)");
  haze.addColorStop(0.35, "rgba(177, 90, 43, 0.015)");
  haze.addColorStop(1, "rgba(5, 5, 5, 0)");

  ctx.save();
  ctx.fillStyle = haze;
  // Only fill the right half to avoid bleeding into content area
  ctx.fillRect(W * (isMobile ? 0.50 : 0.38), 0, W * 0.62, H * 0.50);
  ctx.restore();
}

// ─── Grandstand / Circuit Environment ───────────────────────────────────────
// Structured grandstand silhouette: long horizontal tier blocks + roof + columns.
// All geometry anchored to the same vanishing point as the track.
// Three depth layers: distant (horizon), mid, near (foreground).
function drawGrandstand(ctx, right, W, H, vpX, vpY, isMobile, isTablet, elapsed) {
  const n = right.length;
  if (n < 4) return;

  if (isMobile) {
    _drawGrandstandMobile(ctx, right, W, H);
    return;
  }

  // ── Anchor points along right edge, offset outward ──
  // Use 18 evenly spaced samples. The stand sits to the RIGHT of the right edge.
  // lateralOff uses pow(s, 0.65) for a tighter, more natural perspective follow.
  const SAMPLES = 18;
  const step = Math.floor(n / SAMPLES);
  const pts = [];
  for (let k = 0; k <= SAMPLES; k++) {
    const idx = Math.min(k * step, n - 1);
    const rp = right[idx];
    const s = rp.t;
    const lateralOff = W * (isTablet ? 0.10 : 0.15) * Math.pow(s, 0.65);
    pts.push({ x: rp.x + lateralOff, y: rp.y, s });
  }

  // ── Draw 3 structured depth layers ──
  // DISTANT: horizon → s≈0.42, faint silhouette
  _drawStandTiers(ctx, pts, H,
    {
      minS: 0.045, maxS: 0.42, tiers: isTablet ? 2 : 3,
      tierH: isTablet ? 0.050 : 0.060, baseAlpha: isTablet ? 0.40 : 0.40,
      bodyDark: 'rgba(12,12,18,1)', bodyLight: 'rgba(24,24,36,1)',
      roofColor: 'rgba(34,34,50,1)', cols: isTablet ? 3 : 4
    });

  // MID: s≈0.28→0.74, clearly readable structure
  _drawStandTiers(ctx, pts, H,
    {
      minS: 0.28, maxS: 0.74, tiers: isTablet ? 3 : 4,
      tierH: isTablet ? 0.075 : 0.095, baseAlpha: isTablet ? 0.58 : 0.58,
      bodyDark: 'rgba(12,12,18,1)', bodyLight: 'rgba(28,28,42,1)',
      roofColor: 'rgba(40,40,58,1)', cols: isTablet ? 4 : 6
    });

  // NEAR: s≈0.52→0.90, most substantial
  if (!isTablet) {
    _drawStandTiers(ctx, pts, H,
      {
        minS: 0.52, maxS: 0.90, tiers: 4,
        tierH: 0.11, baseAlpha: 0.68,
        bodyDark: 'rgba(12,12,18,1)', bodyLight: 'rgba(28,28,42,1)',
        roofColor: 'rgba(40,40,58,1)', cols: 7
      });
  }
}

// Deterministic 2D hash → [0,1). Stable across frames (no per-frame randomness).
function _hash2(a, b) {
  let h = (a * 73856093) ^ (b * 19349663);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// Internal: draw one depth layer as proper horizontal tier blocks + canopy + columns + railing
function _drawStandTiers(ctx, pts, H, { minS, maxS, tiers, tierH, baseAlpha, bodyDark, bodyLight, roofColor, cols }) {
  const band = pts.filter(p => p.s >= minS && p.s <= maxS);
  if (band.length < 2) return;

  // ── Connected body mass: ONE filled silhouette polygon for the whole layer ──
  // Base sits slightly below track level (grounds the structure); the top edge
  // follows the same perspective curve. Tiers, roof and columns are drawn ON
  // this mass so the stand reads as a solid building, never as loose strokes.
  // The mass itself stays near-black; readability comes from the tier/roof
  // linework on top, so the stand never outshines the road.
  const stackH = (p) => H * tierH * Math.pow(p.s, 0.68);
  const groundDrop = (p) => H * 0.010 * Math.pow(p.s, 0.72);
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,13,1)';
  ctx.globalAlpha = baseAlpha * 0.55;
  ctx.beginPath();
  ctx.moveTo(band[0].x, band[0].y + groundDrop(band[0]));
  for (let k = 1; k < band.length; k++) ctx.lineTo(band[k].x, band[k].y + groundDrop(band[k]));
  for (let k = band.length - 1; k >= 0; k--) ctx.lineTo(band[k].x, band[k].y - stackH(band[k]));
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ── Seating tier blocks ──
  for (let k = 1; k < band.length; k++) {
    const p0 = band[k - 1], p1 = band[k];
    const blockH0 = H * tierH * Math.pow(p0.s, 0.68);
    const blockH1 = H * tierH * Math.pow(p1.s, 0.68);
    const fadeIn = Math.min(1, (p0.s - minS) / 0.10);
    const fadeOut = Math.min(1, (maxS - p0.s) / 0.10);
    const fade = Math.min(fadeIn, fadeOut);

    for (let t = 0; t < tiers; t++) {
      const f0 = t / tiers, f1 = (t + 1) / tiers;
      // Alternate dark/slightly-lighter rows for seating texture
      const isEven = t % 2 === 0;
      ctx.fillStyle = isEven ? bodyDark : bodyLight;
      ctx.globalAlpha = baseAlpha * fade * (0.80 + 0.20 * (t / tiers));
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - f0 * blockH0);
      ctx.lineTo(p1.x, p1.y - f0 * blockH1);
      ctx.lineTo(p1.x, p1.y - f1 * blockH1);
      ctx.lineTo(p0.x, p0.y - f1 * blockH0);
      ctx.closePath();
      ctx.fill();

      // Tier separator: thin seat-row edge catching ambient light.
      // This linework is what reads as "grandstand seating" at a glance.
      ctx.strokeStyle = 'rgba(110,110,135,1)';
      ctx.lineWidth = Math.max(0.6, 1.1 * p0.s);
      ctx.globalAlpha = baseAlpha * fade * 0.33;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - f1 * blockH0);
      ctx.lineTo(p1.x, p1.y - f1 * blockH1);
      ctx.stroke();
    }

    // ── Canopy: one continuous filled roof slab over the seating ──
    const rH0 = Math.max(2, blockH0 * 0.24);
    const rH1 = Math.max(2, blockH1 * 0.24);
    const overhang = 2.2;  // extends beyond the stand face for a clear eave
    ctx.fillStyle = roofColor;
    ctx.globalAlpha = baseAlpha * fade * 0.85;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - blockH0);
    ctx.lineTo(p1.x, p1.y - blockH1);
    ctx.lineTo(p1.x + rH1 * overhang, p1.y - blockH1 - rH1);
    ctx.lineTo(p0.x + rH0 * overhang, p0.y - blockH0 - rH0);
    ctx.closePath();
    ctx.fill();

    // ── Warm spill under the canopy front edge (light from the circuit lamps) ──
    ctx.strokeStyle = `rgba(${C.orangeHex},1)`;
    ctx.lineWidth = Math.max(0.6, 1.0 * p0.s);
    ctx.globalAlpha = baseAlpha * fade * 0.25;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - blockH0);
    ctx.lineTo(p1.x, p1.y - blockH1);
    ctx.stroke();

    // ── Roofline highlight: thin silhouette edge along the canopy top ──
    ctx.strokeStyle = 'rgba(140,140,168,1)';
    ctx.lineWidth = Math.max(0.6, 1.2 * p0.s);
    ctx.globalAlpha = baseAlpha * fade * 0.30;
    ctx.beginPath();
    ctx.moveTo(p0.x + rH0 * overhang, p0.y - blockH0 - rH0);
    ctx.lineTo(p1.x + rH1 * overhang, p1.y - blockH1 - rH1);
    ctx.stroke();

    // ── Railing: thin bright line at seating top ──
    ctx.strokeStyle = 'rgba(72,72,90,1)';
    ctx.lineWidth = Math.max(0.5, 1.1 * p0.s);
    ctx.globalAlpha = baseAlpha * fade * 0.55;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - blockH0);
    ctx.lineTo(p1.x, p1.y - blockH1);
    ctx.stroke();

    // ── Crowd impression: sparse static specks inside the seating mass ──
    // Deterministic positions (hash of segment + tier + speck index) so the
    // crowd never shimmers between frames. Almost disappears at normal zoom.
    if (p0.s > 0.22) {
      const specks = 5;
      for (let t = 0; t < tiers; t++) {
        for (let j = 0; j < specks; j++) {
          const h1 = _hash2(k * 31 + t * 7, j * 13 + 5);
          const h2 = _hash2(k * 17 + j * 3, t * 29 + 11);
          if (h1 < 0.30) continue; // keep it sparse
          const fx = h1; // lateral position along segment
          const fy = (t + 0.25 + h2 * 0.5) / tiers; // vertical position within stack
          const sx = p0.x + (p1.x - p0.x) * fx;
          const syTop = p0.y - blockH0 * fy + (p1.y - p0.y - (blockH1 - blockH0) * fy) * fx;
          const warm = h2 > 0.86;
          ctx.fillStyle = warm ? 'rgba(198,138,88,1)' : 'rgba(138,138,158,1)';
          ctx.globalAlpha = baseAlpha * fade * (warm ? 0.20 : 0.14);
          const dot = Math.max(0.6, 1.1 * p0.s);
          ctx.fillRect(sx, syTop, dot, dot);
        }
      }
    }
  }

  // ── Structural supports: thicker in foreground, thinner in distance ──
  const stride = Math.max(1, Math.floor(band.length / cols));
  for (let k = 0; k < band.length; k += stride) {
    const p = band[k];
    const colH = H * tierH * tiers * Math.pow(p.s, 0.68);
    const colW = Math.max(1.2, 3.4 * p.s);
    const fade = Math.min(1, (p.s - minS) / 0.10) * Math.min(1, (maxS - p.s) / 0.10);
    ctx.fillStyle = 'rgba(40,40,58,1)';
    ctx.globalAlpha = baseAlpha * 0.78 * fade;
    ctx.fillRect(p.x - colW * 0.5, p.y - colH, colW, colH);
  }
}

// Mobile: single thin layer, very low opacity, pushed well right
function _drawGrandstandMobile(ctx, right, W, H) {
  const n = right.length;
  const step = Math.floor(n / 12);
  for (let k = 1; k <= 12; k++) {
    const i0 = Math.min((k - 1) * step, n - 1);
    const i1 = Math.min(k * step, n - 1);
    const r0 = right[i0], r1 = right[i1];
    const s = r0.t;
    if (s < 0.18 || s > 0.82) continue;
    const latOff = W * 0.045 * Math.pow(s, 0.70);
    const x0 = r0.x + latOff, y0 = r0.y;
    const x1 = r1.x + W * 0.045 * Math.pow(r1.t, 0.70), y1 = r1.y;
    const h0 = H * 0.028 * Math.pow(s, 0.68);
    const h1 = H * 0.028 * Math.pow(r1.t, 0.68);
    const fade = Math.min(1, (s - 0.18) / 0.12) * Math.min(1, (0.82 - s) / 0.12);
    ctx.save();
    ctx.globalAlpha = 0.16 * fade;
    ctx.fillStyle = 'rgba(18,18,28,1)';
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 - h1); ctx.lineTo(x0, y0 - h0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ─── Grandstand Catch-Fencing ─────────────────────────────────────────────────
// Very subtle debris fence between the trackside barrier and the grandstand:
// thin horizontal rails + sparse vertical posts, all perspective-scaled and
// darker than the existing track edge. Never covers the road.
function drawGrandstandFence(ctx, right, W, H, isMobile, isTablet) {
  const n = right.length;
  if (n < 2) return;

  const minS = isMobile ? 0.24 : 0.12;
  const gapBase = W * (isMobile ? 0.014 : isTablet ? 0.024 : 0.032);
  const railTopH = H * (isMobile ? 0.022 : isTablet ? 0.034 : 0.042);
  const rails = isMobile ? 1 : 2;
  const postEvery = isMobile ? 12 : isTablet ? 8 : 6;

  for (let i = 1; i < n; i++) {
    const r0 = right[i - 1], r1 = right[i];
    const s0 = r0.t, s1 = r1.t;
    if (s0 < minS) continue;
    const fade = Math.min(1, (s0 - minS) / 0.09);

    const g0 = gapBase * Math.pow(s0, 0.58);
    const g1 = gapBase * Math.pow(s1, 0.58);
    const x0 = r0.x + g0, y0 = r0.y;
    const x1 = r1.x + g1, y1 = r1.y;

    ctx.save();
    for (let r = 0; r < rails; r++) {
      const f = r === 0 ? 1 : 0.55; // top rail full height, second rail mid height
      const h0 = railTopH * f * Math.pow(s0, 0.72);
      const h1 = railTopH * f * Math.pow(s1, 0.72);
      ctx.strokeStyle = 'rgba(74,74,96,1)';
      ctx.lineWidth = Math.max(0.5, (r === 0 ? 1.0 : 0.7) * s0);
      ctx.globalAlpha = (r === 0 ? 0.26 : 0.18) * fade;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - h0);
      ctx.lineTo(x1, y1 - h1);
      ctx.stroke();
    }

    // Sparse vertical posts
    if (i % postEvery === 0) {
      const h = railTopH * Math.pow(s0, 0.72);
      ctx.strokeStyle = 'rgba(66,66,86,1)';
      ctx.lineWidth = Math.max(0.5, 1.2 * s0);
      ctx.globalAlpha = 0.22 * fade;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, y0 - h);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ─── Distant Technical Panel ────────────────────────────────────────────────
// ONE small, low-contrast trackside sign in the far-right background, parked
// behind the grandstand roofline. Desktop + faint tablet only; omitted on
// mobile. Static — no animation.
function drawTechnicalPanel(ctx, right, W, H, isTablet) {
  const n = right.length;
  if (n < 4) return;

  const anchorIdx = Math.min(Math.round(0.20 * (n - 1)), n - 1);
  const rp = right[anchorIdx];
  const s = rp.t;

  const pw = Math.min(W * (isTablet ? 0.060 : 0.075), isTablet ? 104 : 132);
  const ph = pw * 0.80;

  // Park the panel just outside the stand face (same lateral factor as
  // drawGrandstand plus a seating-depth margin), clamped inside the canvas
  // and below the navbar so it reads as distant background architecture.
  const standK = isTablet ? 0.10 : 0.15;
  let px = rp.x + W * (standK * Math.pow(Math.max(s, 0.05), 0.65) + 0.075);
  px = Math.max(8, Math.min(px, W - pw - 12));
  const py = Math.max(H * 0.095, H * 0.115);

  const dim = isTablet ? 0.65 : 1;
  ctx.save();

  // Dark panel body
  ctx.globalAlpha = 0.82 * dim;
  ctx.fillStyle = '#0a0a10';
  ctx.fillRect(px, py, pw, ph);

  // Subtle border
  ctx.globalAlpha = 0.30 * dim;
  ctx.strokeStyle = 'rgba(130,130,150,1)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);

  // Panel text — extremely low contrast monospace
  const fs = Math.max(7, pw * 0.095);
  ctx.font = `600 ${fs}px 'JetBrains Mono', 'Fira Code', monospace`;
  ctx.textBaseline = 'top';
  const lines = ['BUILD', 'DEPLOY', 'SCALE', 'REPEAT_'];
  const lx = px + pw * 0.12;
  let ly = py + ph * 0.12;
  const lh = (ph * 0.76) / lines.length;
  lines.forEach((ln, li) => {
    const isLast = li === lines.length - 1;
    ctx.fillStyle = isLast ? '#B15A2B' : '#8b8b9c';
    ctx.globalAlpha = (isLast ? 0.60 : 0.34) * dim;
    ctx.fillText(ln, lx, ly);
    ly += lh;
  });

  ctx.restore();
}

// ─── Trackside Concrete Barrier ────────────────────────────────────────────────
// Low concrete barrier: body + graphite top cap + orange reflective stripe
// + thin top-rail line for a physical, structured feel.
function drawTracksideBarrier(ctx, right, W, H, vpX, isMobile, isTablet) {
  const n = right.length;
  if (n < 2) return;

  const barrierH = isMobile ? 0.013 : 0.018;   // slightly taller for visibility
  const capH = isMobile ? 0.004 : 0.006;
  const lateralGap = W * (isMobile ? 0.006 : isTablet ? 0.010 : 0.013);
  const minS = isMobile ? 0.16 : 0.10;

  for (let i = 1; i < n; i++) {
    const r0 = right[i - 1], r1 = right[i];
    const s0 = r0.t, s1 = r1.t;
    if (s0 < minS) continue;

    const h0 = H * barrierH * Math.pow(s0, 0.72);
    const h1 = H * barrierH * Math.pow(s1, 0.72);
    const c0 = H * capH * Math.pow(s0, 0.72);
    const c1 = H * capH * Math.pow(s1, 0.72);
    const lg0 = lateralGap * Math.pow(s0, 0.58);
    const lg1 = lateralGap * Math.pow(s1, 0.58);
    const fade = Math.min(1, (s0 - minS) / 0.09);

    const x0 = r0.x + lg0, y0 = r0.y;
    const x1 = r1.x + lg1, y1 = r1.y;

    ctx.save();

    // ── Concrete body ──
    ctx.globalAlpha = (0.58 + 0.28 * s0) * fade;
    ctx.fillStyle = '#0c0c14';
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 - h1); ctx.lineTo(x0, y0 - h0);
    ctx.closePath();
    ctx.fill();

    // ── Graphite top cap ──
    ctx.fillStyle = '#1c1c2a';
    ctx.globalAlpha = 0.50 * fade;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h0 + c0); ctx.lineTo(x1, y1 - h1 + c1);
    ctx.lineTo(x1, y1 - h1); ctx.lineTo(x0, y0 - h0);
    ctx.closePath();
    ctx.fill();

    // ── Top rail line (thin bright edge) ──
    ctx.strokeStyle = 'rgba(80,80,100,0.60)';
    ctx.lineWidth = Math.max(0.5, 0.9 * s0);
    ctx.globalAlpha = 0.40 * fade;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h0); ctx.lineTo(x1, y1 - h1);
    ctx.stroke();

    // ── Sparse orange reflective segments ──
    if (i % 6 < 2) {
      ctx.fillStyle = `rgba(${C.orangeHex},1)`;
      ctx.globalAlpha = (0.30 + 0.22 * s0) * fade;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      ctx.lineTo(x1, y1 - c1 * 0.8); ctx.lineTo(x0, y0 - c0 * 0.8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

// ─── Stadium Lighting ─────────────────────────────────────────────────────────
// Tall flood-light towers anchored to visible poles above the grandstand.
// Each tower: pole + horizontal lamp arm + warm glow + subtle bloom streak.
// Slow independent pulse. Desktop 4-5 towers, tablet 3, mobile 1-2.
function drawStadiumLights(ctx, right, W, H, vpX, vpY, isMobile, isTablet, elapsed) {
  const n = right.length;
  if (n < 4) return;

  // Positions as normalised depth values (0=horizon → 1=foreground)
  const POS_D = [0.20, 0.36, 0.56, 0.76];
  const POS_T = [0.26, 0.50, 0.74];
  const POS_M = [0.42];       // mobile: just one subtle light
  const positions = isMobile ? POS_M : isTablet ? POS_T : POS_D;

  // How far right of the right track edge the tower sits
  const LAT = isMobile ? 0.075 : isTablet ? 0.095 : 0.130;

  positions.forEach((normS, idx) => {
    const rIdx = Math.min(Math.round(normS * (n - 1)), n - 1);
    const rp = right[rIdx];
    const s = rp.t;
    if (s < 0.14) return;

    const latOff = W * LAT * Math.pow(s, 0.68);
    const bx = rp.x + latOff;   // base X
    const by = rp.y;             // base Y (ground level at this depth)

    // Perspective-scaled tower height — tallest in foreground
    const tH = H * (isMobile ? 0.10 : isTablet ? 0.13 : 0.17) * Math.pow(s, 0.60);

    // Pole tip (where lamp lives)
    const px = bx;
    const py = by - tH;

    // Lamp arm extends inward (toward track) slightly
    const armLen = Math.max(3, tH * 0.18);
    const lampX = px - armLen;   // lamp head toward track
    const lampY = py;

    // Per-tower slow pulse (completely independent frequencies)
    const pulse = 0.68 + 0.32 * Math.sin(elapsed * 0.00048 + idx * 1.57);
    const fade = Math.min(1, (s - 0.14) / 0.10);

    ctx.save();

    // ── 1. Vertical pole ──
    const poleW = Math.max(0.7, 1.6 * Math.sqrt(s));
    ctx.globalAlpha = (0.30 + 0.30 * s) * fade;
    ctx.strokeStyle = 'rgba(58,58,76,1)';
    ctx.lineWidth = poleW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(px, py);
    ctx.stroke();

    // ── 2. Horizontal lamp arm ──
    ctx.globalAlpha = (0.28 + 0.28 * s) * fade;
    ctx.lineWidth = poleW * 0.65;
    ctx.beginPath();
    ctx.moveTo(px + armLen * 0.25, py);
    ctx.lineTo(lampX, lampY);
    ctx.stroke();

    // ── 3. Lamp head housing (small filled rect) ──
    const headW = Math.max(1.2, 3.5 * Math.sqrt(s));
    const headH = headW * 0.55;
    ctx.fillStyle = '#262636';
    ctx.globalAlpha = (0.60 + 0.30 * s) * fade;
    ctx.fillRect(lampX - headW, lampY - headH * 0.5, headW * 2, headH);

    // ── 4. Warm lamp glow (compact amber halo, size scales with depth & pulse) ──
    const glowR = Math.max(2.5, (isMobile ? 11 : isTablet ? 16 : 34) * s * pulse);
    const glow = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, glowR);
    glow.addColorStop(0, `rgba(${C.orangeHex},${(0.75 * pulse).toFixed(3)})`);
    glow.addColorStop(0.35, `rgba(${C.orangeHex},${(0.22 * pulse).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.globalAlpha = s * fade;
    ctx.beginPath();
    ctx.arc(lampX, lampY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // ── 5. Bright warm lamp core ──
    const coreR = Math.max(0.8, 2.6 * Math.sqrt(s));
    ctx.fillStyle = '#ffd9a0';
    ctx.globalAlpha = Math.min(1, pulse * s * 1.35) * fade;
    ctx.beginPath();
    ctx.arc(lampX, lampY, coreR, 0, Math.PI * 2);
    ctx.fill();

    // ── 5b. Local illumination wash on the nearby stand face ──
    // Same lateral anchor as drawGrandstand so the light lands ON the
    // structure. Tight radius + very low alpha: a spill, not a glow ball.
    const standK = isMobile ? 0.045 : isTablet ? 0.10 : 0.15;
    const washX = rp.x + W * standK * Math.pow(s, 0.65);
    const washY = rp.y - H * 0.055 * Math.pow(s, 0.68);
    const washR = Math.max(4, W * 0.050 * Math.pow(s, 0.68));
    const wash = ctx.createRadialGradient(washX, washY, 0, washX, washY, washR);
    wash.addColorStop(0, `rgba(${C.orangeHex},${(0.10 * pulse * s).toFixed(3)})`);
    wash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wash;
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.arc(washX, washY, washR, 0, Math.PI * 2);
    ctx.fill();

    // ── 6. Horizontal bloom streak (desktop/tablet only, slow drift) ──
    if (!isMobile && s > 0.22) {
      const sLen = Math.max(10, W * 0.038 * Math.pow(s, 0.58));
      const drift = Math.sin(elapsed * 0.00016 + idx * 1.2) * sLen * 0.10;
      const sa = 0.095 * pulse * s * fade;
      const sg = ctx.createLinearGradient(
        lampX - sLen + drift, lampY,
        lampX + sLen * 0.35 + drift, lampY
      );
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(0.38, `rgba(${C.orangeHex},${sa.toFixed(3)})`);
      sg.addColorStop(0.62, `rgba(230,170,110,${(sa * 0.65).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.globalAlpha = 1;
      const sThick = Math.max(0.5, 1.3 * s);
      ctx.fillRect(lampX - sLen + drift, lampY - sThick, sLen * 1.35, sThick * 2);
    }

    // ── 7. Ground spill cone (soft ellipse beneath tower base) ──
    const spW = W * (isMobile ? 0.032 : 0.050) * Math.pow(s, 0.68);
    const spH = spW * 0.22;
    const sp = ctx.createRadialGradient(bx, by, 0, bx, by, spW);
    sp.addColorStop(0, `rgba(${C.orangeHex},${(0.05 * pulse * s).toFixed(3)})`);
    sp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(1, spH / spW);
    ctx.fillStyle = sp;
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.arc(0, 0, spW, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  });
}

// ─── Track Surface, Kerbs & Edge Lines ───────────────────────────────────────
function drawTrack(ctx, left, right, center, W, H, vpX, vpY, isMobile) {
  const n = left.length;
  if (n === 0) return;

  // ── 1. Clip to road polygon ──
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.clip();

  // Neutral dark asphalt: transparent at horizon → graphite at foreground
  const g = ctx.createLinearGradient(0, vpY, 0, H + 20);
  g.addColorStop(0, "rgba(5, 5, 5, 0)");
  g.addColorStop(0.08, "rgba(8, 8, 10, 0.20)");
  g.addColorStop(0.22, "#0d0d11");
  g.addColorStop(0.55, "#141418");
  g.addColorStop(0.82, "#1a1a20");
  g.addColorStop(1, "#22222a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H + 20);

  // Subtle wet-track longitudinal sheen
  const sheen = ctx.createLinearGradient(W * 0.45, H * 0.45, W * 0.92, H * 0.96);
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0.024)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Subtle tire-path darkening: two thin dark bands along racing line
  // Clipped to road, drawn as a pair of thin dark strips along the centerline
  if (!isMobile) {
    ctx.save();
    // Re-apply clip
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (let i2 = 1; i2 < n; i2++) ctx.lineTo(left[i2].x, left[i2].y);
    for (let i2 = n - 1; i2 >= 0; i2--) ctx.lineTo(right[i2].x, right[i2].y);
    ctx.closePath();
    ctx.clip();
    // Draw two thin black strips following left/right of center track
    [left, right].forEach((edge, ei) => {
      for (let i2 = 1; i2 < n; i2++) {
        const prev = edge[i2 - 1], curr = edge[i2];
        const s2 = curr.t;
        if (s2 < 0.15) continue;
        const inset = (ei === 0 ? 1 : -1) * W * 0.028 * Math.pow(s2, 1.6);
        ctx.globalAlpha = 0.12 * Math.pow(s2, 0.8);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(1, W * 0.022 * Math.pow(s2, 1.7));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev.x + inset, prev.y);
        ctx.lineTo(curr.x + inset, curr.y);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // ── 2. Apex rumble kerb (inside curve, s = 0.30–0.65) ──
  for (let i = 1; i < n; i++) {
    const prev = left[i - 1];
    const curr = left[i];
    const s = curr.t;
    if (s < 0.30 || s > 0.65) continue;
    const kerbW = Math.max(1.8, (isMobile ? 4.5 : 8.0) * Math.pow(s, 1.4));
    ctx.fillStyle = (i % 2 === 0)
      ? `rgba(175, 22, 22, ${(0.35 + 0.35 * s).toFixed(2)})`
      : `rgba(210, 210, 220, ${(0.25 + 0.28 * s).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.lineTo(curr.x + kerbW, curr.y);
    ctx.lineTo(prev.x + kerbW, prev.y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore(); // release clip

  // ── 3. Left edge line — signature orange accent ──
  for (let i = 1; i < n; i++) {
    const prev = left[i - 1];
    const curr = left[i];
    const s = curr.t;
    if (s < 0.04) continue;
    const fade = Math.min(1, (s - 0.04) / 0.14);

    ctx.save();
    ctx.globalAlpha = (0.22 + 0.72 * s) * fade;
    ctx.strokeStyle = `rgba(${C.orangeHex}, 1)`;
    ctx.lineWidth = Math.max(0.6, (isMobile ? 2.8 : 3.6) * Math.sqrt(s));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();
    // Bloom halo in mid-foreground
    if (s > 0.32) {
      ctx.globalAlpha = 0.10 * s * fade;
      ctx.lineWidth = (isMobile ? 10 : 14) * s;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── 4. Right edge line — muted silver ──
  for (let i = 1; i < n; i++) {
    const prev = right[i - 1];
    const curr = right[i];
    const s = curr.t;
    if (s < 0.04) continue;
    const fade = Math.min(1, (s - 0.04) / 0.14);

    ctx.save();
    ctx.globalAlpha = (0.10 + 0.36 * s) * fade;
    ctx.strokeStyle = "#a0a0ae";
    ctx.lineWidth = Math.max(0.5, (isMobile ? 2.0 : 2.5) * Math.sqrt(s));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();
    ctx.restore();
  }

  // ── 5. Perspective dashed centerline ──
  for (let i = 1; i < n; i++) {
    const prev = center[i - 1];
    const curr = center[i];
    const s = curr.t;
    if (s < 0.10) continue;
    const fade = Math.min(1, (s - 0.10) / 0.15);
    const dash = Math.max(2.0, 26 * Math.pow(s, 1.7));
    const gap = Math.max(4.0, 30 * Math.pow(s, 1.7));

    ctx.save();
    ctx.globalAlpha = (0.08 + 0.34 * s) * fade;
    ctx.strokeStyle = "#e8e8f0";
    ctx.lineWidth = Math.max(0.6, (isMobile ? 1.8 : 2.4) * s);
    ctx.setLineDash([dash, gap]);
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

// ─── Track Luminaires ─────────────────────────────────────────────────────────
function drawTrackLights(ctx, left, elapsed, isMobile) {
  // Mobile: fewer lights, anchored in meaningful positions
  const stations = isMobile ? [0.30, 0.60, 0.85] : [0.20, 0.38, 0.56, 0.74, 0.90];

  stations.forEach((normS, i) => {
    const idx = Math.min(Math.floor(normS * (left.length - 1)), left.length - 1);
    const lp = left[idx];
    const s = lp.t;
    const isApex = (!isMobile && i === 2) || (isMobile && i === 1);
    const pulse = 0.72 + 0.28 * Math.sin(elapsed * 0.001 + i * 1.5);

    ctx.save();

    // Mounting post
    const postH = Math.max(2.5, (isMobile ? 10 : 13) * s);
    ctx.strokeStyle = `rgba(125,125,135,${(0.15 + 0.32 * s).toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 1.3 * s);
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y);
    ctx.lineTo(lp.x - 2, lp.y - postH);
    ctx.stroke();

    // Ground spill ellipse
    const poolW = Math.max(4, (isApex ? 38 : 26) * s);
    const poolH = Math.max(2, (isApex ? 14 : 10) * s);
    const poolG = ctx.createRadialGradient(lp.x + 4 * s, lp.y, 0, lp.x + 4 * s, lp.y, poolW);
    poolG.addColorStop(0, `rgba(${C.orangeHex},${(0.11 * pulse * s).toFixed(3)})`);
    poolG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.translate(lp.x + 4 * s, lp.y);
    ctx.scale(1, poolH / poolW);
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.arc(0, 0, poolW, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lamp glow
    const headX = lp.x - 2;
    const headY = lp.y - postH;
    const glowR = Math.max(2.5, (isApex ? 22 : 16) * s);
    const coreR = Math.max(0.8, 2.0 * Math.sqrt(s));
    const rg = ctx.createRadialGradient(headX, headY, 0, headX, headY, glowR);
    rg.addColorStop(0, `rgba(${C.orangeHex},${(pulse * 0.58).toFixed(2)})`);
    rg.addColorStop(1, `rgba(${C.orangeHex},0)`);

    ctx.globalAlpha = s * 0.85;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(headX, headY, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(1, pulse * s * 1.2);
    ctx.fillStyle = "#ffb278";
    ctx.beginPath();
    ctx.arc(headX, headY, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

// ─── Safe RoundRect Helper ───────────────────────────────────────────────────
function drawRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

// ─── Wet Road Dual Reflection ──────────────────────────────────────────────────
function drawReflection(ctx, car) {
  const { x, y, scale, alpha, s } = car;
  if (alpha < 0.05 || s < 0.10) return;
  const reflW = 48 * scale;
  const reflH = 14 * scale;
  ctx.save();
  ctx.translate(x, y + 6 * scale);
  ctx.scale(1, reflH / reflW);

  // Soft red reflection directly behind the dual rear lights on damp asphalt
  const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, reflW);
  rg.addColorStop(0, `rgba(255, 25, 20, ${(alpha * s * 0.32).toFixed(3)})`);
  rg.addColorStop(0.35, `rgba(${C.orangeHex}, ${(alpha * s * 0.10).toFixed(3)})`);
  rg.addColorStop(0.70, `rgba(10, 10, 15, ${(alpha * s * 0.05).toFixed(3)})`);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(0, 0, reflW, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ─── Premium Formula-Style Single-Seater ─────────────────────────────────────
// Coordinate space (after rotate/scale):
//   +x  = nose / direction of travel (toward horizon)
//   -x  = rear (toward viewer, rear wing here)
//   ±y  = lateral (wheels outside the body)
//
// Design targets from top-down reference:
//   Nose tip     : x = +84
//   Front wing   : x = 72-84,  y = ±30
//   Front tires  : x = 44-68,  y = ±20-±27  (center x=56, y=±23)
//   Sidepods     : x = -12-+26, y = ±22 (max width)
//   Cockpit      : x = 14-34,  y = ±7
//   Rear tires   : x = -46-–18, y = ±22-±30  (center x=-32, y=±26)
//   Rear wing    : x = -64-–48, y = ±30
// ─────────────────────────────────────────────────────────────────────────────
function drawCar(ctx, x, y, angle, scale, alpha, s = 0.5) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // LOD thresholds
  const isClose = s > 0.28;  // Suspend wishbones, mirror stalks, diffuser strakes
  const isDetailed = s > 0.16;  // Keep body fills; at horizon simplify to silhouette

  // ── PALETTE ──────────────────────────────────────────────────────────────
  const BODY_BASE = '#111118';  // Main body near-black
  const BODY_MID = '#1c1c28';  // Upper surface graphite
  const BODY_SPINE = '#252536';  // Engine cover highlight
  const TIRE_DARK = '#0c0c11';  // Slick rubber
  const RIM_COLOR = '#1a1a26';  // Aero rim face
  const WING_DARK = '#0e0e18';  // Wing surfaces
  const WING_MID = '#181826';  // Wing upper face
  const ACC = '#B15A2B';  // Portfolio orange

  // ════════════════════════════════════════════════════════════════════════
  // 1. GROUND SHADOW  (soft ellipse under the whole car)
  // ════════════════════════════════════════════════════════════════════════
  const sg = ctx.createRadialGradient(2, 0, 4, 2, 0, 84);
  sg.addColorStop(0, 'rgba(0,0,0,0.74)');
  sg.addColorStop(0.45, 'rgba(0,0,0,0.32)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(2, 0, 84, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // ════════════════════════════════════════════════════════════════════════
  // 2. REAR WING  (drawn first – partly hidden by body later)
  // ════════════════════════════════════════════════════════════════════════
  // Main plane: solid dark bar, y = ±30, deep enough to be clearly a wing
  ctx.fillStyle = WING_DARK;
  ctx.beginPath();
  drawRoundRect(ctx, -66, -30, 18, 60, 2);
  ctx.fill();

  // DRS upper element (slightly inset, lighter)
  ctx.fillStyle = WING_MID;
  ctx.beginPath();
  drawRoundRect(ctx, -63, -28, 12, 56, 1.5);
  ctx.fill();

  // Orange leading edge stripe
  ctx.fillStyle = 'rgba(177,90,43,0.88)';
  ctx.fillRect(-68, -28, 3, 56);

  // Endplate vertical fins
  [-30, 30].forEach(ey => {
    ctx.fillStyle = '#16162a';
    ctx.beginPath();
    drawRoundRect(ctx, -66, ey > 0 ? ey - 4 : ey, 18, 4, 1);
    ctx.fill();
  });

  // Swan-neck mounting pylons
  ctx.strokeStyle = '#22223a';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-44, -4); ctx.lineTo(-60, -4);
  ctx.moveTo(-44, 4); ctx.lineTo(-60, 4);
  ctx.stroke();

  // ════════════════════════════════════════════════════════════════════════
  // 3. REAR TIRES  (wide slicks, outside body, behind sidepod edge)
  // ════════════════════════════════════════════════════════════════════════
  [-1, 1].forEach(side => {
    const cy = side * 26;  // Tire center Y

    // Ground contact patch
    const tsg = ctx.createRadialGradient(-32, cy + 14, 0, -32, cy + 12, 17);
    tsg.addColorStop(0, 'rgba(0,0,0,0.72)');
    tsg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tsg;
    ctx.beginPath();
    ctx.ellipse(-32, cy + 14, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer tire rubber (tall rectangle = top view of round slick)
    ctx.fillStyle = TIRE_DARK;
    ctx.strokeStyle = '#202028';
    ctx.lineWidth = 1;
    ctx.beginPath();
    drawRoundRect(ctx, -46, cy - 14, 28, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Aero rim cover face
    ctx.fillStyle = RIM_COLOR;
    ctx.beginPath();
    drawRoundRect(ctx, -42, cy - 11, 22, 22, 3.5);
    ctx.fill();

    // Center lock nut (portfolio orange)
    ctx.fillStyle = ACC;
    ctx.beginPath();
    ctx.arc(-31, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // ════════════════════════════════════════════════════════════════════════
  // 4. UNDERFLOOR  (the flat carbon plank beneath the body)
  // ════════════════════════════════════════════════════════════════════════
  ctx.fillStyle = '#090910';
  ctx.beginPath();
  ctx.moveTo(38, -13);
  ctx.lineTo(28, -23);
  ctx.lineTo(-36, -23);
  ctx.lineTo(-50, -15);
  ctx.lineTo(-50, 15);
  ctx.lineTo(-36, 23);
  ctx.lineTo(28, 23);
  ctx.lineTo(38, 13);
  ctx.closePath();
  ctx.fill();

  // Floor edge orange pinstripe
  ctx.strokeStyle = ACC;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = alpha * 0.60;
  ctx.beginPath();
  ctx.moveTo(26, -23); ctx.lineTo(-34, -23);
  ctx.moveTo(26, 23); ctx.lineTo(-34, 23);
  ctx.stroke();
  ctx.globalAlpha = alpha;

  // Diffuser strakes (only close-up)
  if (isClose) {
    ctx.strokeStyle = '#17171f';
    ctx.lineWidth = 1.1;
    [-10, -3.5, 3.5, 10].forEach(dy => {
      ctx.beginPath();
      ctx.moveTo(-35, dy); ctx.lineTo(-50, dy * 0.9);
      ctx.stroke();
    });
  }

  // ════════════════════════════════════════════════════════════════════════
  // 5. MAIN BODY OUTER SILHOUETTE  (the dominant car shape)
  //    Wide enough that sidepods read as real volume
  // ════════════════════════════════════════════════════════════════════════
  ctx.fillStyle = BODY_BASE;
  ctx.beginPath();
  ctx.moveTo(84, 0);          // Nose tip (very fine point)
  ctx.lineTo(76, -3.5);       // Nosecone shoulder
  ctx.lineTo(42, -9);         // Front bulkhead
  ctx.lineTo(30, -12);        // Cockpit rim
  ctx.lineTo(22, -24);        // Sidepod leading edge (INTAKE MOUTH)
  ctx.lineTo(6, -26);        // Sidepod widest shoulder
  ctx.lineTo(-14, -22);       // Sidepod undercut waist
  ctx.lineTo(-30, -17);       // Coke-bottle taper
  ctx.lineTo(-46, -10);       // Rear crash structure
  ctx.lineTo(-50, -6);        // Rear tail
  ctx.lineTo(-50, 6);
  ctx.lineTo(-46, 10);
  ctx.lineTo(-30, 17);
  ctx.lineTo(-14, 22);
  ctx.lineTo(6, 26);
  ctx.lineTo(22, 24);
  ctx.lineTo(30, 12);
  ctx.lineTo(42, 9);
  ctx.lineTo(76, 3.5);
  ctx.closePath();
  ctx.fill();
  // Faint outer rim highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // ════════════════════════════════════════════════════════════════════════
  // 6. UPPER BODY  (lighter mid-layer giving depth)
  // ════════════════════════════════════════════════════════════════════════
  ctx.fillStyle = BODY_MID;
  ctx.beginPath();
  ctx.moveTo(44, 0);
  ctx.lineTo(32, -7.5);
  ctx.lineTo(10, -17);
  ctx.lineTo(-12, -15);
  ctx.lineTo(-38, -8.5);
  ctx.lineTo(-48, 0);
  ctx.lineTo(-38, 8.5);
  ctx.lineTo(-12, 15);
  ctx.lineTo(10, 17);
  ctx.lineTo(32, 7.5);
  ctx.closePath();
  ctx.fill();

  // Engine cover spine (lightest, narrowest)
  ctx.fillStyle = BODY_SPINE;
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(28, -5.5);
  ctx.lineTo(-4, -9.5);
  ctx.lineTo(-30, -7);
  ctx.lineTo(-44, 0);
  ctx.lineTo(-30, 7);
  ctx.lineTo(-4, 9.5);
  ctx.lineTo(28, 5.5);
  ctx.closePath();
  ctx.fill();

  // ════════════════════════════════════════════════════════════════════════
  // 7. SIDEPOD AIR INTAKE OPENINGS
  // ════════════════════════════════════════════════════════════════════════
  [-1, 1].forEach(side => {
    ctx.fillStyle = '#040407';
    ctx.beginPath();
    drawRoundRect(ctx, 17, side > 0 ? 14 : -23, 9, 11, 2);
    ctx.fill();
  });

  // ════════════════════════════════════════════════════════════════════════
  // 8. SIDE MIRRORS  (only close-up)
  // ════════════════════════════════════════════════════════════════════════
  if (isClose) {
    [-1, 1].forEach(side => {
      // Stalk
      ctx.strokeStyle = '#202030';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(26, side * 10);
      ctx.lineTo(26, side * 14);
      ctx.stroke();
      // Mirror housing
      ctx.fillStyle = '#13131e';
      ctx.fillRect(24.5, side > 0 ? 13.2 : -15.4, 3.5, 1.8);
    });
  }

  // ════════════════════════════════════════════════════════════════════════
  // 9. SUSPENSION WISHBONES  (triangular A-arms, only close-up)
  // ════════════════════════════════════════════════════════════════════════
  if (isClose) {
    ctx.strokeStyle = '#1e1e2c';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    [-1, 1].forEach(side => {
      // Front upper / lower wishbones
      ctx.beginPath();
      ctx.moveTo(64, side * 6); ctx.lineTo(56, side * 23);
      ctx.moveTo(48, side * 8.5); ctx.lineTo(56, side * 23);
      // Rear wishbones
      ctx.moveTo(-24, side * 9); ctx.lineTo(-32, side * 26);
      ctx.moveTo(-42, side * 7); ctx.lineTo(-32, side * 26);
      ctx.stroke();
    });
  }

  // ════════════════════════════════════════════════════════════════════════
  // 10. FRONT TIRES  (slightly narrower than rears, outside body)
  // ════════════════════════════════════════════════════════════════════════
  [-1, 1].forEach(side => {
    const cy = side * 23;

    // Ground contact
    const tsg = ctx.createRadialGradient(56, cy + 12, 0, 56, cy + 10, 14);
    tsg.addColorStop(0, 'rgba(0,0,0,0.70)');
    tsg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tsg;
    ctx.beginPath();
    ctx.ellipse(56, cy + 12, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tire rubber
    ctx.fillStyle = TIRE_DARK;
    ctx.strokeStyle = '#1e1e28';
    ctx.lineWidth = 1;
    ctx.beginPath();
    drawRoundRect(ctx, 44, cy - 11, 24, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Aero rim
    ctx.fillStyle = RIM_COLOR;
    ctx.beginPath();
    drawRoundRect(ctx, 48, cy - 8.5, 16, 17, 2.5);
    ctx.fill();

    // Center lock
    ctx.fillStyle = ACC;
    ctx.beginPath();
    ctx.arc(56, cy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // ════════════════════════════════════════════════════════════════════════
  // 11. FRONT WING  (solid triangular aerodynamic assembly)
  //     Must read as ONE clear wing shape, not thin lines
  // ════════════════════════════════════════════════════════════════════════
  // Lower main plane – the widest element, extends y ±30
  ctx.fillStyle = WING_DARK;
  ctx.beginPath();
  ctx.moveTo(84, 0);      // Nose tip
  ctx.lineTo(76, -4);     // Nosecone left
  ctx.lineTo(70, -30);    // Outer tip left
  ctx.lineTo(62, -30);    // Left endplate outer
  ctx.lineTo(65, -5);     // Inner endplate left
  ctx.lineTo(65, 5);     // Inner endplate right
  ctx.lineTo(62, 30);    // Right endplate outer
  ctx.lineTo(70, 30);    // Outer tip right
  ctx.lineTo(76, 4);     // Nosecone right
  ctx.closePath();
  ctx.fill();

  // Upper cascade element (lighter, inset)
  ctx.fillStyle = WING_MID;
  ctx.beginPath();
  ctx.moveTo(82, 0);
  ctx.lineTo(74, -3.5);
  ctx.lineTo(68, -28);
  ctx.lineTo(65, -26);
  ctx.lineTo(68, -4);
  ctx.lineTo(68, 4);
  ctx.lineTo(65, 26);
  ctx.lineTo(68, 28);
  ctx.lineTo(74, 3.5);
  ctx.closePath();
  ctx.fill();

  // Endplate fins at wing tips
  [-30, 30].forEach(ey => {
    ctx.fillStyle = '#16162a';
    ctx.beginPath();
    drawRoundRect(ctx, 62, ey > 0 ? ey - 4 : ey, 10, 4, 1);
    ctx.fill();
  });

  // Orange leading edge accent (most visually prominent livery element)
  ctx.strokeStyle = ACC;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  ctx.moveTo(82, 0);
  ctx.lineTo(74, -4);
  ctx.lineTo(68, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(82, 0);
  ctx.lineTo(74, 4);
  ctx.lineTo(68, 30);
  ctx.stroke();
  ctx.globalAlpha = alpha;

  // ════════════════════════════════════════════════════════════════════════
  // 12. COCKPIT  (deep black tub + driver helmet)
  // ════════════════════════════════════════════════════════════════════════
  ctx.fillStyle = '#04040a';
  ctx.beginPath();
  ctx.ellipse(20, 0, 16, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Driver helmet
  ctx.fillStyle = '#c4c4d8';
  ctx.beginPath();
  ctx.arc(15.5, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Visor dark slit
  ctx.fillStyle = '#0e0e1a';
  ctx.beginPath();
  ctx.arc(17.5, 0, 3.2, -0.50, 0.50);
  ctx.fill();

  // ════════════════════════════════════════════════════════════════════════
  // 13. HALO SAFETY STRUCTURE
  // ════════════════════════════════════════════════════════════════════════
  ctx.strokeStyle = '#3c3c54';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';

  // Center forward pillar
  ctx.beginPath();
  ctx.moveTo(32, 0); ctx.lineTo(24, 0);
  ctx.stroke();

  // Curved hoop (left arc)
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.bezierCurveTo(24, -8.5, 13, -10, 7, -9.5);
  ctx.stroke();

  // Curved hoop (right arc)
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.bezierCurveTo(24, 8.5, 13, 10, 7, 9.5);
  ctx.stroke();

  // Faint metallic highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.bezierCurveTo(24, -8.5, 13, -10, 7, -9.5);
  ctx.stroke();

  // ════════════════════════════════════════════════════════════════════════
  // 14. ENGINE AIRBOX SCOOP
  // ════════════════════════════════════════════════════════════════════════
  ctx.fillStyle = '#030306';
  ctx.beginPath();
  ctx.ellipse(5.5, 0, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2a40';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Central dorsal shark fin
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, 0); ctx.lineTo(-40, 0);
  ctx.stroke();

  // ════════════════════════════════════════════════════════════════════════
  // 15. ORANGE LIVERY ACCENTS
  // ════════════════════════════════════════════════════════════════════════
  ctx.strokeStyle = ACC;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha * 0.90;

  // Nose spine stripe
  ctx.beginPath();
  ctx.moveTo(80, 0); ctx.lineTo(36, 0);
  ctx.stroke();

  // Sidepod shoulder flow lines
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, -19); ctx.lineTo(-8, -16);
  ctx.moveTo(18, 19); ctx.lineTo(-8, 16);
  ctx.stroke();
  ctx.globalAlpha = alpha;

  // ════════════════════════════════════════════════════════════════════════
  // 16. TWO PHYSICALLY ATTACHED REAR RED LIGHTS
  //     Mounted on the rear crash structure, NOT floating dots
  // ════════════════════════════════════════════════════════════════════════
  const rlX = -52;
  const bloomR = Math.max(4, 16 * s);
  const bloomA = Math.min(1, 0.40 + 0.56 * s);

  [-7.5, 7.5].forEach(ly => {
    // Carbon mounting bezel (hard attachment to car body)
    ctx.fillStyle = '#07070b';
    ctx.strokeStyle = '#18181e';
    ctx.lineWidth = 0.8;
    ctx.fillRect(rlX - 1.8, ly - 3, 3.8, 6);
    ctx.strokeRect(rlX - 1.8, ly - 3, 3.8, 6);

    // Soft radial bloom (depth-responsive)
    const bg = ctx.createRadialGradient(rlX, ly, 0, rlX, ly, bloomR);
    bg.addColorStop(0, `rgba(255,32,22,${(0.95 * bloomA).toFixed(2)})`);
    bg.addColorStop(0.38, `rgba(230,15,10,${(0.46 * bloomA).toFixed(2)})`);
    bg.addColorStop(1, 'rgba(200,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(rlX, ly, bloomR, 0, Math.PI * 2);
    ctx.fill();

    // Bright LED lens face
    ctx.fillStyle = '#ff2525';
    ctx.fillRect(rlX - 1.0, ly - 2.2, 2.2, 4.4);

    // White-hot LED center
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rlX - 0.65, ly - 1.0, 1.3, 2.0);
  });

  // Horizontal anamorphic flare (foreground only)
  if (isClose && s > 0.36) {
    const fw = Math.max(14, 38 * s);
    const flg = ctx.createLinearGradient(rlX - fw, 0, rlX + 6, 0);
    flg.addColorStop(0, 'rgba(200,0,0,0)');
    flg.addColorStop(0.7, `rgba(255,28,18,${(0.18 * s).toFixed(2)})`);
    flg.addColorStop(1, `rgba(255,28,18,${(0.08 * s).toFixed(2)})`);
    ctx.fillStyle = flg;
    ctx.fillRect(rlX - fw, -3.5, fw + 6, 7);
  }

  ctx.restore();
}

// ─── Dual Motion Trail ────────────────────────────────────────────────────────
function drawTrail(ctx, history, isMobile) {
  const n = history.length;
  if (n < 2) return;
  const LT = -50;
  const trailOffset = 7.5; // Exactly aligned with the two rear rain lights

  [-trailOffset, trailOffset].forEach(offsetY => {
    for (let i = 1; i < n; i++) {
      const p0 = history[i - 1];
      const p1 = history[i];
      const ageF = i / n;
      const cos0 = Math.cos(p0.angle), sin0 = Math.sin(p0.angle);
      const cos1 = Math.cos(p1.angle), sin1 = Math.sin(p1.angle);
      const x0 = p0.x + (LT * p0.scale * cos0 - offsetY * p0.scale * sin0);
      const y0 = p0.y + (LT * p0.scale * sin0 + offsetY * p0.scale * cos0);
      const x1 = p1.x + (LT * p1.scale * cos1 - offsetY * p1.scale * sin1);
      const y1 = p1.y + (LT * p1.scale * sin1 + offsetY * p1.scale * cos1);

      ctx.save();
      ctx.globalAlpha = p1.alpha * ageF * (isMobile ? 0.28 : 0.34);
      ctx.strokeStyle = `rgba(${C.orangeHex},1)`;
      ctx.lineWidth = Math.max(0.5, (isMobile ? 2.2 : 3.0) * p1.scale * ageF);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      ctx.globalAlpha = p1.alpha * ageF * (isMobile ? 0.16 : 0.22);
      ctx.strokeStyle = "#ff2a1a";
      ctx.lineWidth = Math.max(0.4, (isMobile ? 0.9 : 1.2) * p1.scale * ageF);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.restore();
    }
  });
}


// ─── Ambient Particles ────────────────────────────────────────────────────────
function initParticles(W, H, isMobile) {
  const count = isMobile ? 6 : 12;
  // On mobile, keep particles on the right flank where the track is
  const xStart = isMobile ? 0.55 : 0.50;
  return Array.from({ length: count }, () => ({
    x: W * (xStart + Math.random() * (1 - xStart)),
    y: H * Math.random(),
    vx: (Math.random() - 0.5) * 0.10,
    vy: -(Math.random() * 0.15 + 0.03),
    size: Math.random() * 1.1 + 0.4,
    opacity: Math.random() * 0.10 + 0.03,
    orange: Math.random() < 0.20,
    life: Math.random(),
  }));
}

function tickParticles(particles, W, H, isMobile, dt) {
  const xMin = isMobile ? W * 0.50 : W * 0.44;
  particles.forEach(p => {
    p.x += p.vx * dt * 0.06;
    p.y += p.vy * dt * 0.06;
    p.life += dt * 0.00018;
    if (p.life >= 1 || p.y < -8 || p.x < xMin || p.x > W + 16) {
      const xStart = isMobile ? 0.55 : 0.50;
      p.x = W * (xStart + Math.random() * (1 - xStart));
      p.y = H * (0.25 + Math.random() * 0.75);
      p.life = 0;
    }
  });
}

function drawParticles(ctx, particles) {
  particles.forEach(p => {
    const fade = Math.sin(p.life * Math.PI);
    ctx.save();
    ctx.globalAlpha = p.opacity * fade;
    ctx.fillStyle = p.orange ? C.orange : "#9a9aa4";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

// ─── Typography Protection Atmosphere ────────────────────────────────────────
function drawAtmosphere(ctx, W, H, isMobile, isTablet) {
  let protectW, midAlpha;

  if (isMobile) {
    // Mobile: content is centered. Track sits on the right 25-45%.
    // We protect the left/center up to ~62% with a moderate gradient.
    // The track's geometric composition keeps it right naturally —
    // we do NOT need a heavy blanket mask.
    protectW = W * 0.62;
    midAlpha = "rgba(5,5,5,0.60)";
  } else if (isTablet) {
    protectW = W * 0.72;
    midAlpha = "rgba(5,5,5,0.72)";
  } else {
    // Desktop: strong left side protection, track on right 55%
    protectW = W * 0.46;
    midAlpha = "rgba(5,5,5,0.18)";
  }

  const lg = ctx.createLinearGradient(0, 0, protectW, 0);
  lg.addColorStop(0, "rgba(5,5,5,0.96)");
  lg.addColorStop(0.30, "rgba(5,5,5,0.90)");
  lg.addColorStop(0.55, midAlpha);
  lg.addColorStop(1, "rgba(5,5,5,0)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, H);

  // Subtle bottom fade
  const bf = ctx.createLinearGradient(0, H * 0.97, 0, H);
  bf.addColorStop(0, "rgba(5,5,5,0)");
  bf.addColorStop(1, "rgba(5,5,5,0.28)");
  ctx.fillStyle = bf;
  ctx.fillRect(0, 0, W, H);
}


// ─── Main Component ───────────────────────────────────────────────────────────
export default function HeroRacingBackground() {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);

  // Telemetry panel state — no canvas re-renders triggered
  const [panelVisible, setPanelVisible] = useState(false);
  const [isMobileUI, setIsMobileUI] = useState(false);
  const [isTabletUI, setIsTabletUI] = useState(false);
  const dismissTimer = useRef(null);

  // Panel anchor position tracks the canvas car position
  // We use a fixed viewport-relative anchor updated by the canvas
  const panelAnchor = useRef({ bottom: "18%", right: "4%" });

  const showPanel = useCallback(() => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    setPanelVisible(true);
  }, []);

  const hidePanel = useCallback(() => {
    setPanelVisible(false);
  }, []);

  const tapToggle = useCallback(() => {
    if (panelVisible) {
      hidePanel();
    } else {
      showPanel();
      dismissTimer.current = setTimeout(hidePanel, 4200);
    }
  }, [panelVisible, showPanel, hidePanel]);

  // Track screen size for the panel UI
  useEffect(() => {
    const update = () => {
      setIsMobileUI(window.innerWidth < 768);
      setIsTabletUI(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let W = 0, H = 0;
    let geo = { left: [], right: [], center: [], vpX: 0, vpY: 0, isMobile: false, isTablet: false, isCenteredLayout: false };
    let parts = [];
    let rafId = null;
    let t0 = null;
    let lastTs = 0;
    let visible = true;

    const PASS_MS = 3800;
    const PAUSE_MS = 1400;
    const CYCLE_MS = PASS_MS + PAUSE_MS;
    const trail = [];
    let TRAIL_N = 22;

    function resize() {
      W = canvas.offsetWidth || 1;
      H = canvas.offsetHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      geo = buildTrack(W, H);
      parts = initParticles(W, H, geo.isMobile);
      TRAIL_N = geo.isMobile ? 14 : 22;
      trail.length = 0;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(canvas);

    function frame(ts) {
      rafId = requestAnimationFrame(frame);
      if (!visible) return;
      if (t0 === null) t0 = ts;

      const elapsed = ts - t0;
      const dt = Math.min(ts - lastTs, 50);
      lastTs = ts;

      // Clear
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const { left, right, center, vpX, vpY, isMobile, isTablet, isCenteredLayout } = geo;
      if (!center.length) return;

      // 1. Horizon haze
      drawDistantHaze(ctx, W, H, vpX, vpY, isMobile);

      // Reduced-motion state resolved once per frame. The grandstand itself
      // is static; only background lamp values animate — frozen here when
      // reduced motion is requested.
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const envElapsed = prefersReduced ? 0 : elapsed;

      // 2. Grandstand environment (drawn BEFORE track so track sits on top)
      drawGrandstand(ctx, right, W, H, vpX, vpY, isMobile, isTablet, envElapsed);
      drawTracksideBarrier(ctx, right, W, H, vpX, isMobile, isTablet);
      drawGrandstandFence(ctx, right, W, H, isMobile, isTablet);
      if (!isMobile) drawTechnicalPanel(ctx, right, W, H, isTablet);

      // 3. Track surface
      drawTrack(ctx, left, right, center, W, H, vpX, vpY, isMobile);

      // 4. Luminaires (track-side mount poles)
      drawTrackLights(ctx, left, elapsed, isMobile);

      // 4b. Stadium flood lights (above grandstand)
      drawStadiumLights(ctx, right, W, H, vpX, vpY, isMobile, isTablet, envElapsed);

      // Reduced motion: static car at mid-track, environment still rendered
      if (prefersReduced) {
        const car = sampleCar(0.40, center, isMobile);
        drawReflection(ctx, car);
        drawCar(ctx, car.x, car.y, car.angle, car.scale, car.alpha, car.s);
        drawParticles(ctx, parts);
        drawAtmosphere(ctx, W, H, isMobile, isTablet);
        return;
      }

      // 4. Car animation
      const cycleT = elapsed % CYCLE_MS;
      const inPass = cycleT < PASS_MS;

      if (!inPass) {
        trail.length = 0;
      } else {
        const linP = cycleT / PASS_MS;
        const p = linP < 0.5
          ? 2 * linP * linP
          : 1 - Math.pow(-2 * linP + 2, 2) / 2;

        const car = sampleCar(p, center, isMobile);
        drawReflection(ctx, car);

        trail.push({ x: car.x, y: car.y, angle: car.angle, alpha: car.alpha, scale: car.scale });
        if (trail.length > TRAIL_N) trail.shift();
        drawTrail(ctx, trail, isMobile);

        drawCar(ctx, car.x, car.y, car.angle, car.scale, car.alpha, car.s);
      }

      // 5. Particles
      tickParticles(parts, W, H, isMobile, dt);
      drawParticles(ctx, parts);

      // 6. Atmosphere protection overlay
      drawAtmosphere(ctx, W, H, isMobile, isTablet);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Panel position:
  // Desktop: lower-right of the racing section
  // Mobile: lower-right corner, never covering CTAs
  const containerRight = isMobileUI ? "2%" : "5%";
  const containerBottom = isMobileUI ? "8%" : "8%";
  const hotspotSize = isMobileUI ? 44 : 56;

  return (
    <div ref={wrapperRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
      {/* Canvas layer — pointer-events none so it never blocks UI */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: "none" }}
      />

      {/*
        ── Telemetry Interaction Zone ──
        Wraps BOTH the hotspot button and the panel card in a single hover-aware
        container. This ensures mousing from hotspot → panel doesn't trigger leave.
        Mobile uses onClick only (hover events are not reliable on touch).
      */}
      <div
        style={{
          position: "absolute",
          bottom: containerBottom,
          right: containerRight,
          zIndex: 15,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 8,
          // Hover is on the container on desktop; mobile ignores these
          pointerEvents: "auto",
        }}
        onMouseEnter={!isMobileUI ? showPanel : undefined}
        onMouseLeave={!isMobileUI ? hidePanel : undefined}
      >
        {/* ── Telemetry Panel Card (renders above hotspot) ── */}
        <div
          aria-hidden={!panelVisible}
          style={{
            opacity: panelVisible ? 1 : 0,
            transform: panelVisible ? "translateY(0px) scale(1)" : "translateY(8px) scale(0.97)",
            transition: "opacity 200ms ease, transform 200ms ease",
            transformOrigin: "bottom right",
            pointerEvents: panelVisible ? "auto" : "none",
          }}
        >
          {/* Glass card */}
          <div
            style={{
              width: isMobileUI ? 186 : 230,
              background: "rgba(9,9,13,0.94)",
              border: "1px solid rgba(177,90,43,0.32)",
              borderRadius: 8,
              padding: "11px 13px",
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.60), inset 0 1px 0 rgba(255,255,255,0.04)",
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#B15A2B",
                boxShadow: "0 0 7px rgba(177,90,43,0.85)",
                flexShrink: 0,
                animation: "pulse-orange 2s ease-in-out infinite",
              }} />
              <span style={{
                fontSize: isMobileUI ? 9 : 10,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: "#B15A2B",
                textTransform: "uppercase",
              }}>Engineering Run</span>
            </div>
            {/* Data rows */}
            {[
              { label: "Track", value: "ACTIVE", highlight: false },
              { label: "System", value: "MERN + AWS", highlight: false },
              { label: "Mode", value: "BUILDING", highlight: false },
              { label: "Status", value: "ONLINE", highlight: true },
            ].map(({ label, value, highlight }) => (
              <div key={label} style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 5,
              }}>
                <span style={{
                  fontSize: isMobileUI ? 9 : 9.5,
                  color: "rgba(150,150,162,0.78)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}>{label}</span>
                <span style={{
                  fontSize: isMobileUI ? 9.5 : 10.5,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: highlight ? "#4ade80" : "#e0e0ec",
                }}>{value}</span>
              </div>
            ))}
            {/* Footer */}
            <div style={{
              marginTop: 7, paddingTop: 6,
              borderTop: "1px solid rgba(255,255,255,0.05)",
              fontSize: isMobileUI ? 7.5 : 8.5,
              color: "rgba(110,110,122,0.50)",
              letterSpacing: "0.10em",
              textTransform: "uppercase",
            }}>Cloud Engineering</div>
          </div>
        </div>

        {/* ── Hotspot Button ── */}
        <button
          type="button"
          aria-label={panelVisible ? "Close racing telemetry" : "View racing telemetry"}
          aria-expanded={panelVisible}
          onClick={isMobileUI ? tapToggle : undefined}
          style={{
            width: hotspotSize,
            height: hotspotSize,
            borderRadius: "50%",
            border: `1px solid rgba(177,90,43,${panelVisible ? "0.65" : "0.28"})`,
            background: panelVisible ? "rgba(177,90,43,0.12)" : "rgba(5,5,5,0.18)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "border-color 200ms ease, background 200ms ease",
            outline: "none",
            flexShrink: 0,
          }}
        >
          <div style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#B15A2B",
            boxShadow: `0 0 ${panelVisible ? "10px" : "7px"} rgba(177,90,43,${panelVisible ? "0.95" : "0.72"})`,
            transition: "box-shadow 200ms ease",
          }} />
        </button>
      </div>
    </div>
  );
}
