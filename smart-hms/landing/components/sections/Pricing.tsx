"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight, Sparkles } from "lucide-react";

/* ─────────────────── data ─────────────────── */

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular?: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    price: "$49",
    period: "/month",
    description: "Perfect for small clinics and private practices getting started with digital management.",
    features: [
      "Up to 5 staff accounts",
      "Patient management",
      "Appointment scheduling",
      "Basic analytics dashboard",
      "Email notifications",
      "Standard support",
    ],
    cta: "Start Free Trial",

  // دي السيكشن بتاعة الأسعار في صفحة اللاندنج
  const plans = [
    {
      name: "Basic",
      price: 0,
      features: [
        "Unlimited appointments",
        "Basic analytics",
        "Email support",
      ],
      cta: "Get Started",
      highlight: false,
    },
    {
      name: "Pro",
      price: 49,
      features: [
        "Everything in Basic",
        "AI-powered predictions",
        "SMS & WhatsApp notifications",
        "Advanced analytics",
        "Priority support",
      ],
      cta: "Start Free Trial",
      highlight: true,
    },
  ];

  export default function Pricing() {
    return (
      // السيكشن كله
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* عنوان السيكشن والوصف */}
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Pricing
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple and transparent pricing for every hospital.
            </p>
          </div>
          {/* هنا بنرندر كل خطة */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-lg bg-white p-8 shadow-md transition-shadow ${plan.highlight ? "border-2 border-blue-600 shadow-blue-600/20" : "border border-gray-200"}`}
              >
                {/* اسم الخطة */}
                <h3 className="text-xl font-semibold text-gray-900">
                  {plan.name}
                </h3>
                {/* السعر */}
                <div className="my-4 flex items-end gap-1">
                  <span className="text-4xl font-bold text-blue-600">
                    ${plan.price}
                  </span>
                  <span className="text-gray-500">/month</span>
                </div>
                {/* مميزات الخطة */}
                <ul className="mb-6 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-gray-700">
                      <span className="inline-block h-2 w-2 rounded-full bg-blue-600"></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                {/* زرار الاشتراك */}
                <a
                  href="http://localhost:5173/register"
                  className={`block rounded-full px-6 py-3 text-center font-semibold transition-all ${plan.highlight ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:brightness-110" : "border border-gray-300 text-blue-600 hover:border-blue-400 hover:bg-blue-50"}`}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
          <span className="inline-block rounded-full bg-violet-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-violet-700">
            Pricing
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Simple, Transparent{" "}
            <span className="text-blue-600">Pricing</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">
            Start free for 14 days. No credit card required.
            Upgrade or downgrade anytime as your hospital grows.
          </p>
        </motion.div>

        {/* ── Pricing cards ── */}
        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className={`
                relative flex flex-col overflow-hidden rounded-2xl border p-8
                transition-all duration-300 hover:-translate-y-1
                ${
                  plan.popular
                    ? "border-blue-200 bg-white shadow-xl shadow-blue-100/50 ring-2 ring-blue-600"
                    : "border-gray-200/80 bg-white shadow-sm hover:shadow-lg hover:shadow-blue-50/40"
                }
              `}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -right-px -top-px flex items-center gap-1.5 rounded-bl-xl rounded-tr-2xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  Most Popular
                </div>
              )}

              {/* Plan name */}
              <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
              <p className="mt-2 text-sm text-gray-500">{plan.description}</p>

              {/* Price */}
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-base text-gray-400">{plan.period}</span>
                )}
              </div>

              {/* Divider */}
              <div className="my-6 h-px bg-gray-100" />

              {/* Features list */}
              <ul className="flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <a
                href={plan.name === "Enterprise" ? "#contact" : "http://localhost:5173/register"}
                className={`
                  mt-8 flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all duration-300
                  ${
                    plan.popular
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110"
                      : "border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600"
                  }
                `}
              >
                {plan.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          ))}
        </div>

        {/* ── Bottom note ── */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center text-sm text-gray-400"
        >
          All plans include SSL encryption, automatic backups, and HIPAA-compliant infrastructure.
        </motion.p>
      </div>
    </section>
  );
}
