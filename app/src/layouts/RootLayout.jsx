import { Outlet } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

/**
 * Top-level page shell shared across initial public routes.
 */
export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-cloud-white text-on-cloud-white">
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-outline">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <BrandLogo />
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-violet-container text-on-violet-container font-label text-label-md">
            Foundation Ready
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
