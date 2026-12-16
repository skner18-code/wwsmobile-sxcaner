import React, { useEffect, useRef } from 'react';

export type BackgroundPreset =
  | 'matrix'
  | 'neon-bubbles'
  | 'sxcaner-circuits'
  | 'turquoise-waves';

export interface BackgroundOption {
  id: BackgroundPreset;
  label: string;
  description: string;
  swatch: [string, string];
}

export const BACKGROUND_STORAGE_KEY = 'wwsmobile_sxcaner_bg';

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  {
    id: 'matrix',
    label: 'Original Matrix',
    description: 'Lluvia de código y rejilla en perspectiva',
    swatch: ['#00e676', '#8ab4f8'],
  },
  {
    id: 'neon-bubbles',
    label: 'Burbujas de chat neón',
    description: 'Burbujas, símbolos @ y partículas flotantes',
    swatch: ['#25D366', '#22D3EE'],
  },
  {
    id: 'sxcaner-circuits',
    label: 'Circuitos SXcaner',
    description: 'Nodos, pistas y pulsos verde/cian',
    swatch: ['#3DDC84', '#22D3EE'],
  },
  {
    id: 'turquoise-waves',
    label: 'Olas de código turquesa',
    description: 'Ondas digitales, partículas y horizonte',
    swatch: ['#2DD4BF', '#00E676'],
  },
];

export function isValidBackgroundPreset(value: string | null): value is BackgroundPreset {
  return (
    value === 'matrix' ||
    value === 'neon-bubbles' ||
    value === 'sxcaner-circuits' ||
    value === 'turquoise-waves'
  );
}

interface MatrixBackdropProps {
  enabled: boolean;
  preset: BackgroundPreset;
}

interface FloatingBubble {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  speedY: number;
  driftPhase: number;
  driftAmp: number;
  tailLeft: boolean;
  isCyan: boolean;
  alpha: number;
}

interface FloatingAtSymbol {
  x: number;
  y: number;
  size: number;
  speedY: number;
  phase: number;
  isCyan: boolean;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  isCyan: boolean;
  alpha: number;
}

interface CircuitTrace {
  points: Array<{ x: number; y: number }>;
  totalLen: number;
  segLens: number[];
  isCyan: boolean;
  pulsePos: number;
  pulseSpeed: number;
}

interface WaveGlyph {
  waveIndex: number;
  xRatio: number;
  speed: number;
  char: string;
  alpha: number;
}

function drawRoundedBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  tailLeft: boolean
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);

  if (tailLeft) {
    ctx.lineTo(x + radius + 6, y + h);
    ctx.lineTo(x + 2, y + h + 7);
    ctx.lineTo(x + radius - 2, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  } else {
    ctx.lineTo(x + w - radius + 2, y + h);
    ctx.lineTo(x + w - 2, y + h + 7);
    ctx.lineTo(x + w - radius - 6, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  }

  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function MatrixBackdrop({ enabled, preset }: MatrixBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReduced = motionQuery ? motionQuery.matches : false;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    // Matrix state
    const matrixFontSize = 14;
    const matrixChars = '01WWSMOBILESXCANERSISTEMOBILEGIA><{}[]/*+=#';
    let matrixDrops: number[] = [];

    // Neon bubbles state
    let bubbles: FloatingBubble[] = [];
    let atSymbols: FloatingAtSymbol[] = [];
    let bubbleParticles: Particle[] = [];

    // Circuit state
    let circuitTraces: CircuitTrace[] = [];

    // Turquoise waves state
    let waveParticles: Particle[] = [];
    let waveGlyphs: WaveGlyph[] = [];
    const waveChars = '01<>/{}[]~=+-:*';

    const initScene = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (preset === 'matrix') {
        const columns = Math.ceil(width / matrixFontSize);
        matrixDrops = Array.from({ length: columns }, () =>
          prefersReduced ? Math.floor(Math.random() * (height / matrixFontSize)) : Math.random() * -40
        );
      } else if (preset === 'neon-bubbles') {
        const bubbleCount = Math.max(12, Math.min(24, Math.floor(width / 75)));
        bubbles = Array.from({ length: bubbleCount }, (_, idx) => {
          const w = 44 + Math.random() * 58;
          const h = 24 + Math.random() * 20;
          return {
            x: Math.random() * Math.max(1, width - w),
            y: Math.random() * (height + 120) - 60,
            w,
            h,
            r: 10,
            speedY: 0.22 + Math.random() * 0.42,
            driftPhase: Math.random() * Math.PI * 2,
            driftAmp: 10 + Math.random() * 18,
            tailLeft: idx % 2 === 0,
            isCyan: idx % 3 === 0,
            alpha: 0.14 + Math.random() * 0.16,
          };
        });

        const atCount = Math.max(10, Math.min(20, Math.floor(width / 95)));
        atSymbols = Array.from({ length: atCount }, (_, idx) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 13 + Math.floor(Math.random() * 12),
          speedY: 0.28 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          isCyan: idx % 2 === 0,
          alpha: 0.16 + Math.random() * 0.2,
        }));

        const pCount = Math.max(30, Math.min(60, Math.floor(width / 28)));
        bubbleParticles = Array.from({ length: pCount }, (_, idx) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1.1 + Math.random() * 2.1,
          speedY: 0.32 + Math.random() * 0.65,
          speedX: (Math.random() - 0.5) * 0.22,
          isCyan: idx % 3 === 0,
          alpha: 0.2 + Math.random() * 0.35,
        }));
      } else if (preset === 'sxcaner-circuits') {
        const cell = 48;
        const cols = Math.ceil(width / cell) + 1;
        const rows = Math.ceil(height / cell) + 1;
        const traceCount = Math.max(18, Math.min(34, Math.floor((width * height) / 42000)));
        const dirs = [
          { dx: 1, dy: 0 },
          { dx: -1, dy: 0 },
          { dx: 0, dy: 1 },
          { dx: 0, dy: -1 },
          { dx: 1, dy: 1 },
          { dx: 1, dy: -1 },
          { dx: -1, dy: 1 },
        ];

        circuitTraces = Array.from({ length: traceCount }, (_, idx) => {
          let gx = Math.floor(Math.random() * cols);
          let gy = Math.floor(Math.random() * rows);
          const points = [{ x: gx * cell, y: gy * cell }];
          const segments = 3 + Math.floor(Math.random() * 4);
          let lastDir = dirs[Math.floor(Math.random() * dirs.length)];

          for (let s = 0; s < segments; s++) {
            const candidate = dirs[Math.floor(Math.random() * dirs.length)];
            const dir =
              candidate.dx === -lastDir.dx && candidate.dy === -lastDir.dy ? lastDir : candidate;
            const steps = 1 + Math.floor(Math.random() * 3);
            gx = Math.max(0, Math.min(cols, gx + dir.dx * steps));
            gy = Math.max(0, Math.min(rows, gy + dir.dy * steps));
            const nextPt = { x: gx * cell, y: gy * cell };
            const prevPt = points[points.length - 1];
            if (nextPt.x !== prevPt.x || nextPt.y !== prevPt.y) {
              points.push(nextPt);
            }
            lastDir = dir;
          }

          const segLens: number[] = [];
          let totalLen = 0;
          for (let i = 1; i < points.length; i++) {
            const len = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
            segLens.push(len);
            totalLen += len;
          }

          return {
            points,
            totalLen: Math.max(totalLen, 1),
            segLens,
            isCyan: idx % 3 === 0,
            pulsePos: Math.random() * Math.max(totalLen, 1),
            pulseSpeed: 0.75 + Math.random() * 1.15,
          };
        });
      } else if (preset === 'turquoise-waves') {
        const pCount = Math.max(28, Math.min(54, Math.floor(width / 30)));
        waveParticles = Array.from({ length: pCount }, (_, idx) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1 + Math.random() * 2,
          speedY: 0.14 + Math.random() * 0.3,
          speedX: 0.15 + Math.random() * 0.3,
          isCyan: idx % 2 === 0,
          alpha: 0.18 + Math.random() * 0.3,
        }));

        waveGlyphs = Array.from({ length: 34 }, (_, idx) => ({
          waveIndex: idx % 4,
          xRatio: Math.random(),
          speed: 0.00025 + Math.random() * 0.00045,
          char: waveChars[idx % waveChars.length],
          alpha: 0.24 + Math.random() * 0.26,
        }));
      }
    };

    const renderMatrixStatic = () => {
      ctx.fillStyle = '#090d0b';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${matrixFontSize}px "JetBrains Mono", monospace`;
      for (let i = 0; i < matrixDrops.length; i++) {
        const x = i * matrixFontSize;
        for (let trail = 0; trail < 5; trail++) {
          const y = (matrixDrops[i] - trail) * matrixFontSize;
          if (y < 0 || y > height) continue;
          const char = matrixChars[(i + trail * 3) % matrixChars.length];
          const opacity = Math.max(0.06, 0.26 - trail * 0.05);
          ctx.fillStyle =
            i % 7 === 0
              ? `rgba(138, 180, 248, ${opacity})`
              : `rgba(0, 230, 118, ${opacity})`;
          ctx.fillText(char, x, y);
        }
      }
    };

    const renderNeonBubbles = (t: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Soft ambient glow washes
      const gradA = ctx.createRadialGradient(width * 0.18, height * 0.78, 10, width * 0.18, height * 0.78, width * 0.45);
      gradA.addColorStop(0, 'rgba(37, 211, 102, 0.09)');
      gradA.addColorStop(1, 'rgba(9, 13, 11, 0)');
      ctx.fillStyle = gradA;
      ctx.fillRect(0, 0, width, height);

      const gradB = ctx.createRadialGradient(width * 0.82, height * 0.25, 10, width * 0.82, height * 0.25, width * 0.4);
      gradB.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
      gradB.addColorStop(1, 'rgba(9, 13, 11, 0)');
      ctx.fillStyle = gradB;
      ctx.fillRect(0, 0, width, height);

      // Rising particles
      for (const p of bubbleParticles) {
        if (animate) {
          p.y -= p.speedY;
          p.x += p.speedX;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isCyan
          ? `rgba(34, 211, 238, ${p.alpha})`
          : `rgba(37, 211, 102, ${p.alpha})`;
        ctx.fill();
      }

      // Floating @ symbols
      for (const s of atSymbols) {
        if (animate) {
          s.y -= s.speedY;
          if (s.y < -30) {
            s.y = height + 30;
            s.x = Math.random() * width;
          }
        }
        const offsetX = Math.sin(t * 0.001 + s.phase) * 10;
        ctx.font = `600 ${s.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = s.isCyan
          ? `rgba(34, 211, 238, ${s.alpha})`
          : `rgba(61, 220, 132, ${s.alpha})`;
        ctx.fillText('@', s.x + offsetX, s.y);
      }

      // Floating neon chat bubbles
      for (const b of bubbles) {
        if (animate) {
          b.y -= b.speedY;
          if (b.y + b.h + 12 < 0) {
            b.y = height + 24;
            b.x = Math.random() * Math.max(1, width - b.w);
          }
        }
        const drawX = b.x + Math.sin(t * 0.0008 + b.driftPhase) * b.driftAmp;
        const strokeColor = b.isCyan
          ? `rgba(34, 211, 238, ${b.alpha * 1.45})`
          : `rgba(37, 211, 102, ${b.alpha * 1.45})`;
        const fillColor = b.isCyan
          ? `rgba(34, 211, 238, ${b.alpha * 0.24})`
          : `rgba(37, 211, 102, ${b.alpha * 0.26})`;

        drawRoundedBubble(ctx, drawX, b.y, b.w, b.h, b.r, b.tailLeft);
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        // Subtle inner message lines
        const lineY1 = b.y + b.h * 0.4;
        const lineY2 = b.y + b.h * 0.66;
        ctx.beginPath();
        ctx.moveTo(drawX + 9, lineY1);
        ctx.lineTo(drawX + b.w * 0.72, lineY1);
        ctx.moveTo(drawX + 9, lineY2);
        ctx.lineTo(drawX + b.w * 0.48, lineY2);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = b.isCyan
          ? `rgba(165, 243, 252, ${b.alpha * 0.9})`
          : `rgba(187, 247, 208, ${b.alpha * 0.9})`;
        ctx.stroke();
      }
    };

    const renderSxcanerCircuits = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle technological grid
      const gridStep = 48;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgba(61, 220, 132, 0.055)';
      ctx.stroke();

      // Circuit traces & traveling pulses
      for (const trace of circuitTraces) {
        if (trace.points.length < 2) continue;

        ctx.beginPath();
        ctx.moveTo(trace.points[0].x, trace.points[0].y);
        for (let i = 1; i < trace.points.length; i++) {
          ctx.lineTo(trace.points[i].x, trace.points[i].y);
        }
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = trace.isCyan
          ? 'rgba(34, 211, 238, 0.16)'
          : 'rgba(61, 220, 132, 0.17)';
        ctx.stroke();

        // Solder pads / nodes at joints
        for (let i = 0; i < trace.points.length; i++) {
          const pt = trace.points[i];
          const isEndpoint = i === 0 || i === trace.points.length - 1;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isEndpoint ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fillStyle = isEndpoint
            ? '#090d0b'
            : trace.isCyan
              ? 'rgba(34, 211, 238, 0.3)'
              : 'rgba(61, 220, 132, 0.3)';
          ctx.fill();
          if (isEndpoint) {
            ctx.lineWidth = 1.3;
            ctx.strokeStyle = trace.isCyan
              ? 'rgba(34, 211, 238, 0.42)'
              : 'rgba(61, 220, 132, 0.45)';
            ctx.stroke();
          }
        }

        // Traveling energy pulse
        if (animate) {
          trace.pulsePos += trace.pulseSpeed;
          if (trace.pulsePos > trace.totalLen) {
            trace.pulsePos = 0;
          }
        }

        let rem = trace.pulsePos;
        for (let i = 0; i < trace.segLens.length; i++) {
          const segLen = trace.segLens[i];
          if (rem <= segLen || i === trace.segLens.length - 1) {
            const ratio = segLen > 0 ? Math.min(1, Math.max(0, rem / segLen)) : 0;
            const p0 = trace.points[i];
            const p1 = trace.points[i + 1];
            const px = p0.x + (p1.x - p0.x) * ratio;
            const py = p0.y + (p1.y - p0.y) * ratio;

            const glow = ctx.createRadialGradient(px, py, 0, px, py, 11);
            if (trace.isCyan) {
              glow.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
              glow.addColorStop(0.45, 'rgba(34, 211, 238, 0.25)');
              glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
            } else {
              glow.addColorStop(0, 'rgba(134, 239, 172, 0.72)');
              glow.addColorStop(0.45, 'rgba(61, 220, 132, 0.25)');
              glow.addColorStop(1, 'rgba(61, 220, 132, 0)');
            }
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(px, py, 11, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = trace.isCyan ? '#a5f3fc' : '#bbf7d0';
            ctx.fill();
            break;
          }
          rem -= segLen;
        }
      }
    };

    const renderTurquoiseWaves = (t: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const phase = animate ? t * 0.001 : 0.6;
      const waves = [
        { baseY: height * 0.34, amp: 28, freq: 0.0042, speed: 0.9, color: 'rgba(45, 212, 191, 0.26)' },
        { baseY: height * 0.48, amp: 36, freq: 0.0034, speed: -0.7, color: 'rgba(20, 184, 166, 0.22)' },
        { baseY: height * 0.62, amp: 24, freq: 0.0051, speed: 1.1, color: 'rgba(0, 230, 118, 0.20)' },
        { baseY: height * 0.74, amp: 18, freq: 0.006, speed: -0.85, color: 'rgba(56, 189, 248, 0.16)' },
      ];

      // Ambient top-to-bottom teal mist
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(13, 148, 136, 0.05)');
      wash.addColorStop(0.55, 'rgba(20, 184, 166, 0.08)');
      wash.addColorStop(1, 'rgba(0, 230, 118, 0.06)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      // Draw waves
      waves.forEach((w, idx) => {
        ctx.beginPath();
        const step = 12;
        for (let x = 0; x <= width + step; x += step) {
          const y =
            w.baseY +
            Math.sin(x * w.freq + phase * w.speed + idx * 1.3) * w.amp +
            Math.cos(x * w.freq * 0.5 - phase * 0.6) * (w.amp * 0.35);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = w.color;
        ctx.stroke();

        // Soft fill under wave
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(45, 212, 191, 0.025)' : 'rgba(0, 230, 118, 0.02)';
        ctx.fill();
      });

      // Digital code glyphs surfing the waves
      ctx.font = '12px "JetBrains Mono", monospace';
      for (const g of waveGlyphs) {
        if (animate) {
          g.xRatio += g.speed;
          if (g.xRatio > 1.03) g.xRatio = -0.03;
        }
        const w = waves[g.waveIndex];
        const x = g.xRatio * width;
        const y =
          w.baseY +
          Math.sin(x * w.freq + phase * w.speed + g.waveIndex * 1.3) * w.amp +
          Math.cos(x * w.freq * 0.5 - phase * 0.6) * (w.amp * 0.35) -
          6;
        ctx.fillStyle =
          g.waveIndex % 2 === 0
            ? `rgba(94, 234, 212, ${g.alpha})`
            : `rgba(110, 231, 183, ${g.alpha})`;
        ctx.fillText(g.char, x, y);
      }

      // Floating particles
      for (const p of waveParticles) {
        if (animate) {
          p.y -= p.speedY;
          p.x += p.speedX;
          if (p.y < -8) p.y = height + 8;
          if (p.x > width + 8) p.x = -8;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isCyan
          ? `rgba(45, 212, 191, ${p.alpha})`
          : `rgba(0, 230, 118, ${p.alpha})`;
        ctx.fill();
      }
    };

    initScene();

    const handleResize = () => {
      initScene();
      if (prefersReduced) {
        if (preset === 'matrix') renderMatrixStatic();
        else if (preset === 'neon-bubbles') renderNeonBubbles(0, false);
        else if (preset === 'sxcaner-circuits') renderSxcanerCircuits(false);
        else renderTurquoiseWaves(0, false);
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReduced = event.matches;
      cancelAnimationFrame(animationFrameId);
      initScene();
      if (prefersReduced) {
        if (preset === 'matrix') renderMatrixStatic();
        else if (preset === 'neon-bubbles') renderNeonBubbles(0, false);
        else if (preset === 'sxcaner-circuits') renderSxcanerCircuits(false);
        else renderTurquoiseWaves(0, false);
      } else {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', handleResize);
    motionQuery?.addEventListener('change', handleMotionChange);

    let lastMatrixTime = 0;
    const matrixIntervalMs = 65;

    const loop = (timestamp: number) => {
      if (preset === 'matrix') {
        if (timestamp - lastMatrixTime >= matrixIntervalMs) {
          lastMatrixTime = timestamp;
          ctx.fillStyle = 'rgba(9, 13, 11, 0.14)';
          ctx.fillRect(0, 0, width, height);
          ctx.font = `${matrixFontSize}px "JetBrains Mono", monospace`;

          for (let i = 0; i < matrixDrops.length; i++) {
            const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
            const x = i * matrixFontSize;
            const y = matrixDrops[i] * matrixFontSize;

            ctx.fillStyle =
              i % 7 === 0 ? 'rgba(138, 180, 248, 0.38)' : 'rgba(0, 230, 118, 0.35)';
            ctx.fillText(text, x, y);

            if (y > height && Math.random() > 0.975) {
              matrixDrops[i] = 0;
            }
            matrixDrops[i] += 1;
          }
        }
      } else if (preset === 'neon-bubbles') {
        renderNeonBubbles(timestamp, true);
      } else if (preset === 'sxcaner-circuits') {
        renderSxcanerCircuits(true);
      } else if (preset === 'turquoise-waves') {
        renderTurquoiseWaves(timestamp, true);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    if (prefersReduced) {
      if (preset === 'matrix') renderMatrixStatic();
      else if (preset === 'neon-bubbles') renderNeonBubbles(0, false);
      else if (preset === 'sxcaner-circuits') renderSxcanerCircuits(false);
      else renderTurquoiseWaves(0, false);
    } else {
      animationFrameId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      motionQuery?.removeEventListener('change', handleMotionChange);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled, preset]);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      data-background-preset={preset}
    >
      <canvas
        ref={canvasRef}
        className={`h-full w-full ${preset === 'matrix' ? 'opacity-65' : 'opacity-90'}`}
      />

      {/* Perspective grid for Original Matrix */}
      {preset === 'matrix' && (
        <div
          className="absolute inset-x-0 bottom-0 h-56 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0, 230, 118, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 230, 118, 0.18) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
            transform: 'perspective(500px) rotateX(62deg)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          }}
        />
      )}

      {/* Perspective horizon grid for Turquoise Waves */}
      {preset === 'turquoise-waves' && (
        <div
          className="absolute inset-x-0 bottom-0 h-64 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(45, 212, 191, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 230, 118, 0.2) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
            transform: 'perspective(480px) rotateX(64deg)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
          }}
        />
      )}
    </div>
  );
}
