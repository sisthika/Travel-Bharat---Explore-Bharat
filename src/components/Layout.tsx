import { useState, type ReactNode } from 'react';
import { Bookmark, Menu, X } from 'lucide-react';
import { buildHref, type PageName, type RouteState } from '../lib/router';

interface LayoutProps {
  currentPage: PageName;
  onNavigate: (route: RouteState, scrollToId?: string) => void;
  onOpenNotebook: () => void;
  savedCount: number;
  isSignedIn: boolean;
  children: ReactNode;
}

const NAV_LINKS: Array<{ page: PageName; label: string; mobileLabel: string }> = [
  { page: 'home', label: 'Home', mobileLabel: 'Home' },
  { page: 'explore', label: 'Explore India', mobileLabel: 'Explore India (28 States & 8 UTs)' },
  { page: 'categories', label: 'Categories', mobileLabel: 'Categories' },
  { page: 'stories', label: 'Stories', mobileLabel: 'Travel Stories' },
  { page: 'about', label: 'About', mobileLabel: 'About TravelBharat' },
];

const FEATURED_FOOTER_REGIONS = [
  { slug: 'rajasthan', name: 'Rajasthan' },
  { slug: 'kerala', name: 'Kerala' },
  { slug: 'tamil-nadu', name: 'Tamil Nadu' },
  { slug: 'ladakh', name: 'Ladakh' },
  { slug: 'assam', name: 'Assam' },
  { slug: 'odisha', name: 'Odisha' },
];

function CompassMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="text-primary shrink-0">
      <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M14 4L16.5 11.5L24 14L16.5 16.5L14 24L11.5 16.5L4 14L11.5 11.5L14 4Z"
        stroke="#D4AF37"
        strokeWidth="1.2"
        fill="none"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function Layout({
  currentPage,
  onNavigate,
  onOpenNotebook,
  savedCount,
  isSignedIn,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, route: RouteState) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Shared Navigation Header — Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand mark */}
          <a
            href={buildHref({ page: 'home' })}
            onClick={(e) => handleLinkClick(e, { page: 'home' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <CompassMark />
            <span className="font-headline text-[22px] font-medium tracking-tight text-on-surface leading-none whitespace-nowrap">
              TravelBharat
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive =
                currentPage === item.page || (currentPage === 'dossier' && item.page === 'explore');
              return (
                <a
                  key={item.page}
                  href={buildHref({ page: item.page })}
                  onClick={(e) => handleLinkClick(e, { page: item.page })}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-label text-[14px] font-semibold tracking-[0.2px] py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-on-surface-variant hover:text-primary border-b-2 border-transparent hover:border-outline-variant'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Notebook action + primary CTA + mobile trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNotebook}
              aria-label="Open saved trips and bookmarks"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-[13px] font-semibold whitespace-nowrap shrink-0 hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <Bookmark className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="hidden lg:inline">
                {isSignedIn ? `Saved (${savedCount})` : 'Sign In'}
              </span>
            </button>
            <a
              href={buildHref({ page: 'explore' })}
              onClick={(e) => handleLinkClick(e, { page: 'explore' })}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              All 36 Regions
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-outline-variant bg-surface-container-low px-4 py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => {
                const isActive =
                  currentPage === item.page || (currentPage === 'dossier' && item.page === 'explore');
                return (
                  <a
                    key={item.page}
                    href={buildHref({ page: item.page })}
                    onClick={(e) => handleLinkClick(e, { page: item.page })}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3 py-2.5 rounded-sm font-label text-[14px] font-semibold transition-colors ${
                      isActive
                        ? 'text-primary bg-surface-container'
                        : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {item.mobileLabel}
                  </a>
                );
              })}
              <a
                href={buildHref({ page: 'dossier', region: 'rajasthan' })}
                onClick={(e) => handleLinkClick(e, { page: 'dossier', region: 'rajasthan' })}
                className="px-3 py-2.5 rounded-sm font-label text-[14px] font-semibold text-on-surface hover:bg-surface-container transition-colors"
              >
                State Dossier
              </a>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Shared Editorial Footer */}
      <footer className="bg-primary text-on-primary border-t border-antique-gold/40">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-on-primary/20">
            <div className="md:col-span-5 flex flex-col gap-3">
              <span className="font-headline text-[28px] leading-9 font-medium text-on-primary">
                TravelBharat
              </span>
              <p className="font-body text-[15px] leading-relaxed text-warm-cream max-w-sm">
                An independent digital tourism atlas dedicated to exploring all 28 Indian States and 8 Union Territories with cultural depth.
              </p>
            </div>
            <div className="md:col-span-3 flex flex-col gap-2">
              <span className="font-label text-[12px] font-semibold tracking-[0.6px] text-antique-gold pb-1">
                Atlas Pages
              </span>
              <a href={buildHref({ page: 'home' })} onClick={(e) => handleLinkClick(e, { page: 'home' })} className="font-body text-[13px] text-warm-cream hover:underline">
                Home
              </a>
              <a href={buildHref({ page: 'explore' })} onClick={(e) => handleLinkClick(e, { page: 'explore' })} className="font-body text-[13px] text-warm-cream hover:underline">
                Explore India (36 Regions)
              </a>
              <a href={buildHref({ page: 'dossier', region: 'rajasthan' })} onClick={(e) => handleLinkClick(e, { page: 'dossier', region: 'rajasthan' })} className="font-body text-[13px] text-warm-cream hover:underline">
                State &amp; UT Dossiers
              </a>
              <a href={buildHref({ page: 'categories' })} onClick={(e) => handleLinkClick(e, { page: 'categories' })} className="font-body text-[13px] text-warm-cream hover:underline">
                Categories
              </a>
              <a href={buildHref({ page: 'stories' })} onClick={(e) => handleLinkClick(e, { page: 'stories' })} className="font-body text-[13px] text-warm-cream hover:underline">
                Travel Stories
              </a>
              <a href={buildHref({ page: 'about' })} onClick={(e) => handleLinkClick(e, { page: 'about' })} className="font-body text-[13px] text-warm-cream hover:underline">
                About &amp; Contact
              </a>
            </div>
            <div className="md:col-span-4 flex flex-col gap-2">
              <span className="font-label text-[12px] font-semibold tracking-[0.6px] text-antique-gold pb-1">
                Featured Regions
              </span>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {FEATURED_FOOTER_REGIONS.map((r) => (
                  <a
                    key={r.slug}
                    href={buildHref({ page: 'dossier', region: r.slug })}
                    onClick={(e) => handleLinkClick(e, { page: 'dossier', region: r.slug })}
                    className="font-body text-[13px] text-warm-cream hover:underline"
                  >
                    {r.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-warm-cream">
            <span className="font-body text-[13px]">© 2026 TravelBharat — Explore India State by State</span>
            <span className="font-label text-[12px] font-semibold tracking-[0.6px] text-antique-gold">
              28 States · 8 Union Territories
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
