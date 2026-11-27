import { useState } from 'react';
import { Bookmark, Menu, User, X } from 'lucide-react';

interface NavbarProps {
  savedCount: number;
  itineraryCount: number;
  onOpenSavedDrawer: () => void;
}

const NAV_ITEMS = [
  { label: 'Attractions', href: '#attractions' },
  { label: 'Planner', href: '#planner' },
  { label: 'Itineraries', href: '#itineraries' },
  { label: 'Coastal Map', href: '#map' },
  { label: 'Food & Insights', href: '#food-nightlife' },
];

export function Navbar({ savedCount, itineraryCount, onOpenSavedDrawer }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const totalSaved = savedCount + itineraryCount;

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0EA5E9] rounded-md"
        >
          CoastQuest Mombasa
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 decoration-[#0EA5E9] decoration-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0EA5E9] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSavedDrawer}
            aria-label={`Open saved destinations and traveler profile (${totalSaved} saved)`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors ease-settle duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0EA5E9] cursor-pointer"
          >
            <Bookmark className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
            <span className="hidden sm:inline">My Trip</span>
            <span className="tabular-nums text-xs font-semibold text-[#14B8A6]">({totalSaved})</span>
            <User className="w-4 h-4 text-slate-300 hidden sm:inline" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#0EA5E9] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
