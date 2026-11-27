import { useState } from 'react';
import { Clock, Navigation, Star } from 'lucide-react';
import { haversineDistanceKm } from '../lib/recommendations';
import type { FoodSpot, LatLng } from '../types/tourism';
import { ResilientImage } from './ResilientImage';

interface FoodAndNightlifeProps {
  spots: FoodSpot[];
  anchorCoordinates: LatLng;
  onGetDirections: (spot: FoodSpot) => void;
}

const FOOD_TYPES: Array<'All' | FoodSpot['type']> = [
  'All',
  'Swahili Restaurant',
  'Seafood Spot',
  'Rooftop Lounge',
  'Beach Club',
  'Street Food',
];

export function FoodAndNightlife({
  spots,
  anchorCoordinates,
  onGetDirections,
}: FoodAndNightlifeProps) {
  const [selectedType, setSelectedType] = useState<'All' | FoodSpot['type']>('All');

  const filteredSpots =
    selectedType === 'All' ? spots : spots.filter((s) => s.type === selectedType);

  return (
    <section id="food-nightlife" className="bg-white border-y border-slate-200 py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-[#FB7185]">Food &amp; Nightlife Discovery</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
              Swahili Kitchens, Oceanfront Seafood &amp; Coastal Evenings
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FOOD_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedType === type
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpots.map((spot) => {
            const distanceKm = haversineDistanceKm(anchorCoordinates, spot.coordinates);
            return (
              <article
                key={spot.id}
                className="bg-[#F8FAFC] rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#FB7185]/60 transition-colors"
              >
                <div>
                  <div className="relative h-44 bg-slate-200">
                    <ResilientImage
                      src={spot.image}
                      alt={`${spot.name} — ${spot.cuisine}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium tabular-nums">
                      <span>{spot.priceRangeKes}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {spot.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap tabular-nums">
                      <span className="font-semibold text-[#0EA5E9]">{spot.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{distanceKm} km away</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0F172A]">{spot.name}</h3>
                    <p className="text-xs text-slate-600">{spot.cuisine} · {spot.location}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">{spot.vibeNote}</p>

                    <div className="pt-2">
                      <p className="text-[11px] font-semibold text-[#0F172A] mb-1">Popular Dishes</p>
                      <p className="text-xs text-slate-600">{spot.popularDishes.join(' · ')}</p>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-between gap-2 bg-white">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {spot.openHours}
                  </span>
                  <button
                    type="button"
                    onClick={() => onGetDirections(spot)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
