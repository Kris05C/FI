"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cpu, ShieldCheck, Code2, Sparkles, Layers } from "lucide-react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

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

// Triangular faces of the icosahedron for subtle translucent crystalline rendering
const ICO_FACES: [number, number, number][] = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

const OCTA_VERTS: Vec3[] = [
  { x: 0.48, y: 0, z: 0 },
  { x: -0.48, y: 0, z: 0 },
  { x: 0, y: 0.48, z: 0 },
  { x: 0, y: -0.48, z: 0 },
  { x: 0, y: 0, z: 0.48 },
  { x: 0, y: 0, z: -0.48 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

// Deterministic ambient 3D starfield
const STARFIELD: (Vec3 & { size: number; hue: "indigo" | "emerald" | "violet" })[] = Array.from(
  { length: 42 },
  (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 42);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1.4 + (i % 5) * 0.22;
    return {
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      size: 1 + (i % 3) * 0.5,
      hue: i % 5 === 0 ? "emerald" : i % 2 === 0 ? "indigo" : "violet",
    };
  }
);

function rotatePoint(p: Vec3, rx: number, ry: number, rz = 0): Vec3 {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  if (rz === 0) return { x: x1, y: y2, z: z2 };

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

export function Hero3DScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ targetX: 0.22, targetY: 0.28, curX: 0.22, curY: 0.28 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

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
    let inView = true;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      animId = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.31;

      pointerRef.current.curX += (pointerRef.current.targetX - pointerRef.current.curX) * 0.065;
      pointerRef.current.curY += (pointerRef.current.targetY - pointerRef.current.curY) * 0.065;

      if (!reducedMotion) {
        angle += 0.0052;
      }

      const ry = angle + pointerRef.current.curX * 1.15;
      const rx = angle * 0.62 + pointerRef.current.curY * 0.9;

      // Volumetric multi-stop radial core aura
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.06, cx, cy, radius * 1.85);
      aura.addColorStop(0, "rgba(99, 102, 241, 0.28)");
      aura.addColorStop(0.38, "rgba(139, 92, 246, 0.14)");
      aura.addColorStop(0.7, "rgba(16, 185, 129, 0.05)");
      aura.addColorStop(1, "rgba(6, 9, 19, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.85, 0, Math.PI * 2);
      ctx.fill();

      const project = (v: Vec3, rotX: number, rotY: number, rotZ = 0) => {
        const r = rotatePoint(v, rotX, rotY, rotZ);
        const persp = 3.5 / (3.5 - r.z);
        return {
          x: cx + r.x * radius * persp,
          y: cy + r.y * radius * persp,
          z: r.z,
          persp,
        };
      };

      // Deep Spatial 3D Starfield
      STARFIELD.forEach((star) => {
        const p = project(star, rx * 0.25, ry * 0.35);
        const alpha = Math.max(0.1, Math.min(0.65, (p.z + 1.8) / 3.2));
        const rgb =
          star.hue === "emerald"
            ? "52, 211, 153"
            : star.hue === "indigo"
            ? "129, 140, 248"
            : "167, 139, 250";
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, star.size * p.persp * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      // Gyroscopic 3D Orbital Rings (2 tilted planes)
      const drawRing = (tiltX: number, tiltZ: number, rScale: number, color: string, speed: number) => {
        const segs = 56;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const theta = (i / segs) * Math.PI * 2;
          const pt = project(
            { x: Math.cos(theta) * rScale, y: 0, z: Math.sin(theta) * rScale },
            rx * 0.45 + tiltX,
            ry * 0.65 + angle * speed,
            tiltZ
          );
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Orbiting glowing energy bead on ring
        const beadTheta = angle * (1.8 + speed);
        const bead = project(
          { x: Math.cos(beadTheta) * rScale, y: 0, z: Math.sin(beadTheta) * rScale },
          rx * 0.45 + tiltX,
          ry * 0.65 + angle * speed,
          tiltZ
        );
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.beginPath();
        ctx.arc(bead.x, bead.y, 2.5 * bead.persp, 0, Math.PI * 2);
        ctx.fill();
      };

      drawRing(0.55, 0.35, 1.38, "rgba(129, 140, 248, 0.25)", 0.35);
      drawRing(-0.65, -0.45, 1.24, "rgba(52, 211, 153, 0.22)", -0.5);

      // Project Outer Icosahedron
      const projIco = RAW_VERTS.map((v) => project(v, rx, ry));

      // Depth-sorted translucent crystalline faces (subtle glass facets)
      const sortedFaces = ICO_FACES.map(([a, b, c]) => {
        const pa = projIco[a];
        const pb = projIco[b];
        const pc = projIco[c];
        const avgZ = (pa.z + pb.z + pc.z) / 3;
        return { pa, pb, pc, avgZ };
      }).sort((f1, f2) => f1.avgZ - f2.avgZ);

      sortedFaces.forEach(({ pa, pb, pc, avgZ }) => {
        if (avgZ < -0.15) return;
        const faceAlpha = Math.max(0.015, Math.min(0.085, (avgZ + 0.3) * 0.065));
        ctx.fillStyle = `rgba(99, 102, 241, ${faceAlpha})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.lineTo(pc.x, pc.y);
        ctx.closePath();
        ctx.fill();
      });

      // Inner Counter-Rotating Emerald Octahedron Core
      const projOcta = OCTA_VERTS.map((v) => project(v, -rx * 1.25, -ry * 1.45));
      OCTA_EDGES.forEach(([a, b]) => {
        const pa = projOcta[a];
        const pb = projOcta[b];
        const depthAlpha = Math.max(0.25, Math.min(0.9, ((pa.z + pb.z) / 2 + 1) * 0.5));
        ctx.strokeStyle = `rgba(52, 211, 153, ${depthAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Radiant Core Singularity
      const coreGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius * 0.25);
      coreGlow.addColorStop(0, "rgba(167, 243, 208, 0.55)");
      coreGlow.addColorStop(0.5, "rgba(99, 102, 241, 0.22)");
      coreGlow.addColorStop(1, "rgba(99, 102, 241, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Depth-sorted Outer Icosahedron Edges
      const sortedEdges = [...ICO_EDGES].sort((e1, e2) => {
        const z1 = (projIco[e1[0]].z + projIco[e1[1]].z) / 2;
        const z2 = (projIco[e2[0]].z + projIco[e2[1]].z) / 2;
        return z1 - z2;
      });

      sortedEdges.forEach(([a, b]) => {
        const pa = projIco[a];
        const pb = projIco[b];
        const avgZ = (pa.z + pb.z) / 2;
        const alpha = Math.max(0.18, Math.min(0.95, (avgZ + 1.1) * 0.45));
        const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
        grad.addColorStop(0, `rgba(129, 140, 248, ${alpha})`);
        grad.addColorStop(1, `rgba(192, 132, 252, ${alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = avgZ > 0 ? 1.9 : 1.0;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Glowing Vertex Nodes
      projIco.forEach((p, idx) => {
        const alpha = Math.max(0.28, Math.min(1, (p.z + 1.1) * 0.52));
        const nodeR = Math.max(2.2, 3.9 * p.persp);
        ctx.fillStyle = idx % 4 === 0 ? `rgba(52, 211, 153, ${alpha})` : `rgba(199, 210, 254, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, nodeR, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reducedMotion && inView && !document.hidden) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView && !reducedMotion && !animId && !document.hidden) {
          animId = requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && inView && !reducedMotion && !animId) {
        animId = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    drawFrame();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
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
    setTilt({ x: -ny * 8, y: nx * 8 });
  };

  const handleMouseLeave = () => {
    pointerRef.current.targetX = 0.22;
    pointerRef.current.targetY = 0.28;
    setTilt({ x: 0, y: 0 });
    setHovered(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[270px] sm:h-[400px] lg:h-[490px] select-none"
      style={{ perspective: "1200px" }}
      aria-label="Interactive 3D Fi Engineering & AI Core Visualization"
    >
      {/* Subtle circular containment halo */}
      <div
        aria-hidden="true"
        className={`absolute inset-8 rounded-full border border-indigo-500/10 transition-all duration-700 pointer-events-none ${
          hovered ? "scale-105 border-indigo-400/25" : "scale-100"
        }`}
      />

      {/* 3D Spatial Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating 3D Parallax Telemetry Cards */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Top-left floating 3D card */}
        <div
          className="hidden sm:flex items-center gap-3 px-3.5 py-2.5 rounded-2xl glass-panel border border-indigo-500/35 shadow-2xl shadow-indigo-950/60 absolute top-6 left-2 lg:left-4 animate-float"
          style={{ transform: "translateZ(46px)" }}
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/35 flex items-center justify-center relative">
            <Cpu className="w-4 h-4 text-indigo-300" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
          </div>
          <div>
            <div className="text-[11px] font-bold font-display text-white flex items-center gap-1.5">
              AI Code Companion
            </div>
            <div className="text-[10px] text-indigo-300 font-mono">Metered • Server-Gated</div>
          </div>
        </div>

        {/* Bottom-right floating 3D card */}
        <div
          className="hidden sm:flex items-center gap-3 px-3.5 py-2.5 rounded-2xl glass-panel border border-emerald-500/35 shadow-2xl shadow-emerald-950/50 absolute bottom-9 right-2 lg:right-4 animate-float delay-300"
          style={{ transform: "translateZ(62px)" }}
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
          </div>
          <div>
            <div className="text-[11px] font-bold font-display text-white">Paise-Precision Ledger</div>
            <div className="text-[10px] text-emerald-300 font-mono">14-Day Refund Lifecycle</div>
          </div>
        </div>

        {/* Top-right floating 3D badge */}
        <div
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-violet-500/35 shadow-lg absolute top-14 right-4 animate-float delay-500"
          style={{ transform: "translateZ(34px)" }}
        >
          <Code2 className="w-3.5 h-3.5 text-violet-300" />
          <span className="text-[10px] font-semibold text-violet-200 font-mono">Next.js 15 • React 19</span>
        </div>

        {/* Mid-left 3D chip */}
        <div
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-sky-500/30 shadow-lg absolute bottom-24 left-2 animate-float delay-700"
          style={{ transform: "translateZ(28px)" }}
        >
          <Layers className="w-3.5 h-3.5 text-sky-300" />
          <span className="text-[10px] font-semibold text-sky-200 font-mono">Prisma + Strict RBAC</span>
        </div>

        {/* Center subtle core badge */}
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/80 border border-indigo-500/30 backdrop-blur-md absolute bottom-2 left-1/2 -translate-x-1/2 sm:bottom-6 sm:left-6 sm:translate-x-0 shadow-lg whitespace-nowrap"
          style={{ transform: "translateZ(26px)" }}
        >
          <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
          <span className="text-[10px] font-medium text-slate-200 tracking-wide">
            Interactive 3D Core
          </span>
        </div>
      </div>
    </div>
  );
}
