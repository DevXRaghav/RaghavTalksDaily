import { type MouseEvent, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
}

const NAV_LINKS: Array<{ label: string; path: string; hash?: string }> = [
  { label: '01. About', path: '/about-raghav-sharma' },
  { label: '02. Content', path: '/', hash: '#content' },
  { label: '03. Collaborate', path: '/', hash: '#collaborate' },
  { label: '04. Press', path: '/press-media' },
];

export function Header({ brandName, currentPath, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    e: MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path, hash);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4F3EE] border-b-[3px] border-[#0A0A0A]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-base sm:text-lg font-black uppercase tracking-tight text-[#0A0A0A] hover:text-[#1E40FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 font-mono text-xs font-bold uppercase tracking-wide text-[#0A0A0A]"
        >
          {NAV_LINKS.map((link) => {
            const href = link.hash ? `${link.path}${link.hash}` : link.path;
            const isActive = !link.hash && currentPath === link.path;
            return (
              <a
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, link.path, link.hash)}
                className={`py-1 hover:underline decoration-[3px] underline-offset-4 decoration-[#1E40FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF] ${
                  isActive ? 'underline' : ''
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#collaborate"
            onClick={(e) => handleLinkClick(e, '/', '#collaborate')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wide bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
          >
            <span>LET&apos;S WORK TOGETHER</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F4F3EE] border-t-[3px] border-[#0A0A0A] px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => {
              const href = link.hash ? `${link.path}${link.hash}` : link.path;
              return (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => handleLinkClick(e, link.path, link.hash)}
                  className="py-3 font-mono text-sm font-bold uppercase text-[#0A0A0A] border-b-2 border-[#0A0A0A]/20"
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/#collaborate"
              onClick={(e) => handleLinkClick(e, '/', '#collaborate')}
              className="mt-4 inline-flex items-center justify-center gap-2 px-5 py-3 font-display text-sm font-extrabold uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm"
            >
              <span>LET&apos;S WORK TOGETHER</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
