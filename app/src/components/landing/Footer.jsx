import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';

/**
 * Multi-column ResolveX marketing footer matching the Stitch layout.
 */
export default function Footer() {
  return (
    <footer className="bg-surface border-t border-outline py-12 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 flex flex-col gap-3">
          <BrandLogo compact onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          <p className="font-body text-body-sm text-slate-grey max-w-xs">
            Less manual work. More intelligent action. AI workflow automation for modern
            operations.
          </p>
          <p className="font-body text-body-sm text-slate-grey">© 2026 ResolveX Inc.</p>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-md text-midnight-navy">Product</span>
          <a href="#how-it-works" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            How it works
          </a>
          <a href="#ai-capabilities" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            AI Automation
          </a>
          <Link to="/analytics" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Analytics
          </Link>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-md text-midnight-navy">Solutions</span>
          <a href="#use-cases" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Colleges
          </a>
          <a href="#use-cases" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Apartments
          </a>
          <a href="#use-cases" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Corporate Offices
          </a>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-md text-midnight-navy">Company</span>
          <Link to="/docs" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Documentation
          </Link>
          <Link to="/security" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Security
          </Link>
          <Link to="/privacy" className="font-body text-body-sm text-slate-grey hover:text-midnight-navy">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
