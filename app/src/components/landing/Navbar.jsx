import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../BrandLogo';

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'AI capabilities', href: '#ai-capabilities' },
  { label: 'Use cases', href: '#use-cases' },
  { label: 'Enterprise', href: '#cta' },
];

/**
 * Sticky top navigation bar with responsive mobile menu drawer.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogoClick = () => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-outline">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <BrandLogo onClick={handleLogoClick} />

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
              className="font-label text-label-lg text-on-surface-subtle hover:text-midnight-navy transition-colors duration-state-change"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/auth?mode=signin"
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded font-label text-label-lg text-on-surface-subtle hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
          >
            Sign in
          </Link>
          <a
            href="#cta"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change"
          >
            <span className="text-label-lg">Get Started</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center p-2 rounded text-on-surface-subtle hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-outline bg-surface px-6 py-4 flex flex-col gap-2"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded font-label text-label-lg text-on-surface-subtle hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/auth?mode=signin"
            onClick={() => setMobileOpen(false)}
            className="sm:hidden px-3 py-2 rounded font-label text-label-lg text-electric-blue hover:bg-electric-blue-container/50 transition-colors duration-state-change"
          >
            Sign in
          </Link>
        </nav>
      )}
    </header>
  );
}
