import { useEffect } from 'react';
import { Bookmark, MapPin, Trash2, User, X } from 'lucide-react';
import type { Attraction, TravelerProfile } from '../types/tourism';

interface SavedTripDrawerProps {
  open: boolean;
  onClose: () => void;
  attractions: Attraction[];
  savedIds: string[];
  itineraryIds: string[];
  profile: TravelerProfile;
  onUpdateProfile: (profile: TravelerProfile) => void;
  onRemoveSaved: (id: string) => void;
  onRemoveItinerary: (id: string) => void;
  onSelectAttraction: (attraction: Attraction) => void;
}

const VISITOR_TYPES: TravelerProfile['visitorType'][] = [
  'Local Weekend Explorer',
  'International Visitor',
  'Student / Budget',
  'Family Trip',
];

export function SavedTripDrawer({
  open,
  onClose,
  attractions,
  savedIds,
  itineraryIds,
  profile,
  onUpdateProfile,
  onRemoveSaved,
  onRemoveItinerary,
  onSelectAttraction,
}: SavedTripDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const savedSpots = attractions.filter((a) => savedIds.includes(a.id));
  const itinerarySpots = attractions.filter((a) => itineraryIds.includes(a.id));
  const estimatedEntryTotal = itinerarySpots.reduce((sum, a) => sum + a.estimatedCostKes, 0);
  const estimatedHours = itinerarySpots.reduce((sum, a) => sum + a.durationHours, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="My Mombasa Trip and Traveler Profile"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 p-6 flex flex-col justify-between space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">My Mombasa Trip</h2>
              <p className="text-xs text-slate-500">Saved spots, active itinerary &amp; visitor profile</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trip drawer"
              className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Traveler Profile */}
          <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <User className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
              <span>Traveler Profile</span>
            </div>
            <div>
              <label htmlFor="visitor-type-select" className="block text-xs text-slate-500 mb-1">
                Travel Style
              </label>
              <select
                id="visitor-type-select"
                value={profile.visitorType}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    visitorType: e.target.value as TravelerProfile['visitorType'],
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#0EA5E9]"
              >
                {VISITOR_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Itinerary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                <span>My Itinerary ({itinerarySpots.length})</span>
              </h3>
              <span className="font-mono-tabular text-xs font-semibold text-[#0EA5E9]">
                {estimatedHours} hrs · KES {estimatedEntryTotal.toLocaleString()}
              </span>
            </div>

            {itinerarySpots.length === 0 ? (
              <p className="text-xs text-slate-500 bg-[#F8FAFC] rounded-xl p-4 border border-slate-200">
                No itinerary stops added yet. Use the Smart Travel Planner or Suggested Itineraries to build your route.
              </p>
            ) : (
              <ul className="space-y-2">
                {itinerarySpots.map((spot, idx) => (
                  <li
                    key={spot.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAttraction(spot);
                        onClose();
                      }}
                      className="text-left flex-1 pr-2 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#0F172A] hover:text-[#0EA5E9]">
                        0{idx + 1}. {spot.name}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {spot.visitDuration} · {spot.costLabel}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItinerary(spot.id)}
                      aria-label={`Remove ${spot.name} from itinerary`}
                      className="p-2 text-slate-400 hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Saved Favorites */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
              <span>Saved Destinations ({savedSpots.length})</span>
            </h3>

            {savedSpots.length === 0 ? (
              <p className="text-xs text-slate-500 bg-[#F8FAFC] rounded-xl p-4 border border-slate-200">
                Tap the heart icon on any Mombasa attraction to bookmark it for later.
              </p>
            ) : (
              <ul className="space-y-2">
                {savedSpots.map((spot) => (
                  <li
                    key={spot.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAttraction(spot);
                        onClose();
                      }}
                      className="text-left flex-1 pr-2 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#0F172A] hover:text-[#0EA5E9]">
                        {spot.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {spot.category} · {spot.zone}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(spot.id)}
                      aria-label={`Unsave ${spot.name}`}
                      className="p-2 text-slate-400 hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
          Your saved spots and itinerary are stored locally in your browser for quick offline reference while exploring Mombasa.
        </div>
      </div>
    </div>
  );
}
