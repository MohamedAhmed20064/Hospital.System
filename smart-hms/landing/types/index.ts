import type { ReactNode } from "react";

/* ── Navigation ── */
export interface NavItem {
  label: string;
  href: string;
}

/* ── Floating Card ── */
export interface FloatingCardProps {
  /** Lucide icon node rendered inside a coloured badge */
  icon: ReactNode;
  /** Primary bold label */
  title: string;
  /** Secondary gray descriptor */
  subtitle: string;
  /** Large highlighted metric (e.g. "+96.2%") */
  metric?: string;
  /** Small label below the metric */
  metricLabel?: string;
  /** Extra row rendered below the main block */
  footer?: ReactNode;
  /** Framer-motion entrance delay in seconds */
  delay?: number;
  /** Additional Tailwind classes for absolute positioning */
  className?: string;
}

/* ── Decoration geometry ── */
export type ShapeKind = "square" | "triangle" | "dot" | "ring";

export interface DecoShape {
  kind: ShapeKind;
  size: number;
  x: string;      // CSS left / right
  y: string;      // CSS top / bottom
  rotate?: number;
  opacity?: number;
}

/* ── Trust badge ── */
export interface TrustItem {
  label: string;
}
