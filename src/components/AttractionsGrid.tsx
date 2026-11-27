import { Heart, MapPin, Star } from 'lucide-react';
import { haversineDistanceKm } from '../lib/recommendations';
import type { Attraction, CategoryFilter, LatLng } from '../types/tourism';
import { ResilientImage } from './ResilientImage';

interface AttractionsGridProps {
  attractions: Attraction[];
  anchorCoordinates: LatLng;
  anchorLabel: string;
  activeCategory: CategoryFilter;
  searchQuery: string;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectAttraction: (attraction: Attraction) => void;
  onResetFilters: () => void;
}

export function AttractionsGrid({
  attractions,
  anchorCoordinates,
  anchorLabel,
  activeCategory,
  searchQuery,
  savedIds,
  onToggleSave,
  onSelectAttraction,
  onResetFilters,
}: AttractionsGridProps) {
  return (
    <section id="attractions" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <p className="text-sm font-semibold text-[#14B8A6]">Featured Attractions</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
            Top Places to Experience in Mombasa
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
          Showing <span className="font-semibold text-[#0F172A]">{attractions.length}</span> places · Distances from{' '}
          <span className="font-medium text-[#0F172A]">{anchorLabel}</span>
        </p>
      </div>

      {attractions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#0F172A]">
            No attractions match &ldquo;{searchQuery || activeCategory}&rdquo;
          </p>
          <p className="text-sm text-slate-600">
            Try clearing your search or switching back to all Mombasa categories.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center justify-center px-5 py-2.5 min-h-[40px] rounded-xl bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {attractions.map((item) => {
            const distanceKm = haversineDistanceKm(anchorCoordinates, item.coordinates);
            const isSaved = savedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-[#0EA5E9] transition-colors ease-settle duration-150"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={item.image}
                    alt={`${item.name} in ${item.zone}, Mombasa`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-settle"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/65 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-label={isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                    className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#0F172A] hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0EA5E9]"
                  >
                    <Heart
                      className={`w-4 h-4 ${isSaved ? 'fill-[#FB7185] text-[#FB7185]' : 'text-slate-700'}`}
                    />
                  </button>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium tabular-nums">
                    <span className="truncate">{item.costLabel}</span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span>{item.rating.toFixed(1)}</span>
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap tabular-nums">
                      <span className="font-semibold text-[#0EA5E9]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.visitDuration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{distanceKm} km away</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                      {item.name}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.location}</span>
                    </p>

                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {item.shortSummary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-500">
                      Best time: <span className="font-medium text-[#0F172A]">{item.bestVisitingTime}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectAttraction(item)}
                      className="px-4 py-2 min-h-[40px] rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors ease-settle duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0EA5E9]"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
