"use client";

import { motion } from "framer-motion";
// دي السيكشن الرئيسية اللي فوق في صفحة اللاندنج (الهيرو)
import {
  Activity,
  TrendingUp,
  CalendarCheck,
  Clock,
  ShieldCheck,
  Play,
} from "lucide-react";
import FloatingCard from "@/components/ui/FloatingCard";
import type { DecoShape, TrustItem } from "@/types";

/* ─────────────────── constants ─────────────────── */

const TRUST_ITEMS: TrustItem[] = [
  { label: "HIPAA Compliant" },
  { label: "14-day free trial" },
];

const DECORATIONS: DecoShape[] = [
  { kind: "square",   size: 18, x: "12%",  y: "14%",  rotate: 45, opacity: 0.08 },
  { kind: "square",   size: 14, x: "35%",  y: "8%",   rotate: 20, opacity: 0.06 },
  { kind: "square",   size: 10, x: "78%",  y: "18%",  rotate: 35, opacity: 0.07 },
  { kind: "triangle", size: 14, x: "88%",  y: "6%",   rotate: 15, opacity: 0.10 },
  { kind: "triangle", size: 12, x: "92%",  y: "12%",  rotate: -10, opacity: 0.08 },
  { kind: "triangle", size: 10, x: "82%",  y: "3%",   rotate: 30, opacity: 0.07 },
  { kind: "dot",      size: 4,  x: "25%",  y: "22%",  opacity: 0.18 },
  { kind: "dot",      size: 3,  x: "45%",  y: "5%",   opacity: 0.14 },
  { kind: "dot",      size: 5,  x: "68%",  y: "30%",  opacity: 0.12 },
  { kind: "dot",      size: 3,  x: "72%",  y: "10%",  opacity: 0.20 },
  { kind: "ring",     size: 22, x: "55%",  y: "12%",  opacity: 0.06 },
  { kind: "ring",     size: 16, x: "40%",  y: "75%",  opacity: 0.05 },
  { kind: "dot",      size: 3,  x: "15%",  y: "65%",  opacity: 0.12 },
  { kind: "dot",      size: 4,  x: "60%",  y: "80%",  opacity: 0.10 },
  { kind: "square",   size: 12, x: "50%",  y: "85%",  rotate: 45, opacity: 0.05 },
  { kind: "triangle", size: 10, x: "20%",  y: "88%",  rotate: 60, opacity: 0.06 },
];

/* ─────────────────── animation variants ─────────────────── */

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

const floatY = (delay: number, duration: number) => ({
  y: [0, -12, 0],
  transition: {
    delay,
    duration,
    repeat: Infinity,
    ease: "easeInOut" as const,
  },
});

/* ─────────────────── sub-components ─────────────────── */

function DecorationLayer() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Radial glow orbs */}
      <div className="absolute left-[15%] top-[40%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.08] blur-[100px]" />
      <div className="absolute right-[10%] top-[20%] h-[320px] w-[320px] rounded-full bg-indigo-400/[0.07] blur-[80px]" />
      <div className="absolute bottom-[10%] left-[50%] h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-blue-400/[0.06] blur-[90px]" />

      {/* Geometric shapes */}
      {DECORATIONS.map((d, i) => {
        const style: React.CSSProperties = {
          position: "absolute",
          left: d.x,
          top: d.y,
          width: d.size,
          height: d.size,
          opacity: d.opacity ?? 0.1,
          transform: d.rotate ? `rotate(${d.rotate}deg)` : undefined,
        };

        if (d.kind === "square") {
          return (
            <span
              key={i}
              style={style}
              className="block border border-white/60 rounded-[2px]"
            />
          );
        }
        if (d.kind === "triangle") {
          return (
            <span key={i} style={{ ...style, borderLeft: `${d.size / 2}px solid transparent`, borderRight: `${d.size / 2}px solid transparent`, borderBottom: `${d.size}px solid rgba(255,255,255,0.55)`, width: 0, height: 0 }} />
          );
        }
        if (d.kind === "ring") {
          return (
            <span
              key={i}
              style={style}
              className="block rounded-full border border-white/50"
            />
          );
        }
        /* dot */
        return (
          <span
            key={i}
            style={style}
            className="block rounded-full bg-white"
          />
        );
      })}
    </div>
  );
}

