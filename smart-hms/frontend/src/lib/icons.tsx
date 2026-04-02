import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props} />;
}

export function DashboardIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 13h7V4H4v9Zm0 7h7v-5H4v5Zm9 0h7V11h-7v9Zm0-11h7V4h-7v5Z" />
    </BaseIcon>
  );
}

export function PatientsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20a8 8 0 0 1 16 0" />
    </BaseIcon>
  );
}

export function DoctorsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18" />
    </BaseIcon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v4m8-4v4M3 10h18" />
    </BaseIcon>
  );
}

export function ReportsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 3v5h5M9 13h6M9 17h6" />
    </BaseIcon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.3 2.3a2 2 0 0 1 3.4 0l.8 1.4a2 2 0 0 0 1.7 1l1.6.1a2 2 0 0 1 1.7 2.9l-.8 1.4a2 2 0 0 0 0 2l.8 1.4a2 2 0 0 1-1.7 2.9l-1.6.1a2 2 0 0 0-1.7 1l-.8 1.4a2 2 0 0 1-3.4 0l-.8-1.4a2 2 0 0 0-1.7-1l-1.6-.1a2 2 0 0 1-1.7-2.9l.8-1.4a2 2 0 0 0 0-2l-.8-1.4a2 2 0 0 1 1.7-2.9l1.6-.1a2 2 0 0 0 1.7-1l.8-1.4Z" />
      <circle cx="12" cy="12" r="3" />
    </BaseIcon>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m10.29 3.86-7.14 12.37A2 2 0 0 0 4.86 19h14.28a2 2 0 0 0 1.71-2.77L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    </BaseIcon>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v4m0 10v4m9-9h-4M7 12H3m14.36 6.36-2.83-2.83M9.47 9.47 6.64 6.64m10.72 0-2.83 2.83M9.47 14.53l-2.83 2.83" />
    </BaseIcon>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 14.5c-2.24 2.24-5.76-1.28-8-3.52S1.74 5.22 3.98 2.98L5.4 1.56a1 1 0 0 1 1.41 0l2.2 2.2a1 1 0 0 1 0 1.41L7.85 6.32c-.43.43-.46 1.12-.07 1.59.43.52.89 1.03 1.38 1.52.49.49 1 .95 1.52 1.38.47.39 1.16.36 1.59-.07l1.15-1.16a1 1 0 0 1 1.41 0l2.2 2.2a1 1 0 0 1 0 1.41l-1.53 1.31Z" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-10" />
    </BaseIcon>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </BaseIcon>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 13.4A8.5 8.5 0 1 1 10.6 4a7 7 0 1 0 9.4 9.4Z"
      />
    </BaseIcon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m20 20-3.5-3.5" />
    </BaseIcon>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V8a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="16" r="1" />
    </BaseIcon>
  );
}

export function UpArrowIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 15 6-6 6 6" />
    </BaseIcon>
  );
}

export function DownArrowIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </BaseIcon>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
    </BaseIcon>
  );
}

export function DatasetIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
    </BaseIcon>
  );
}

export function HMSLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background */}
      <rect width="200" height="200" rx="36" fill="#1a2e5a" />

      {/* Caduceus Wings - Left */}
      <g fill="#c0272d">
        <path d="M60 68 C48 58 30 56 28 64 C26 72 40 72 50 70 C38 66 24 68 24 74 C24 80 38 78 52 74 C40 76 28 80 30 86 C32 90 44 84 56 76Z" />
      </g>
      {/* Caduceus Wings - Right */}
      <g fill="#c0272d">
        <path d="M140 68 C152 58 170 56 172 64 C174 72 160 72 150 70 C162 66 176 68 176 74 C176 80 162 78 148 74 C160 76 172 80 170 86 C168 90 156 84 144 76Z" />
      </g>

      {/* Top orb */}
      <circle cx="100" cy="52" r="10" fill="#c0272d" />
      {/* Ring */}
      <ellipse cx="100" cy="62" rx="14" ry="5" fill="none" stroke="#c0272d" strokeWidth="2.5" />

      {/* Central Staff */}
      <rect x="96" y="66" width="8" height="90" rx="4" fill="#c0272d" />
      {/* Staff point */}
      <path d="M100 160 L94 150 L106 150 Z" fill="#c0272d" />

      {/* Left serpent curves */}
      <path d="M96 78 C80 84 74 96 82 104 C90 112 104 106 104 98" fill="none" stroke="#c0272d" strokeWidth="4" strokeLinecap="round" />
      <path d="M104 108 C80 116 76 130 86 136 C96 142 106 134 104 126" fill="none" stroke="#c0272d" strokeWidth="4" strokeLinecap="round" />

      {/* Right serpent curves */}
      <path d="M104 78 C120 84 126 96 118 104 C110 112 96 106 96 98" fill="none" stroke="#c0272d" strokeWidth="4" strokeLinecap="round" />
      <path d="M96 108 C120 116 124 130 114 136 C104 142 94 134 96 126" fill="none" stroke="#c0272d" strokeWidth="4" strokeLinecap="round" />

      {/* HMS Text */}
      <text x="100" y="186" textAnchor="middle" fontFamily="'Arial Black', Arial, sans-serif" fontSize="28" fontWeight="900" fill="white" letterSpacing="3">HMS</text>
    </svg>
  );
}
