import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, TrendingUp, CalendarCheck, Clock, ShieldCheck, Play } from 'lucide-react';
import landingHeroBg from '../../assets/landing-hero-bg.jpg';
import FloatingCard from './FloatingCard';

/* ── types ── */
type ShapeKind = 'square' | 'triangle' | 'dot' | 'ring';
interface DecoShape { kind: ShapeKind; size: number; x: string; y: string; rotate?: number; opacity?: number; }

const DECORATIONS: DecoShape[] = [
  { kind: 'square', size: 18, x: '12%', y: '14%', rotate: 45, opacity: 0.08 },
  { kind: 'square', size: 14, x: '35%', y: '8%', rotate: 20, opacity: 0.06 },
  { kind: 'square', size: 10, x: '78%', y: '18%', rotate: 35, opacity: 0.07 },
  { kind: 'triangle', size: 14, x: '88%', y: '6%', rotate: 15, opacity: 0.10 },
  { kind: 'triangle', size: 12, x: '92%', y: '12%', rotate: -10, opacity: 0.08 },
  { kind: 'triangle', size: 10, x: '82%', y: '3%', rotate: 30, opacity: 0.07 },
  { kind: 'dot', size: 4, x: '25%', y: '22%', opacity: 0.18 },
  { kind: 'dot', size: 3, x: '45%', y: '5%', opacity: 0.14 },
  { kind: 'dot', size: 5, x: '68%', y: '30%', opacity: 0.12 },
  { kind: 'dot', size: 3, x: '72%', y: '10%', opacity: 0.20 },
  { kind: 'ring', size: 22, x: '55%', y: '12%', opacity: 0.06 },
  { kind: 'ring', size: 16, x: '40%', y: '75%', opacity: 0.05 },
  { kind: 'dot', size: 3, x: '15%', y: '65%', opacity: 0.12 },
  { kind: 'dot', size: 4, x: '60%', y: '80%', opacity: 0.10 },
  { kind: 'square', size: 12, x: '50%', y: '85%', rotate: 45, opacity: 0.05 },
  { kind: 'triangle', size: 10, x: '20%', y: '88%', rotate: 60, opacity: 0.06 },
];

const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } };
const floatY = (delay: number, duration: number) => ({ y: [0, -12, 0], transition: { delay, duration, repeat: Infinity, ease: 'easeInOut' as const } });

function DecorationLayer() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-[15%] top-[40%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.08] blur-[100px]" />
      <div className="absolute right-[10%] top-[20%] h-[320px] w-[320px] rounded-full bg-indigo-400/[0.07] blur-[80px]" />
      <div className="absolute bottom-[10%] left-[50%] h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-blue-400/[0.06] blur-[90px]" />
      {DECORATIONS.map((d, i) => {
        const style: React.CSSProperties = { position: 'absolute', left: d.x, top: d.y, width: d.size, height: d.size, opacity: d.opacity ?? 0.1, transform: d.rotate ? `rotate(${d.rotate}deg)` : undefined };
        if (d.kind === 'square') return <span key={i} style={style} className="block border border-white/60 rounded-[2px]" />;
        if (d.kind === 'triangle') return <span key={i} style={{ ...style, borderLeft: `${d.size / 2}px solid transparent`, borderRight: `${d.size / 2}px solid transparent`, borderBottom: `${d.size}px solid rgba(255,255,255,0.55)`, width: 0, height: 0 }} />;
        if (d.kind === 'ring') return <span key={i} style={style} className="block rounded-full border border-white/50" />;
        return <span key={i} style={style} className="block rounded-full bg-white" />;
      })}
    </div>
  );
}

export default function HeroSection() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  return (
    <section
      className="relative min-h-screen overflow-hidden pt-[72px]"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.28) 0%, rgba(30, 58, 138, 0.20) 42%, rgba(37, 99, 235, 0.15) 100%), url(${landingHeroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <DecorationLayer />
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-8 lg:px-8 lg:py-28">
        {/* Left column */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex flex-col items-start">
          <motion.h1 variants={fadeUp} className="max-w-xl text-[2.75rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
            A Heritage In Care.{' '}
            <span className="bg-gradient-to-r from-blue-200 via-white to-blue-100 bg-clip-text text-transparent">Reputation</span>{' '}
            In Excellence.
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-lg text-base leading-relaxed text-blue-100/80 sm:text-lg">
            Unify patient management, clinical workflows, and real-time analytics into one powerful, AI-driven platform. Deliver exceptional care effortlessly.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/register" className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-blue-700 shadow-xl shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-blue-900/20">
              <span className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-50 to-white opacity-0 transition-opacity group-hover:opacity-100" />
              Start Free Trial
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <button onClick={() => setIsVideoModalOpen(true)} className="group inline-flex items-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:border-white/50 hover:bg-white/[0.06]">
              Watch Demo
              <Play className="h-3.5 w-3.5 fill-white transition-transform group-hover:scale-110" />
            </button>
          </motion.div>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-6">
            {['HIPAA Compliant', '14-day free trial'].map((label) => (
              <span key={label} className="flex items-center gap-2 text-sm text-blue-200/70">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                {label}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Right column — floating cards */}
        <div className="relative mx-auto h-[420px] w-full max-w-lg lg:h-[480px] lg:max-w-none">
          <motion.div animate={floatY(0, 6)} className="absolute right-0 top-0 z-30 w-[260px] sm:right-4 lg:right-8 lg:top-2">
            <FloatingCard delay={0.4} icon={<Activity className="h-5 w-5" />} title="Patient Vitals" subtitle="Real-time Monitoring" metric="+96.2%" metricLabel="Recovery Rate" />
          </motion.div>
          <motion.div animate={floatY(0.8, 5)} className="absolute bottom-16 left-0 z-20 w-[220px] sm:bottom-12 sm:left-4 lg:bottom-16 lg:left-0">
            <FloatingCard delay={0.65} icon={<TrendingUp className="h-5 w-5" />} title="AI Insights" subtitle="No-show risk analysis" />
          </motion.div>
          <motion.div animate={floatY(1.4, 5.5)} className="absolute bottom-0 right-2 z-10 w-[240px] sm:bottom-0 sm:right-0 lg:bottom-2 lg:right-4">
            <FloatingCard delay={0.9} icon={<CalendarCheck className="h-5 w-5" />} title="Appointment" subtitle="Confirmed" footer={
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="h-3.5 w-3.5 text-blue-500" />
                <span>Today at <span className="font-semibold text-gray-700">2:30 PM</span></span>
              </div>
            } />
          </motion.div>
        </div>
      </div>

      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" onClick={() => setIsVideoModalOpen(false)}>
          <div className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setIsVideoModalOpen(false)} className="absolute top-4 right-4 text-white z-10 p-2 bg-black/50 rounded-full hover:bg-white/20 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <video controls autoPlay className="w-full h-auto max-h-[80vh] outline-none">
              <source src="/demo-video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </section>
  );
}
