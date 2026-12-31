"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: "spark" | "confetti";
  rotation: number;
  rotationSpeed: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

// Khulna Mail brand-forward festive palette
const CELEBRATION_COLORS = [
  "#E60000", // Brand Red
  "#FF3B3B", // Bright Crimson
  "#026B06", // Brand Green
  "#18A51D", // Vibrant Emerald
  "#4ADE80", // Mint Spark
  "#FFD45C", // Festive Gold
  "#FFFFFF", // Crisp White
];

const CELEBRATION_DURATION_MS = 12000;

export default function NewYearCelebration({
  enabled = true,
  isPreview = false,
  onClose,
}: {
  enabled?: boolean;
  isPreview?: boolean;
  onClose?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  const handleClose = useCallback(() => {
    setFadingOut(true);
    window.setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, 320);
  }, [onClose]);

  useEffect(() => {
    if (!enabled || !visible) return;
    if (typeof window === "undefined") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const reducedTimer = window.setTimeout(handleClose, 5000);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        window.clearTimeout(reducedTimer);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => window.removeEventListener("keydown", handleKeyDown);
    }

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const handleResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const pickColor = () =>
      CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];

    let particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const launchRocket = () => {
      rockets.push({
        x: w * (0.08 + Math.random() * 0.84),
        y: h + 12,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(7.8 + Math.random() * 3.4),
        targetY: h * (0.14 + Math.random() * 0.34),
        color: pickColor(),
        trail: [],
      });
    };

    const burst = (x: number, y: number, primary?: string) => {
      const count = 62 + Math.floor(Math.random() * 20);
      const baseColor = primary ?? pickColor();
      const accentColor = Math.random() > 0.4 ? "#FFD45C" : "#FFFFFF";
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = Math.random() * 5.2 + 1.1;
        const maxLife = 80 + Math.floor(Math.random() * 35);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          color: Math.random() > 0.3 ? baseColor : accentColor,
          size: Math.random() * 3.5 + 1.6,
          kind: "spark",
          rotation: 0,
          rotationSpeed: 0,
        });
      }
    };

    const spawnConfetti = () => {
      const count = Math.min(125, Math.max(65, Math.floor(w / 11)));
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h - h,
          vx: Math.random() * 2.4 - 1.2,
          vy: Math.random() * 2.4 + 1.1,
          life: 280 + Math.floor(Math.random() * 160),
          maxLife: 440,
          color: pickColor(),
          size: Math.random() * 7 + 4,
          kind: "confetti",
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
        });
      }
    };

    spawnConfetti();
    burst(w * 0.22, h * 0.26, "#18A51D");
    burst(w * 0.78, h * 0.28, "#E60000");
    launchRocket();

    const rocketInterval = window.setInterval(() => {
      if (rockets.length < 3) {
        launchRocket();
      }
    }, 850);

    let rafId = 0;

    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, CELEBRATION_DURATION_MS - 600);

    const autoCloseTimer = window.setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, CELEBRATION_DURATION_MS);

    const animate = () => {
      ctx.clearRect(0, 0, w, h);

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.065;

        ctx.beginPath();
        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          if (t === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.75;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.4) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw particles
      const nextParticles: Particle[] = [];
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.life -= 1;
        if (p.life <= 0) continue;

        p.x += p.vx;
        p.y += p.vy;

        const alpha =
          p.kind === "spark"
            ? Math.max(0, p.life / p.maxLife)
            : Math.min(1, p.life / 45);

        if (p.kind === "spark") {
          p.vx *= 0.982;
          p.vy += 0.036;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          p.vy += 0.015;
          p.rotation += p.rotationSpeed;
          ctx.save();
          ctx.globalAlpha = alpha * 0.92;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3.4, p.size, p.size * 0.58);
          ctx.restore();
        }

        nextParticles.push(p);
      }
      particles = nextParticles;

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(rocketInterval);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(autoCloseTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, visible, onClose, handleClose]);

  if (!enabled || !visible) return null;

  return (
    <div
      id="km-newyear-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Happy New Year 2027 Celebration"
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[linear-gradient(135deg,rgba(1,40,4,0.96)_0%,rgba(6,16,8,0.95)_48%,rgba(74,4,4,0.95)_100%)] p-4 transition-opacity duration-300 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Ambient Brand Green & Red Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#026B06]/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#E60000]/30 blur-[110px]"
      />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Centered Editorial Glass Celebration Card */}
      <div className="km-ny-pop relative z-10 w-full max-w-[560px] overflow-hidden border border-white/20 bg-black/45 px-6 py-8 text-center text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-10 sm:py-10">
        {/* Top Dual-Color Brand Accent Bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#E60000_0%,#E60000_46%,#FFD45C_50%,#026B06_54%,#026B06_100%)]"
        />

        {/* Khulna Mail Logo Pill */}
        <div className="km-ny-float mx-auto mb-5 inline-flex items-center justify-center rounded-sm bg-white px-4 py-1.5 shadow-lg">
          <Image
            src="/logo.png"
            alt="খুলনা মেইল"
            width={180}
            height={60}
            priority
            className="h-[42px] w-auto object-contain sm:h-[48px]"
          />
        </div>

        {/* Eyebrow Badge */}
        <div>
          <span className="inline-block border border-[#ffd45c]/60 bg-[#ffd45c]/10 px-4 py-1 text-[12px] font-bold tracking-[4px] text-[#ffd45c] sm:text-[13px]">
            ✦ WELCOME 2027 ✦
          </span>
        </div>

        {/* Giant Gradient 2027 Display Number */}
        <div className="mt-3 bg-[linear-gradient(90deg,#4ADE80_0%,#FFD45C_48%,#FF4D4D_100%)] bg-clip-text text-[clamp(62px,13vw,108px)] font-black leading-none tracking-tight text-transparent drop-shadow-[0_6px_28px_rgba(255,212,92,0.3)]">
          2027
        </div>

        {/* Main Bilingual Greeting */}
        <h1 className="mt-2 text-[clamp(26px,5vw,38px)] font-extrabold leading-tight text-white">
          শুভ নববর্ষ ২০২৭!
        </h1>
        <p className="mt-1 text-[16px] font-bold tracking-wide text-[#ffd45c] sm:text-[18px]">
          Happy New Year!
        </p>

        <p className="mx-auto mt-3 max-w-md text-[14.5px] font-medium leading-relaxed text-slate-200 sm:text-[15.5px]">
          সত্য ও বস্তুনিষ্ঠ সংবাদের সাথে নতুন বছরের অসংখ্য শুভেচ্ছা ও ভালোবাসা।
        </p>

        {/* Brand Gradient CTA Button */}
        <div className="mt-7 flex items-center justify-center">
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer bg-[linear-gradient(90deg,#E60000_0%,#b50000_48%,#026B06_52%,#038a09_100%)] px-8 py-3 text-[15px] font-bold text-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-1 ring-white/30 transition hover:scale-105 hover:ring-[#ffd45c] active:scale-95"
          >
            {isPreview ? "প্রিভিউ বন্ধ করুন ✕" : "ওয়েবসাইটে প্রবেশ করুন →"}
          </button>
        </div>

        {/* Bottom 12s Auto-Close Progress Bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-white/15"
        >
          <div className="km-ny-progress h-full w-full bg-[linear-gradient(90deg,#026B06_0%,#FFD45C_50%,#E60000_100%)]" />
        </div>
      </div>
    </div>
  );
}
