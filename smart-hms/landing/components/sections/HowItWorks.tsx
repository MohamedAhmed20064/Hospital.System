
// دي السيكشن بتاعة "إزاي النظام شغال" في صفحة اللاندنج
const steps = [
  {
    title: "Sign Up",
    description: "Create your account and set up your hospital profile.",
  },
  {
    title: "Add Staff & Patients",
    description: "Invite doctors, staff, and start adding patient records.",
  },
  {
    title: "Start Managing",
    description: "Schedule appointments, track inventory, and generate reports.",
  },
];

export default function HowItWorks() {
  return (
    // السيكشن كله
    <section id="how-it-works" className="py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* عنوان السيكشن والوصف */}
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Get started in just a few steps.
          </p>
        </div>
        {/* الخطوات */}
        <ol className="relative border-l border-gray-200">
          {steps.map((step, idx) => (
            <li key={step.title} className="mb-10 ml-6">
              {/* رقم الخطوة */}
              <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 ring-8 ring-white">
                <span className="text-sm font-bold text-white">{idx + 1}</span>
              </span>
              {/* عنوان الخطوة */}
              <h3 className="text-lg font-semibold text-gray-900">
                {step.title}
              </h3>
              {/* وصف الخطوة */}
              <p className="mt-2 text-gray-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
      "Integration with existing tools",
    ],
  },
  {
    number: "03",
    title: "Go Live & Scale",
    description:
      "Launch with confidence. Our AI engine starts learning from day one, optimizing operations and surfacing insights automatically.",
    icon: <Rocket className="h-7 w-7" />,
    details: [
      "Real-time analytics dashboard",
      "AI predictions from first week",
      "24/7 dedicated support",
      "Automatic updates & backups",
    ],
  },
];

/* ─────────────────── animations ─────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.18,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/* ─────────────────── component ─────────────────── */

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            How It Works
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Up and Running in{" "}
            <span className="text-blue-600">Three Simple Steps</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">
            Getting started with Ivora is fast and frictionless.
            No complex integrations, no lengthy implementations.
          </p>
        </motion.div>

        {/* ── Steps ── */}
        <div className="mt-20 grid gap-8 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.number}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="group relative"
            >
              {/* Connector line (not on last card) */}
              {i < STEPS.length - 1 && (
                <div className="absolute -right-4 top-14 hidden h-px w-8 bg-gradient-to-r from-blue-300 to-transparent lg:block" />
              )}

              <div className="relative overflow-hidden rounded-2xl border border-gray-200/80 bg-gradient-to-b from-white to-gray-50/50 p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100/30">
                {/* Step number watermark */}
                <span className="absolute -right-2 -top-4 text-[6rem] font-black leading-none text-gray-100/70 transition-colors group-hover:text-blue-100/70">
                  {step.number}
                </span>

                {/* Icon */}
                <div className="relative z-10 inline-flex rounded-xl bg-blue-600 p-3.5 text-white shadow-lg shadow-blue-600/25">
                  {step.icon}
                </div>

                {/* Content */}
                <h3 className="relative z-10 mt-5 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>
                <p className="relative z-10 mt-3 text-sm leading-relaxed text-gray-500">
                  {step.description}
                </p>

                {/* Detail bullets */}
                <ul className="relative z-10 mt-5 space-y-2.5">
                  {step.details.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2.5 text-sm text-gray-600"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Bottom CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-16 flex justify-center"
        >
          <a
            href="http://localhost:5173/register"
            className="group inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 hover:brightness-110"
          >
            Get Started Now
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
