import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  CloudSun,
  Compass,
  GraduationCap,
  MapPin,
  Navigation,
  Plus,
  ShieldCheck,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { haversineDistanceKm } from '../lib/recommendations';
import type { Attraction, LatLng } from '../types/tourism';
import { ResilientImage } from './ResilientImage';

interface AttractionDetailModalProps {
  attraction: Attraction | null;
  allAttractions: Attraction[];
  anchorCoordinates: LatLng;
  inItinerary: boolean;
  onClose: () => void;
  onSelectAttraction: (attraction: Attraction) => void;
  onToggleItinerary: (id: string) => void;
  onGetDirections: (attraction: Attraction) => void;
}

export function AttractionDetailModal({
  attraction,
  allAttractions,
  anchorCoordinates,
  inItinerary,
  onClose,
  onSelectAttraction,
  onToggleItinerary,
  onGetDirections,
}: AttractionDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [attraction?.id]);

  useEffect(() => {
    if (!attraction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [attraction, onClose]);

  if (!attraction) return null;

  const distanceKm = haversineDistanceKm(anchorCoordinates, attraction.coordinates);
  const nearbyList = allAttractions.filter((item) =>
    attraction.nearbyAttractionIds.includes(item.id)
  );
  const gallery = attraction.gallery.length > 0 ? attraction.gallery : [attraction.image];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attraction-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gallery Header */}
        <div className="relative h-64 sm:h-80 bg-slate-900">
          <ResilientImage
            src={gallery[activeImageIdx] || attraction.image}
            alt={`${attraction.name} view ${activeImageIdx + 1}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close attraction details"
            className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/95 text-[#0F172A] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
            <div>
              <div className="text-xs text-[#14B8A6] font-semibold flex items-center gap-2 tabular-nums">
                <span>{attraction.category}</span>
                <span aria-hidden="true">·</span>
                <span>{attraction.zone}</span>
                <span aria-hidden="true">·</span>
                <span>{distanceKm} km away</span>
              </div>
              <h2 id="attraction-modal-title" className="font-display text-2xl sm:text-3xl font-bold mt-1">
                {attraction.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0" aria-hidden="true" />
                <span>{attraction.location}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View gallery photo ${idx + 1}`}
                  className={`w-12 h-9 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeImageIdx ? 'border-[#0EA5E9] scale-105' : 'border-white/50 opacity-80 hover:opacity-100'
                  }`}
                >
                  <ResilientImage src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-7 space-y-7">
          {/* Quick Actions & Weather Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                {attraction.rating.toFixed(1)} ({attraction.reviewCount.toLocaleString()} reviews)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
                {attraction.openingHours}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CloudSun className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                {attraction.weatherPreview.tempC}°C · {attraction.weatherPreview.condition}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onGetDirections(attraction);
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#0EA5E9] text-[#0EA5E9] text-sm font-semibold hover:bg-[#0EA5E9]/10 transition-colors cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleItinerary(attraction.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  inItinerary
                    ? 'bg-[#14B8A6] text-white'
                    : 'bg-[#0F172A] text-white hover:bg-slate-800'
                }`}
              >
                {inItinerary ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{inItinerary ? 'In My Itinerary' : 'Add To Itinerary'}</span>
              </button>
            </div>
          </div>

          {/* Description + Entry Fees */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                  About This Destination
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{attraction.description}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#0F172A] mb-2">
                  Insider Travel Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {attraction.travelTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="font-mono-tabular text-xs font-semibold text-[#0EA5E9] mt-0.5">
                        0{index + 1}.
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <h4 className="font-display text-sm font-bold text-[#0F172A]">
                  Entry Fees &amp; Best Time
                </h4>
                <div className="text-xs text-slate-600 space-y-1.5 tabular-nums">
                  <p>
                    <span className="font-semibold text-[#0F172A]">Kenyan Citizens:</span>{' '}
                    {attraction.entryFeeDetails.citizen}
                  </p>
                  <p>
                    <span className="font-semibold text-[#0F172A]">Residents:</span>{' '}
                    {attraction.entryFeeDetails.resident}
                  </p>
                  <p>
                    <span className="font-semibold text-[#0F172A]">Non-Residents:</span>{' '}
                    {attraction.entryFeeDetails.nonResident}
                  </p>
                  <p className="pt-1 border-t border-slate-200">
                    <span className="font-semibold text-[#0F172A]">Recommended window:</span>{' '}
                    {attraction.bestVisitingTime} ({attraction.visitDuration})
                  </p>
                </div>
              </div>

              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <GraduationCap className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
                  <span>Student Discounts</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{attraction.studentDiscount}</p>
              </div>

              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <ShieldCheck className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                  <span>Safety &amp; Weather Preview</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{attraction.safetyInfo}</p>
                <p className="text-xs text-slate-500 tabular-nums pt-1">
                  Humidity {attraction.weatherPreview.humidity} · Wind {attraction.weatherPreview.breeze}
                </p>
              </div>
            </div>
          </div>

          {/* Nearby Attractions & Restaurants */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
            <div>
              <h4 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
                <span>Nearby Attractions</span>
              </h4>
              <div className="space-y-2">
                {nearbyList.map((near) => (
                  <button
                    key={near.id}
                    type="button"
                    onClick={() => onSelectAttraction(near)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-[#0EA5E9] text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{near.name}</p>
                      <p className="text-xs text-slate-500">
                        {near.category} · {near.costLabel}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#0EA5E9] tabular-nums">
                      {haversineDistanceKm(attraction.coordinates, near.coordinates)} km
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-2 mb-3">
                <Utensils className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
                <span>Recommended Restaurants Nearby</span>
              </h4>
              <ul className="space-y-2">
                {attraction.recommendedRestaurants.map((rest) => (
                  <li
                    key={rest}
                    className="p-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm font-medium text-[#0F172A]"
                  >
                    {rest}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Traveler Reviews */}
          <div className="pt-4 border-t border-slate-200">
            <h4 className="font-display text-base font-bold text-[#0F172A] mb-3">
              Recent Visitor Reviews
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attraction.reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {review.author} · <span className="font-normal text-slate-500">{review.origin}</span>
                    </span>
                    <span className="text-slate-500 tabular-nums">{review.date}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
