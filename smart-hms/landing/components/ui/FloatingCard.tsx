"use client";

import { motion } from "framer-motion";
import type { FloatingCardProps } from "@/types";

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.92 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay,
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function FloatingCard({
  icon,
  title,
  subtitle,
  metric,
  metricLabel,
  footer,
  delay = 0,
  className = "",
}: FloatingCardProps) {
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      custom={delay}
      className={`
        rounded-2xl bg-white px-6 py-5 shadow-[0_8px_40px_rgba(0,0,0,0.12)]
        ring-1 ring-white/20 backdrop-blur-sm
        ${className}
      `}
    >
      {/* Header row */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-gray-900">
            {title}
          </p>
          <p className="text-xs text-gray-400">{subtitle}</p>
        </div>
      </div>

      {/* Metric row */}
      {metric && (
        <div className="mt-3">
          <p className="text-2xl font-bold text-blue-600">{metric}</p>
          {metricLabel && (
            <p className="text-xs text-gray-400">{metricLabel}</p>
          )}
        </div>
      )}

      {/* Optional footer */}
      {footer && <div className="mt-3 border-t border-gray-100 pt-3">{footer}</div>}
    </motion.div>
  );
}