/* ─────────────────── Hero ─────────────────── */

export default function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-hero-gradient pt-[72px]">
      <DecorationLayer />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-8 lg:px-8 lg:py-28">
        {/* ────── Left column ────── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-start"
        >
          <motion.h1
            variants={fadeUp}
            className="max-w-xl text-[2.75rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
          >
            Elevate Your{" "}
            <span className="bg-gradient-to-r from-blue-200 via-white to-blue-100 bg-clip-text text-transparent">
              Healthcare
            </span>{" "}
            Operations
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-lg text-base leading-relaxed text-blue-100/80 sm:text-lg"
          >
            Unify patient management, clinical workflows, and real-time
            analytics into one powerful, AI-driven platform. Deliver
            exceptional care effortlessly.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-4">
            {/* Primary CTA */}
            <a
              href="http://localhost:5173/register"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-blue-700 shadow-xl shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-blue-900/20"
            >
              <span className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-50 to-white opacity-0 transition-opacity group-hover:opacity-100" />
              Start Free Trial
              <svg
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                return (
                  // السيكشن كله
                  <section className="relative overflow-hidden bg-white pb-24 pt-32 sm:pb-32 sm:pt-40">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                      <div className="text-center">
                        {/* العنوان الكبير */}
                        <motion.h1
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.7 }}
                          className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl"
                        >
                          Smart Hospital Management System
                        </motion.h1>
                        {/* وصف تحت العنوان */}
                        <motion.p
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.9, delay: 0.2 }}
                          className="mx-auto mt-6 max-w-2xl text-lg text-gray-600"
                        >
                          Streamline your hospital operations with AI-powered analytics, automated communication, and real-time reporting.
                        </motion.p>
                        {/* الأزرار */}
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 1.1, delay: 0.4 }}
                          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
                        >
                          {/* زرار التسجيل */}
                          <a
                            href="http://localhost:5173/register"
                            className="rounded-full bg-blue-600 px-8 py-3 text-lg font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:shadow-blue-600/40 hover:brightness-110"
                          >
                            Get Started
                          </a>
                          {/* زرار اعرف أكتر */}
                          <a
                            href="#features"
                            className="rounded-full border border-gray-300 px-8 py-3 text-lg font-medium text-gray-700 transition-all hover:border-blue-400 hover:text-blue-600"
                          >
                            Learn More
                          </a>
                        </motion.div>
                      </div>
                    </div>
                  </section>
                );
              title="Patient Vitals"
              subtitle="Real-time Monitoring"
              metric="+96.2%"
              metricLabel="Recovery Rate"
            />
          </motion.div>

          {/* ── Card 2 — AI Analytics (bottom-left) ── */}
          <motion.div
            animate={floatY(0.8, 5)}
            className="absolute bottom-16 left-0 z-20 w-[220px] sm:bottom-12 sm:left-4 lg:bottom-16 lg:left-0"
          >
            <FloatingCard
              delay={0.65}
              icon={<TrendingUp className="h-5 w-5" />}
              title="AI Insights"
              subtitle="No-show risk analysis"
            />
          </motion.div>

          {/* ── Card 3 — Appointment Notification (bottom-right) ── */}
          <motion.div
            animate={floatY(1.4, 5.5)}
            className="absolute bottom-0 right-2 z-10 w-[240px] sm:bottom-0 sm:right-0 lg:bottom-2 lg:right-4"
          >
            <FloatingCard
              delay={0.9}
              icon={<CalendarCheck className="h-5 w-5" />}
              title="Appointment"
              subtitle="Confirmed"
              footer={
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="h-3.5 w-3.5 text-blue-500" />
                  <span>
                    Today at{" "}
                    <span className="font-semibold text-gray-700">2:30 PM</span>
                  </span>
                </div>
              }
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
