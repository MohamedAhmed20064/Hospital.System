import { Link } from 'react-router-dom';

const FOOTER_LINKS = [
  { heading: 'Product', links: ['Features', 'Pricing', 'Integrations', 'Changelog'] },
  { heading: 'Company', links: ['About Us', 'Careers', 'Blog', 'Contact'] },
  { heading: 'Resources', links: ['Documentation', 'API Reference', 'Community', 'Support'] },
  { heading: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'HIPAA Compliance', 'Security'] },
];

export default function FooterSection() {
  return (
    <footer className="border-t border-gray-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 shadow-md shadow-blue-600/30">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 2v4M16 2v4" />
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M12 10v4M10 12h4" />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight text-gray-900">Ivora</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-gray-500">AI-powered hospital management platform. Simplifying healthcare operations worldwide.</p>
          </div>
          {FOOTER_LINKS.map((group) => (
            <div key={group.heading}>
              <h4 className="text-sm font-semibold text-gray-900">{group.heading}</h4>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-gray-500 transition-colors hover:text-blue-600">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-8 sm:flex-row">
          <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} Ivora. All rights reserved.</p>
          <div className="flex gap-5">
            {['Twitter', 'LinkedIn', 'GitHub'].map((s) => (
              <a key={s} href="#" className="text-sm text-gray-400 transition-colors hover:text-blue-600">{s}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
