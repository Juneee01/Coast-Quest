import { MapPin, Search, X } from 'lucide-react';
import { ANCHOR_POINTS, FILTER_CATEGORIES, HERO_IMAGE } from '../data/mombasaData';
import type { AnchorPoint, CategoryFilter } from '../types/tourism';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  selectedAnchor: AnchorPoint;
  onAnchorChange: (anchorId: string) => void;
  onRequestGeoLocation: () => void;
  geoStatus: string | null;
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  selectedAnchor,
  onAnchorChange,
  onRequestGeoLocation,
  geoStatus,
}: HeroSectionProps) {
  return (
    <section id="top" className="relative">
      <div className="relative min-h-[500px] lg:min-h-[560px] flex items-center overflow-hidden bg-[#0F172A]">
        <ResilientImage
          src={HERO_IMAGE}
          alt="Panoramic Mombasa coast with beaches, palm trees, dhow sailboat, and Fort Jesus"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/70 to-[#0F172A]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#14B8A6] tracking-wide mb-3">
              Mombasa, Kenya · Coastal Discovery & Smart Trip Planner
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.08] text-balance">
              Not Sure Where to Start in Mombasa?
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Discover beaches, culture, food, wildlife, and unforgettable experiences tailored to your interests.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#attractions"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-xl bg-[#0EA5E9] text-white font-semibold text-sm sm:text-base hover:bg-[#0284C7] transition-colors ease-settle duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore Recommendations
              </a>
              <a
                href="#planner"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base hover:bg-white/20 transition-colors ease-settle duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Build My Itinerary
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Discovery Search, Current Location & Interactive Filter Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-7 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search attractions, beaches, restaurants..."
                aria-label="Search attractions, beaches, restaurants"
                className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0EA5E9] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <MapPin
                  className="w-4 h-4 text-[#0EA5E9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  aria-label="Starting location in Mombasa"
                  value={selectedAnchor.id}
                  onChange={(e) => onAnchorChange(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm font-medium text-[#0F172A] focus:outline-none focus:border-[#0EA5E9] cursor-pointer"
                >
                  {ANCHOR_POINTS.map((point) => (
                    <option key={point.id} value={point.id}>
                      From: {point.label}
                    </option>
                  ))}
                  {selectedAnchor.id === 'gps' && (
                    <option value="gps">From: {selectedAnchor.label}</option>
                  )}
                </select>
              </div>
              <button
                type="button"
                onClick={onRequestGeoLocation}
                className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-[#0F172A] hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0EA5E9]"
              >
                Use GPS
              </button>
            </div>
          </div>

          {geoStatus && (
            <p className="text-xs text-slate-600">{geoStatus}</p>
          )}

          <div
            role="tablist"
            aria-label="Filter Mombasa experiences by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {FILTER_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-colors ease-settle duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0EA5E9] ${
                    isActive
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-[#0F172A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
