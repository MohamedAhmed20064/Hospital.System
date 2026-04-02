import { motion } from 'framer-motion';
import { CheckCircle, Users, Zap, ShieldAlert } from 'lucide-react';
import consultationImg from '../../assets/consultation.png';
import nurseVaccinationBg from '../../assets/nurse-vaccination-bg.jpg';

const features = [
  {
    icon: <Users className="h-6 w-6" />,
    title: 'Built for Teams',
    description: 'Doctors, nurses, administrators — everyone gets a role-based dashboard designed for their specific workflow.',
  },
  {
    icon: <Zap className="h-6 w-6" />,
    title: 'Lightning Fast',
    description: 'Real-time patient data, instant notifications, and AI predictions that respond in milliseconds.',
  },
  {
    icon: <ShieldAlert className="h-6 w-6" />,
    title: 'Enterprise Secure',
    description: 'HIPAA-compliant, end-to-end encryption, audit trails, and compliance monitoring built in.',
  },
  {
    icon: <CheckCircle className="h-6 w-6" />,
    title: 'Plug & Play',
    description: 'Works seamlessly with your existing hospital systems. No rip-and-replace needed.',
  },
];

const fadeIn = (delay: number) => ({
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
});

export default function WhyChooseUsSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-blue-50/30 to-white py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${nurseVaccinationBg})`,
          opacity: 0.85,
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-white/40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-200/60 to-transparent" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20 items-start">
          {/* Left: Text Content */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="space-y-8"
          >
            <motion.div variants={fadeIn(0)} className="space-y-4">
              <span className="inline-block rounded-full bg-blue-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Why Choose Ivora
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Made by healthcare pros, <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">for healthcare pros</span>
              </h2>
              <p className="text-lg leading-relaxed text-gray-600">
                We didn't just build software. We built the operating system for modern hospitals.
              </p>
            </motion.div>

            <div className="space-y-4">
              {features.map((feature, idx) => (
                <motion.div
                  key={feature.title}
                  variants={fadeIn(0.1 * (idx + 1))}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="group rounded-xl border border-gray-200/60 bg-white p-5 transition-all duration-300 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/40"
                >
                  <div className="flex gap-4">
                    <div className="shrink-0 rounded-lg bg-blue-100 p-3 text-blue-600 group-hover:bg-blue-200 transition-colors">
                      {feature.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                      <p className="mt-1 text-sm text-gray-600">{feature.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right: Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: 40 }}
            whileInView={{ opacity: 1, scale: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:-mr-8 lg:scale-110 flex items-center min-h-full"
          >
            <div className="absolute -inset-4 rounded-2xl bg-gradient-to-br from-blue-100/40 via-violet-100/30 to-pink-100/30 blur-2xl" />
            <img
              src={consultationImg}
              alt="Healthcare Team Consultation"
              className="relative rounded-2xl shadow-2xl shadow-blue-200/50 w-full h-auto object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
