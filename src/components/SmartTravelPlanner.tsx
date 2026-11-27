import { ArrowRight, Check, Plus, Sparkles } from 'lucide-react';
import { estimateTransportNote, getSmartRecommendations } from '../lib/recommendations';
import type {
  Attraction,
  BudgetTier,
  CategoryFilter,
  GroupType,
  LatLng,
  PlannerPreferences,
  StayDuration,
  TransportMode,
} from '../types/tourism';
import { ResilientImage } from './ResilientImage';

interface SmartTravelPlannerProps {
  attractions: Attraction[];
  preferences: PlannerPreferences;
  onUpdatePreferences: (next: PlannerPreferences) => void;
  anchorCoordinates: LatLng;
  itineraryIds: string[];
  onToggleItinerary: (id: string) => void;
  onSelectAttraction: (attraction: Attraction) => void;
  onTrackPlannerAction: (summary: string) => void;
}

const INTEREST_OPTIONS: Exclude<CategoryFilter, 'All'>[] = [
  'Beaches',
  'Historical Sites',
  'Food & Nightlife',
  'Nature & Wildlife',
  'Water Activities',
  'Hidden Gems',
];

export function SmartTravelPlanner({
  attractions,
  preferences,
  onUpdatePreferences,
  anchorCoordinates,
  itineraryIds,
  onToggleItinerary,
  onSelectAttraction,
  onTrackPlannerAction,
}: SmartTravelPlannerProps) {
  const recommendations = getSmartRecommendations(attractions, preferences, anchorCoordinates).slice(0, 4);
  const transportInfo = estimateTransportNote(preferences.transport);

  const toggleInterest = (interest: Exclude<CategoryFilter, 'All'>) => {
    const exists = preferences.interests.includes(interest);
    const nextInterests = exists
      ? preferences.interests.length > 1
        ? preferences.interests.filter((i) => i !== interest)
        : preferences.interests
      : [...preferences.interests, interest];
    onUpdatePreferences({ ...preferences, interests: nextInterests });
    onTrackPlannerAction(`Toggled interest: ${interest}`);
  };

  const setField = <K extends keyof PlannerPreferences>(key: K, value: PlannerPreferences[K]) => {
    onUpdatePreferences({ ...preferences, [key]: value });
    onTrackPlannerAction(`Updated ${key} to ${String(value)}`);
  };

  return (
    <section id="planner" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-semibold text-[#0EA5E9]">Smart Travel Planner</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
            Tailor Mombasa to Your Time, Budget & Travel Style
          </h2>
        </div>
        <p className="text-sm text-slate-600 max-w-md">
          Answer five quick prompts below to rank Mombasa experiences by fit, proximity, and transport budget in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 5-Question Interactive Wizard */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              1. How many days are you staying?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['half-day', 'Half Day'],
                  ['1-day', '1 Full Day'],
                  ['2-3-days', '2–3 Days'],
                  ['4-plus-days', '4+ Days'],
                ] as [StayDuration, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setField('duration', val)}
                  className={`px-3 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    preferences.duration === val
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#0EA5E9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              2. What&apos;s your daily budget?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['budget', 'Budget (<3k)'],
                  ['mid-range', 'Mid (3k–8k)'],
                  ['luxury', 'Luxury (8k+)'],
                ] as [BudgetTier, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setField('budget', val)}
                  className={`px-2.5 py-2.5 min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    preferences.budget === val
                      ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#0EA5E9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              3. Who are you traveling with?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['solo', 'Solo Explorer'],
                  ['couple', 'Couple'],
                  ['family', 'Family with Kids'],
                  ['students', 'Students / Friends'],
                ] as [GroupType, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setField('groupType', val)}
                  className={`px-3 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    preferences.groupType === val
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#0EA5E9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              4. What interests you most?
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => {
                const active = preferences.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14B8A6] text-white border-[#14B8A6]'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#14B8A6]'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A] mb-2">
              5. Preferred transport method?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['tuktuk', 'Tuk-tuk'],
                  ['matatu', 'Matatu'],
                  ['rideshare', 'Uber / Bolt'],
                  ['private', 'Private Car / Boat'],
                ] as [TransportMode, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setField('transport', val)}
                  className={`px-3 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    preferences.transport === val
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#0EA5E9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 flex items-start justify-between gap-4">
            <div>
              <span className="font-semibold text-[#0F172A]">{transportInfo.label} estimate:</span>{' '}
              {transportInfo.tip}
            </div>
            <span className="font-mono-tabular font-semibold text-[#0EA5E9] whitespace-nowrap shrink-0">
              ~KES {transportInfo.dailyBudgetKes.toLocaleString()}/day
            </span>
          </div>
        </div>

        {/* Right: Smart Recommendation Engine Instant Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              <div>
                <h3 className="font-display font-semibold text-[#0F172A] text-base">
                  Personalized Mombasa Matches
                </h3>
                <p className="text-xs text-slate-500">
                  Ranked by interest fit, budget, group profile, and distance
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-600 tabular-nums">
              Top {recommendations.length} picks
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recommendations.map(({ attraction, matchScore, distanceKm, reasons }) => {
              const inItinerary = itineraryIds.includes(attraction.id);
              return (
                <article
                  key={attraction.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-[#0EA5E9]/60 transition-colors"
                >
                  <div className="relative h-40">
                    <ResilientImage
                      src={attraction.image}
                      alt={attraction.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <div>
                        <p className="text-xs text-slate-200">{attraction.zone}</p>
                        <h4 className="font-display font-bold text-base leading-tight">
                          {attraction.name}
                        </h4>
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold bg-[#14B8A6] text-white px-2.5 py-1 rounded-lg">
                        {matchScore}% fit
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap tabular-nums">
                        <span>{attraction.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{distanceKm} km away</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#0F172A]">{attraction.costLabel}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {reasons.join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onSelectAttraction(attraction)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-slate-100 text-[#0F172A] text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleItinerary(attraction.id)}
                        className={`inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          inItinerary
                            ? 'bg-[#14B8A6] text-white'
                            : 'bg-[#0F172A] text-white hover:bg-slate-800'
                        }`}
                      >
                        {inItinerary ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{inItinerary ? 'Added' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
