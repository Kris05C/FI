"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cpu, ShieldCheck, Code2, Sparkles } from "lucide-react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// Golden ratio icosahedron vertices
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_VERTS: Vec3[] = [
  { x: -1, y: PHI, z: 0 },
  { x: 1, y: PHI, z: 0 },
  { x: -1, y: -PHI, z: 0 },
  { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI },
  { x: 0, y: 1, z: PHI },
  { x: 0, y: -1, z: -PHI },
  { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 },
  { x: PHI, y: 0, z: 1 },
  { x: -PHI, y: 0, z: -1 },
  { x: -PHI, y: 0, z: 1 },
].map((v) => {
  const len = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / len, y: v.y / len, z: v.z / len };
});

const ICO_EDGES: [number, number][] = [
  [0, 1], [0, 5], [0, 7], [0, 10], [0, 11],
  [1, 5], [1, 7], [1, 8], [1, 9],
  [2, 3], [2, 4], [2, 6], [2, 10], [2, 11],
  [3, 4], [3, 6], [3, 8], [3, 9],
  [4, 5], [4, 9], [4, 11],
  [5, 9], [5, 11],
  [6, 7], [6, 8], [6, 10],
  [7, 8], [7, 10],
  [8, 9], [10, 11],
];

// Inner octahedron core
const OCTA_VERTS: Vec3[] = [
  { x: 0.52, y: 0, z: 0 },
  { x: -0.52, y: 0, z: 0 },
  { x: 0, y: 0.52, z: 0 },
  { x: 0, y: -0.52, z: 0 },
  { x: 0, y: 0, z: 0.52 },
  { x: 0, y: 0, z: -0.52 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

function rotatePoint(p: Vec3, rx: number, ry: number): Vec3 {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function Hero3DScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ targetX: 0.25, targetY: 0.35, curX: 0.25, curY: 0.35 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let angle = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.31;

      // Smooth pointer interpolation
      pointerRef.current.curX += (pointerRef.current.targetX - pointerRef.current.curX) * 0.06;
      pointerRef.current.curY += (pointerRef.current.targetY - pointerRef.current.curY) * 0.06;

      if (!reducedMotion) {
        angle += 0.0055;
      }

      const ry = angle + pointerRef.current.curX * 1.1;
      const rx = angle * 0.65 + pointerRef.current.curY * 0.85;

      // Ambient radial aura
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.65);
      aura.addColorStop(0, "rgba(99, 102, 241, 0.22)");
      aura.addColorStop(0.5, "rgba(139, 92, 246, 0.08)");
      aura.addColorStop(1, "rgba(9, 13, 22, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting 3D ring particles
      const ringCount = 26;
      for (let i = 0; i < ringCount; i++) {
        const theta = (i / ringCount) * Math.PI * 2 + angle * 1.4;
        const p: Vec3 = {
          x: Math.cos(theta) * 1.32,
          y: Math.sin(theta) * 0.34,
          z: Math.sin(theta) * 1.15,
        };
        const rp = rotatePoint(p, rx * 0.5 + 0.3, ry * 0.8);
        const perspective = 3.2 / (3.2 - rp.z);
        const px = cx + rp.x * radius * perspective;
        const py = cy + rp.y * radius * perspective;
        const alpha = Math.max(0.15, Math.min(0.9, (rp.z + 1.4) / 2.6));
        ctx.fillStyle = i % 3 === 0 ? `rgba(52, 211, 153, ${alpha})` : `rgba(129, 140, 248, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.8 * perspective, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project helper
      const project = (v: Vec3, rotX: number, rotY: number) => {
        const r = rotatePoint(v, rotX, rotY);
        const persp = 3.4 / (3.4 - r.z);
        return {
          x: cx + r.x * radius * persp,
          y: cy + r.y * radius * persp,
          z: r.z,
          persp,
        };
      };

      // Inner Octahedron (counter-rotating)
      const projOcta = OCTA_VERTS.map((v) => project(v, -rx * 1.2, -ry * 1.4));
      OCTA_EDGES.forEach(([a, b]) => {
        const pa = projOcta[a];
        const pb = projOcta[b];
        const depthAlpha = Math.max(0.2, Math.min(0.85, ((pa.z + pb.z) / 2 + 1) * 0.45));
        ctx.strokeStyle = `rgba(52, 211, 153, ${depthAlpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Outer Icosahedron
      const projIco = RAW_VERTS.map((v) => project(v, rx, ry));
      const sortedEdges = [...ICO_EDGES].sort((e1, e2) => {
        const z1 = (projIco[e1[0]].z + projIco[e1[1]].z) / 2;
        const z2 = (projIco[e2[0]].z + projIco[e2[1]].z) / 2;
        return z1 - z2;
      });

      sortedEdges.forEach(([a, b]) => {
        const pa = projIco[a];
        const pb = projIco[b];
        const avgZ = (pa.z + pb.z) / 2;
        const alpha = Math.max(0.16, Math.min(0.95, (avgZ + 1.1) * 0.44));
        const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
        grad.addColorStop(0, `rgba(129, 140, 248, ${alpha})`);
        grad.addColorStop(1, `rgba(167, 139, 250, ${alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = avgZ > 0 ? 1.8 : 1.0;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Vertex nodes
      projIco.forEach((p, idx) => {
        const alpha = Math.max(0.25, Math.min(1, (p.z + 1.1) * 0.5));
        const nodeR = Math.max(2.2, 3.8 * p.persp);
        ctx.fillStyle = idx % 4 === 0 ? `rgba(52, 211, 153, ${alpha})` : `rgba(165, 180, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, nodeR, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.targetX = nx;
    pointerRef.current.targetY = ny;
    setTilt({ x: -ny * 7, y: nx * 7 });
  };

  const handleMouseLeave = () => {
    pointerRef.current.targetX = 0.25;
    pointerRef.current.targetY = 0.35;
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[360px] sm:h-[420px] lg:h-[460px] select-none"
      style={{ perspective: "1100px" }}
      aria-label="Interactive 3D FI Engineering & AI Core Visualization"
    >
      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating 3D Parallax Cards */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Top-left floating 3D card */}
        <div
          className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-indigo-500/30 shadow-xl shadow-indigo-950/50 absolute top-6 left-2 lg:left-4 animate-float"
          style={{ transform: "translateZ(42px)" }}
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold font-display text-white">AI Code Companion</div>
            <div className="text-[10px] text-indigo-300 font-mono">Metered • Server-Gated</div>
          </div>
        </div>

        {/* Bottom-right floating 3D card */}
        <div
          className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-emerald-500/30 shadow-xl shadow-emerald-950/40 absolute bottom-8 right-2 lg:right-4 animate-float delay-300"
          style={{ transform: "translateZ(56px)" }}
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold font-display text-white">Paise-Precision Ledger</div>
            <div className="text-[10px] text-emerald-300 font-mono">14-Day Refund Lifecycle</div>
          </div>
        </div>

        {/* Top-right floating 3D badge */}
        <div
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-violet-500/30 shadow-lg absolute top-14 right-6 animate-float delay-500"
          style={{ transform: "translateZ(30px)" }}
        >
          <Code2 className="w-3.5 h-3.5 text-violet-400" />
          <span className="text-[10px] font-semibold text-violet-200 font-mono">Next.js 15 + TypeScript</span>
        </div>

        {/* Center subtle core badge */}
        <div
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 border border-indigo-500/30 backdrop-blur-md absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 sm:left-6 sm:translate-x-0"
          style={{ transform: "translateZ(24px)" }}
        >
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span className="text-[10px] font-medium text-slate-300">Interactive 3D Architecture Core</span>
        </div>
      </div>
    </div>
  );
}
