"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Scroll-triggered cinematic entrance wrapper using IntersectionObserver.
 * Supports directional and 3D-perspective reveal while respecting prefers-reduced-motion.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "scale" | "cinema";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "220px 0px 220px 0px" }
    );

    observer.observe(el);
    const fallbackId = window.setTimeout(() => setVisible(true), 450);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackId);
    };
  }, []);

  const hiddenTransforms: Record<string, string> = {
    up: "opacity-0 translate-y-3",
    down: "opacity-0 -translate-y-3",
    left: "opacity-0 -translate-x-3",
    right: "opacity-0 translate-x-3",
    scale: "opacity-0 scale-[0.98]",
    cinema: "opacity-0 translate-y-3 scale-[0.985]",
  };

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${Math.min(delay, 120)}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-200 ${
        visible
          ? "opacity-100 translate-y-0 translate-x-0 scale-100"
          : hiddenTransforms[direction]
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Interactive 3D perspective tilt card with dynamic dual-tone radial spotlight glare
 * and luminous rim illumination. Automatically disables tilt on touch / reduced motion.
 */
export function Tilt3DCard({
  children,
  className = "",
  intensity = 9,
  glareColor = "rgba(129, 140, 248, 0.16)",
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glareColor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [glare, setGlare] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const card = ref.current;
      if (!card) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.matchMedia("(hover: none)").matches) return;

      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * intensity * 2;
      const rotateX = -(py - 0.5) * intensity * 2;

      setStyle({
        transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px) scale(1.012)`,
        transition: "transform 130ms cubic-bezier(0.22, 1, 0.36, 1)",
      });
      setGlare({ x: px * 100, y: py * 100, active: true });
    },
    [intensity]
  );

  const handleMouseLeave = useCallback(() => {
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)",
      transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
    });
    setGlare((g) => ({ ...g, active: false }));
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d", willChange: "transform", ...style }}
      className={`relative group/tilt ${className}`}
    >
      {/* Dynamic 3D Cursor Specular Glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
        style={{
          opacity: glare.active ? 1 : 0,
          background: `radial-gradient(circle 260px at ${glare.x}% ${glare.y}%, ${glareColor}, rgba(167, 139, 250, 0.06) 40%, transparent 72%)`,
        }}
      />
      {/* Subtle rim edge specular reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
        style={{
          opacity: glare.active ? 0.85 : 0,
          boxShadow: "inset 0 1px 0 0 rgba(255,255,255,0.14), 0 20px 50px -15px rgba(99,102,241,0.22)",
        }}
      />
      {children}
    </div>
  );
}

/**
 * Animated number counter that smoothly interpolates on scroll reveal.
 */
export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  duration = 1200,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setDisplay(Math.round(value * eased));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/**
 * Top viewport luminous scroll-progress hairline bar.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const bar = barRef.current;
      if (!bar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-indigo-500 via-violet-400 to-emerald-400 shadow-[0_0_12px_rgba(99,102,241,0.75)] transition-transform duration-75"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Global fixed cinematic aurora & subtle pointer-reactive ambient spotlight.
 */
export function CinematicBackdrop() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;

    const onMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const el = spotlightRef.current;
        if (!el) return;
        el.style.background = `radial-gradient(620px circle at ${latestX}px ${latestY}px, rgba(99, 102, 241, 0.065), transparent 65%)`;
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Lightweight Ambient Aurora Orbs (desktop only for 60fps mobile scrolling) */}
      <div
        className="hidden md:block absolute -top-48 left-1/4 w-[520px] h-[520px] rounded-full blur-[90px] opacity-20 animate-float-slow will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.55) 0%, transparent 70%)" }}
      />
      <div
        className="hidden md:block absolute top-1/3 -right-40 w-[440px] h-[440px] rounded-full blur-[90px] opacity-15 animate-float-slow delay-400 will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,0.5) 0%, transparent 70%)" }}
      />
      <div
        className="hidden md:block absolute -bottom-48 left-1/3 w-[460px] h-[460px] rounded-full blur-[96px] opacity-15 animate-float-slow delay-700 will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(16,185,129,0.45) 0%, transparent 70%)" }}
      />
      {/* Interactive Cursor Ambient Glow */}
      <div ref={spotlightRef} className="hidden md:block absolute inset-0 transition-opacity duration-500" />
    </div>
  );
}

/**
 * Lightweight 3D wireframe lattice + floating particles canvas for page headers & auth backdrops.
 */
export function Ambient3DCanvas({
  variant = "indigo",
  className = "",
}: {
  variant?: "indigo" | "emerald" | "violet";
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;
    let inView = true;

    const palette = {
      indigo: { primary: "129, 140, 248", secondary: "52, 211, 153" },
      emerald: { primary: "52, 211, 153", secondary: "129, 140, 248" },
      violet: { primary: "167, 139, 250", secondary: "56, 189, 248" },
    }[variant];

    const nodes = Array.from({ length: 28 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
      };
    });

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      raf = 0;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!reduced) t += 0.004;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.42;

      const cosY = Math.cos(t);
      const sinY = Math.sin(t);
      const cosX = Math.cos(t * 0.6);
      const sinX = Math.sin(t * 0.6);

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;
        const persp = 3 / (3 - z2);
        return {
          x: cx + x1 * scale * persp,
          y: cy + y2 * scale * persp,
          z: z2,
          persp,
        };
      });

      // Subtle connecting edges between close 3D neighbors
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          const dist = Math.hypot(dx, dy, dz);
          if (dist < 0.92) {
            const avgZ = (projected[i].z + projected[j].z) / 2;
            const alpha = Math.max(0.04, Math.min(0.24, (avgZ + 1.2) * 0.1));
            ctx.strokeStyle = `rgba(${palette.primary}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      projected.forEach((p, idx) => {
        const alpha = Math.max(0.12, Math.min(0.55, (p.z + 1.1) * 0.25));
        ctx.fillStyle =
          idx % 4 === 0
            ? `rgba(${palette.secondary}, ${alpha})`
            : `rgba(${palette.primary}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.4, 2.5 * p.persp), 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reduced && inView && !document.hidden) raf = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView && !reduced && !raf && !document.hidden) {
          raf = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && inView && !reduced && !raf) {
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    draw();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  );
}

/**
 * Accessible, animated FAQ Accordion with smooth spring icon rotation.
 */
export function FAQAccordion({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className={`rounded-2xl border transition-all duration-300 ${
              isOpen
                ? "glass-panel border-indigo-500/45 shadow-xl shadow-indigo-950/30"
                : "bg-slate-900/50 border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl"
            >
              <span className="text-sm sm:text-base font-semibold text-white font-display">
                {item.q}
              </span>
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 ${
                  isOpen ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-800/70 text-slate-400"
                }`}
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-xs sm:text-sm text-slate-300/90 leading-relaxed border-t border-slate-800/60 pt-3.5">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
