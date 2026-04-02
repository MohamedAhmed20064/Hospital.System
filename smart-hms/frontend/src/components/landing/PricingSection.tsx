import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Sparkles } from 'lucide-react';

interface Plan { name: string; price: string; period: string; description: string; features: string[]; cta: string; popular?: boolean; }

const PLANS: Plan[] = [
  { name: 'Starter', price: '$49', period: '/month', description: 'Perfect for small clinics and private practices getting started with digital management.', features: ['Up to 5 staff accounts', 'Patient management', 'Appointment scheduling', 'Basic analytics dashboard', 'Email notifications', 'Standard support'], cta: 'Start Free Trial' },
  { name: 'Professional', price: '$149', period: '/month', description: 'For growing hospitals that need advanced features, automation, and AI-powered insights.', features: ['Up to 50 staff accounts', 'Everything in Starter', 'AI diagnostics & predictions', 'Medication tracking', 'Financial management', 'Inventory control', 'Multi-channel notifications', 'Priority support'], cta: 'Start Free Trial', popular: true },
  { name: 'Enterprise', price: 'Custom', period: '', description: 'For large hospital networks requiring full customization, integrations, and dedicated support.', features: ['Unlimited staff accounts', 'Everything in Professional', 'External system integrations', 'Advanced security & RBAC', 'Custom analytics & reports', 'Employee management', 'SLA guarantee', 'Dedicated account manager', 'On-premise deployment option'], cta: 'Contact Sales' },
];

const cardVariants = { hidden: { opacity: 0, y: 30 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } }) };

export default function PricingSection() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-gray-50/70 py-24 lg:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-blue-100/40 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-[400px] w-[400px] rounded-full bg-indigo-100/30 blur-[100px]" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }} className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-violet-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-violet-700">Pricing</span>
          <p className="mt-2 text-sm font-medium text-violet-500">(soon)</p>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Simple, Transparent <span className="text-blue-600">Pricing</span></h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">The sales department is currently under construction. We are working on it.</p>
        </motion.div>
        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div key={plan.name} custom={i} variants={cardVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} className={`relative flex flex-col overflow-hidden rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-1 ${plan.popular ? 'border-blue-200 bg-white shadow-xl shadow-blue-100/50 ring-2 ring-blue-600' : 'border-gray-200/80 bg-white shadow-sm hover:shadow-lg hover:shadow-blue-50/40'}`}>
              {plan.popular && (
                <div className="absolute -right-px -top-px flex items-center gap-1.5 rounded-bl-xl rounded-tr-2xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />Most Popular
                </div>
              )}
              <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
              <p className="mt-2 text-sm text-gray-500">{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                {plan.period && <span className="text-base text-gray-400">{plan.period}</span>}
              </div>
              <div className="my-6 h-px bg-gray-100" />
              <ul className="flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />{f}</li>
                ))}
              </ul>
              <Link to={plan.name === 'Enterprise' ? '#contact' : '/register'} className={`mt-8 flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all duration-300 ${plan.popular ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110' : 'border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600'}`}>
                {plan.cta}<ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="mt-12 text-center text-sm text-gray-400">
          All plans include SSL encryption, automatic backups, and HIPAA-compliant infrastructure.
        </motion.p>
      </div>
    </section>
  );
}
