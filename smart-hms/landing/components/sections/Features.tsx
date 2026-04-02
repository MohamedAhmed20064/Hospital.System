"use client";

import { motion } from "framer-motion";
import {
  Brain,
  CalendarCheck,
  Shield,
  BarChart3,
  Pill,
  Users,
  Bell,
  Wallet,
  Boxes,
  type LucideIcon,

// دي السيكشن بتاعة المميزات في صفحة اللاندنج
import { CheckCircle2 } from "lucide-react";

// هنا كل ميزة بنعرضها في السيكشن
const features = [
  {
    name: "AI-Powered Analytics",
    description:
      "Leverage advanced machine learning to predict patient no-shows and optimize scheduling.",
  },
  {
    name: "Integrated Communication",
    description:
      "Automated reminders and notifications via SMS, email, and WhatsApp.",
  },
  {
    name: "Role-Based Access",
    description:
      "Granular permissions for doctors, staff, and admins to ensure data security.",
  },
  {
    name: "Real-Time Reporting",
    description:
      "Instant access to key metrics and customizable dashboards.",
  },
  {
    name: "Inventory Management",
    description:
      "Track medications, supplies, and equipment with low-stock alerts.",
  },
  {
    name: "Seamless Integrations",
    description:
      "Connect with labs, pharmacies, and insurance providers easily.",
  },
];

export default function Features() {
  return (
    // السيكشن كله
    <section id="features" className="py-20 bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* عنوان السيكشن والوصف */}
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Powerful Features
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Everything you need to run your hospital efficiently.
          </p>
        </div>
        {/* هنا بنرندر كل ميزة */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.name}
              className="rounded-lg bg-white p-6 shadow-md hover:shadow-lg transition-shadow"
            >
              {/* أيقونة صح */}
              <CheckCircle2 className="mb-3 h-7 w-7 text-blue-600" />
              {/* اسم الميزة */}
              <h3 className="text-lg font-semibold text-gray-900">
                {feature.name}
              </h3>
              {/* وصف الميزة */}
              <p className="mt-2 text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
      "Multi-channel alerts (email, SMS, in-app) with customizable templates, preference management, and delivery tracking.",
    color: "bg-orange-50",
    iconColor: "text-orange-600",
  },
  {
    icon: Wallet,
    title: "Financial Management",
    description:
      "Invoicing, payment processing, insurance claims, revenue analytics, and automated billing with complete audit trails.",
    color: "bg-teal-50",
    iconColor: "text-teal-600",
  },
  {
    icon: Boxes,
    title: "Inventory Control",
    description:
      "Track medical supplies, set reorder points, manage suppliers, and monitor stock levels across facilities in real time.",
    color: "bg-indigo-50",
    iconColor: "text-indigo-600",
  },
];

/* ─────────────────── animations ─────────────────── */

const sectionVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─────────────────── component ─────────────────── */

export default function Features() {
  return (
    <section id="features" className="relative bg-gray-50/70 py-24 lg:py-32">
      {/* subtle top border gradient */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full bg-blue-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
            Features
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Everything You Need to Run a{" "}
            <span className="text-blue-600">Modern Hospital</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">
            Nine powerful modules designed to streamline every aspect of
            healthcare operations — from patient intake to financial reporting.
          </p>
        </motion.div>

        {/* ── Grid ── */}
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((f) => (
            <motion.div
              key={f.title}
              variants={cardVariants}
              className="group relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-100/40"
            >
              {/* hover accent line */}
              <span className="absolute inset-x-0 top-0 h-0.5 scale-x-0 bg-blue-600 transition-transform duration-300 group-hover:scale-x-100" />

              <div className={`inline-flex rounded-xl ${f.color} p-3`}>
                <f.icon className={`h-6 w-6 ${f.iconColor}`} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {f.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
