import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Settings2, Rocket, ArrowRight } from 'lucide-react';

interface Step { number: string; title: string; description: string; icon: React.ReactNode; details: string[]; }

const STEPS: Step[] = [
  { number: '01', title: 'Create Your Account', description: 'Sign up in under 2 minutes with your hospital credentials. No credit card required — start with a 14-day free trial.', icon: <UserPlus className="h-7 w-7" />, details: ['Quick onboarding wizard', 'Import existing patient data', 'Set up department hierarchy', 'Invite team members via email'] },
  { number: '02', title: 'Configure Your Workflows', description: 'Customize modules to match how your hospital actually works — scheduling rules, notification preferences, access roles, and more.', icon: <Settings2 className="h-7 w-7" />, details: ['Drag-and-drop schedule builder', 'Custom role permissions', 'Notification templates', 'Integration with existing tools'] },
  { number: '03', title: 'Go Live & Scale', description: 'Launch with confidence. Our AI engine starts learning from day one, optimizing operations and surfacing insights automatically.', icon: <Rocket className="h-7 w-7" />, details: ['Real-time analytics dashboard', 'AI predictions from first week', '24/7 dedicated support', 'Automatic updates & backups'] },
];

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.18, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } }) };

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/howitworks-bg.jpg')",
          opacity: 0.85,
        }}
      />
      {/* Light overlay for readability */}
      <div className="absolute inset-0 bg-white/40" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }} className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">How It Works</span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Up and Running in <span className="text-blue-600">Three Simple Steps</span></h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">Getting started with Ivora is fast and frictionless. No complex integrations, no lengthy implementations.</p>
        </motion.div>
        <div className="mt-20 grid gap-8 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <motion.div key={step.number} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} className="group relative">
              {i < STEPS.length - 1 && <div className="absolute -right-4 top-14 hidden h-px w-8 bg-gradient-to-r from-blue-300 to-transparent lg:block" />}
              <div className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-gradient-to-b from-white to-gray-50/50 p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100/30">
                <span className="absolute -right-2 -top-4 text-[6rem] font-black leading-none text-gray-100/70 transition-colors group-hover:text-blue-100/70">{step.number}</span>
                <div className="relative z-10 inline-flex rounded-xl bg-blue-600 p-3.5 text-white shadow-lg shadow-blue-600/25">{step.icon}</div>
                <h3 className="relative z-10 mt-5 text-xl font-bold text-gray-900">{step.title}</h3>
                <p className="relative z-10 mt-3 text-sm leading-relaxed text-gray-500">{step.description}</p>
                <ul className="relative z-10 mt-5 space-y-2.5">
                  {step.details.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm text-gray-600">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />{d}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }} className="mt-16 flex justify-center">
          <Link to="/register" className="group inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 hover:brightness-110">
            Get Started Now
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
