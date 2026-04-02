import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // هنا بنحدد الميتاداتا بتاعة الصفحة زي العنوان والوصف
  title: "Ivora — Intelligent Hospital Management",
  description:
    "AI-powered hospital management platform. Streamline patient care, optimize operations, and leverage real-time analytics from one unified system.",
  keywords: [
    "hospital management",
    "healthcare",
    "AI diagnostics",
    "patient management",
    "EHR",
    "HMS",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

      // ده اللوت الرئيسي اللي بيلف حوالين كل الصفحات
