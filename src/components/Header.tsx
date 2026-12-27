import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
}

const NAV_LINKS = [
  { label: '01. About', href: '#hero' },
  { label: '02. Content', href: '#content' },
  { label: '03. Collaborate', href: '#collaborate' },
];

export function Header({ brandName }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F4F3EE] border-b-[3px] border-[#0A0A0A]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="font-display text-base sm:text-lg font-black uppercase tracking-tight text-[#0A0A0A] hover:text-[#1E40FF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
        >
          {brandName}
        </a>

        {/* Zone 2: 3 clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 font-mono text-xs font-bold uppercase tracking-wide text-[#0A0A0A]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 hover:underline decoration-[3px] underline-offset-4 decoration-[#1E40FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#collaborate"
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
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 font-mono text-sm font-bold uppercase text-[#0A0A0A] border-b-2 border-[#0A0A0A]/20"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#collaborate"
              onClick={() => setMobileMenuOpen(false)}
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
