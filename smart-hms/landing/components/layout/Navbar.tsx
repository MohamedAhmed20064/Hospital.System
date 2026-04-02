
// ده النافبار اللي فوق في صفحة اللاندنج، فيه اللوجو واللينكات وزرار اللوجين
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cross, Menu, X } from "lucide-react";
import type { NavItem } from "@/types";

const FRONTEND_URL = "http://localhost:5173";

// اللينكات اللي في النافبار
const NAV_ITEMS: NavItem[] = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false); // لو الصفحة نزلت تحت
  const [mobileOpen, setMobileOpen] = useState(false); // المينيو مفتوحة على الموبايل ولا لأ

  // لما تسكرول الصفحة النافبار ياخد ستايل مختلف
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // بنعمل prefetch للفرونت اند عشان التنقل يبقى أسرع
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = FRONTEND_URL;
    document.head.appendChild(link);

    // كمان بنعمل dns-prefetch
    const dnsPrefetch = document.createElement('link');
    dnsPrefetch.rel = 'dns-prefetch';
    dnsPrefetch.href = FRONTEND_URL;
    document.head.appendChild(dnsPrefetch);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(dnsPrefetch);
    };
  }, []);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`
        fixed inset-x-0 top-0 z-50 transition-all duration-300
        ${scrolled
          ? "border-b border-gray-200/60 bg-white/90 shadow-sm backdrop-blur-xl"
          : "bg-white"}
      `}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 lg:px-8">
        {/* اللوجو */}
        <a href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 shadow-md shadow-blue-600/30">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-white"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 2v4M16 2v4" />
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M12 10v4M10 12h4" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-gray-900 brand-logo">
            Ivora
          </span>
        </a>

        {/* لينكات الديسكتوب */}
        <ul className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-blue-600"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* أزرار اللوجين والتسجيل */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`${FRONTEND_URL}/login`}
            className="rounded-full border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition-all hover:border-blue-400 hover:text-blue-600"
          >
            Login
          </a>
          <a
            href={`${FRONTEND_URL}/register`}
            className="group relative overflow-hidden rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:shadow-blue-600/40 hover:brightness-110"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              Get Started
              <svg
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </a>
        </div>

        {/* زرار المينيو على الموبايل */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* المينيو لما تفتح على الموبايل */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-gray-100 bg-white px-6 pb-5 md:hidden"
        >
          <ul className="space-y-3 pt-4">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-gray-600 hover:text-blue-600"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2">
            <a href={`${FRONTEND_URL}/login`} className="rounded-full border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700">
              Login
            </a>
            <a href={`${FRONTEND_URL}/register`} className="rounded-full bg-blue-600 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-lg">
              Get Started →
            </a>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
