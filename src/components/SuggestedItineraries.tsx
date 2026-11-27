import { Calendar, CheckCircle2, Route } from 'lucide-react';
import type { ItineraryPlan } from '../types/tourism';

interface SuggestedItinerariesProps {
  itineraries: ItineraryPlan[];
  activeItineraryIds: string[];
  onLoadItinerary: (plan: ItineraryPlan) => void;
}

export function SuggestedItineraries({
  itineraries,
  activeItineraryIds,
  onLoadItinerary,
}: SuggestedItinerariesProps) {
  return (
    <section id="itineraries" className="bg-white border-y border-slate-200 py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-[#0EA5E9]">Suggested Itineraries</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
              Ready-Made Mombasa Routes With Clear Budgets
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Seven coastal blueprints balancing travel time, local transport, food, and entry fees in KES.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {itineraries.map((plan) => {
            const isLoaded =
              plan.attractionIds.length > 0 &&
              plan.attractionIds.every((id) => activeItineraryIds.includes(id));

            return (
              <article
                key={plan.id}
                className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between space-y-5 hover:border-[#0EA5E9] transition-colors"
              >
                <div className="space-y-3">
                  <div className="text-xs text-slate-500 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#14B8A6]">{plan.targetAudience}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {plan.duration}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">{plan.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{plan.subtitle}</p>
                  </div>

                  <ul className="space-y-1.5 pt-1 text-sm text-slate-700">
                    {plan.activities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono-tabular text-xs text-[#0EA5E9] font-semibold mt-0.5">
                          0{idx + 1}
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <div>
                      <p className="text-slate-500">Transport</p>
                      <p className="font-semibold text-[#0F172A]">
                        KES {plan.transportCostKes.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Food</p>
                      <p className="font-semibold text-[#0F172A]">
                        KES {plan.foodBudgetKes.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Total Est.</p>
                      <p className="font-bold text-[#0EA5E9]">
                        KES {plan.totalEstimatedKes.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">{plan.transportTip}</p>

                  <button
                    type="button"
                    onClick={() => onLoadItinerary(plan)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isLoaded
                        ? 'bg-[#14B8A6] text-white'
                        : 'bg-[#0F172A] text-white hover:bg-[#0EA5E9]'
                    }`}
                  >
                    {isLoaded ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Loaded in My Trip</span>
                      </>
                    ) : (
                      <>
                        <Route className="w-4 h-4" />
                        <span>Use This Itinerary</span>
                      </>
                    )}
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
