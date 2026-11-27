import { Flame, Star, TrendingUp, Users, Wallet } from 'lucide-react';
import type { Attraction } from '../types/tourism';

interface TravelInsightsDashboardProps {
  attractions: Attraction[];
  topRecommendations: Attraction[];
  onSelectAttraction: (attraction: Attraction) => void;
}

export function TravelInsightsDashboard({
  attractions,
  topRecommendations,
  onSelectAttraction,
}: TravelInsightsDashboardProps) {
  const mostPopular = [...attractions].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 4);
  const avgRating = (
    attractions.reduce((sum, item) => sum + item.rating, 0) / Math.max(1, attractions.length)
  ).toFixed(2);
  const totalReviews = attractions.reduce((sum, item) => sum + item.reviewCount, 0);
  const budgetFriendly = attractions.filter((item) => item.estimatedCostKes <= 1200).slice(0, 4);
  const trendingWeek = attractions
    .filter((item) => typeof item.trendingRank === 'number')
    .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99));

  return (
    <section id="insights" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="mb-8">
        <p className="text-sm font-semibold text-[#0EA5E9]">Travel Insights Dashboard</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
          Live Mombasa Visitor Trends &amp; Value Signals
        </h2>
      </div>

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Average Visitor Rating</span>
            <Star className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-2 tabular-nums">
            {avgRating} / 5.0
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Across {totalReviews.toLocaleString()} coastal reviews
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Free &amp; Under KES 1,200</span>
            <Wallet className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-2 tabular-nums">
            {budgetFriendly.length} Spots
          </p>
          <p className="text-xs text-slate-500 mt-1">Including Nyali, Old Town &amp; Mama Ngina</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Top Trending This Week</span>
            <Flame className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-2 truncate">
            {trendingWeek[0]?.name ?? 'Fort Jesus'}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {trendingWeek[0]?.popularityScore ?? 98}% visitor satisfaction index
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Smart Engine Match</span>
            <Users className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-2 truncate">
            {topRecommendations[0]?.name ?? 'Nyali Beach'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Tailored to your planner inputs</p>
        </div>
      </div>

      {/* Detailed Insight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Popular Attractions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Most Popular Attractions
            </h3>
            <TrendingUp className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
          </div>
          <div className="space-y-3.5">
            {mostPopular.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectAttraction(item)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-[#0F172A] group-hover:text-[#0EA5E9] transition-colors">
                    {item.name}
                  </span>
                  <span className="font-mono-tabular text-slate-600">{item.popularityScore}/100</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0EA5E9]"
                    style={{ width: `${item.popularityScore}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Top Budget-Friendly Destinations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Top Budget-Friendly Destinations
            </h3>
            <Wallet className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
          </div>
          <ul className="divide-y divide-slate-100">
            {budgetFriendly.map((item) => (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => onSelectAttraction(item)}
                  className="w-full flex items-center justify-between text-left hover:text-[#0EA5E9] transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.zone} · {item.visitDuration}</p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#14B8A6]">
                    {item.estimatedCostKes === 0 ? 'FREE' : `KES ${item.estimatedCostKes.toLocaleString()}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Trending This Week & Recommended */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Trending This Week
            </h3>
            <Flame className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
          </div>
          <ol className="divide-y divide-slate-100">
            {trendingWeek.slice(0, 4).map((item, idx) => (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => onSelectAttraction(item)}
                  className="w-full flex items-center justify-between text-left hover:text-[#0EA5E9] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular text-xs font-bold text-[#FB7185]">
                      0{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#0F172A]">
                    {item.rating.toFixed(1)}★
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
