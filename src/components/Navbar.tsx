import {useEffect, useRef, useState} from 'react';
import {Menu, X} from 'lucide-react';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onReturnOpening: () => void;
  onEnterExperience: () => void;
  onOpenDashboard: () => void;
  activeView: 'opening' | 'dashboard' | 'selection';
}

const SECTION_NAV_ITEMS = [
  {id: 'three-futures', label: 'Three Futures'},
  {id: 'the-problem', label: 'The Problem'},
  {id: 'how-it-works', label: 'How It Works'},
];

export function Navbar({
  onNavigateSection,
  onReturnOpening,
  onEnterExperience,
  onOpenDashboard,
  activeView,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const firstMobileItemRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    firstMobileItemRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const handleDashboardClick = () => {
    setMobileOpen(false);
    onOpenDashboard();
  };

  const handleEnterClick = () => {
    setMobileOpen(false);
    onEnterExperience();
  };

  const handleLogoClick = () => {
    setMobileOpen(false);
    onReturnOpening();
  };

  const isSelectionView = activeView === 'selection';
  const isDashboardView = activeView === 'dashboard';
  const isTransparent = activeView === 'opening' && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        isTransparent
          ? 'border-b border-transparent bg-gradient-to-b from-[#03050f]/80 via-[#03050f]/35 to-transparent'
          : 'border-b border-slate-800/75 bg-[#050814]/85 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Minimal wordmark */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-1 py-0.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          CareerOS
        </button>

        {/* Zone 2: Minimal single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          <button
            type="button"
            onClick={handleDashboardClick}
            aria-current={isDashboardView ? 'page' : undefined}
            className={`relative py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm whitespace-nowrap shrink-0 cursor-pointer after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-blue-400 after:transition-transform after:duration-200 ${
              isDashboardView
                ? 'text-white after:scale-x-100'
                : 'text-slate-300/90 hover:text-white after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            Dashboard
          </button>

          {SECTION_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="relative py-1 text-sm font-medium text-slate-300/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm whitespace-nowrap shrink-0 cursor-pointer after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-cyan-400 after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single minimal action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleEnterClick}
            aria-current={isSelectionView ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer ${
              isSelectionView
                ? 'border border-cyan-400/60 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                : isTransparent
                  ? 'border border-cyan-400/35 bg-white/[0.04] text-slate-100 backdrop-blur-md hover:border-cyan-300/70 hover:bg-cyan-400/15 hover:text-white'
                  : 'bg-blue-600 font-semibold text-white hover:bg-blue-500 shadow-[0_0_24px_-6px_rgba(37,99,235,0.75)]'
            }`}
          >
            {isDashboardView ? 'Reality Simulator' : 'Enter Experience'}
          </button>

          <button
            ref={menuToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-800/80 bg-[#050814]/50 text-slate-200 backdrop-blur-md transition-colors hover:border-slate-700 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-slate-800/80 bg-[#050814]/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            <button
              ref={firstMobileItemRef}
              type="button"
              onClick={handleDashboardClick}
              aria-current={isDashboardView ? 'page' : undefined}
              className={`flex h-11 w-full items-center rounded-lg px-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                isDashboardView
                  ? 'bg-blue-600/20 text-white'
                  : 'text-slate-200 hover:bg-slate-900 hover:text-white'
              }`}
            >
              Dashboard
            </button>
            {SECTION_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="flex h-11 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleEnterClick}
              aria-current={isSelectionView ? 'page' : undefined}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 cursor-pointer"
            >
              {isDashboardView ? 'Reality Simulator' : 'Enter Experience'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
