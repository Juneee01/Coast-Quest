import { useCallback, useEffect, useMemo, useState } from 'react';
import { ANCHOR_POINTS, ATTRACTIONS, FOOD_AND_NIGHTLIFE, SUGGESTED_ITINERARIES } from './data/mombasaData';
import { faroRum } from './lib/faro';
import { getSmartRecommendations } from './lib/recommendations';
import type {
  AnchorPoint,
  Attraction,
  CategoryFilter,
  FoodSpot,
  ItineraryPlan,
  PlannerPreferences,
  TravelerProfile,
} from './types/tourism';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SmartTravelPlanner } from './components/SmartTravelPlanner';
import { AttractionsGrid } from './components/AttractionsGrid';
import { AttractionDetailModal } from './components/AttractionDetailModal';
import { SuggestedItineraries } from './components/SuggestedItineraries';
import { InteractiveMapSection } from './components/InteractiveMapSection';
import { FoodAndNightlife } from './components/FoodAndNightlife';
import { TravelInsightsDashboard } from './components/TravelInsightsDashboard';
import { GrafanaFaroDemo } from './components/GrafanaFaroDemo';
import { SavedTripDrawer } from './components/SavedTripDrawer';
import { Footer } from './components/Footer';

const STORAGE_SAVED_KEY = 'coastquest_saved_ids';
const STORAGE_ITINERARY_KEY = 'coastquest_itinerary_ids';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [anchor, setAnchor] = useState<AnchorPoint>(ANCHOR_POINTS[0]);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      return raw ? JSON.parse(raw) : ['fort-jesus', 'nyali-beach'];
    } catch {
      return ['fort-jesus', 'nyali-beach'];
    }
  });

  const [itineraryIds, setItineraryIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ITINERARY_KEY);
      return raw ? JSON.parse(raw) : ['fort-jesus', 'old-town', 'mama-ngina'];
    } catch {
      return ['fort-jesus', 'old-town', 'mama-ngina'];
    }
  });

  const [preferences, setPreferences] = useState<PlannerPreferences>({
    duration: '2-3-days',
    budget: 'mid-range',
    groupType: 'couple',
    interests: ['Beaches', 'Historical Sites'],
    transport: 'tuktuk',
  });

  const [profile, setProfile] = useState<TravelerProfile>({
    name: 'Mombasa Explorer',
    visitorType: 'Local Weekend Explorer',
    preferredCurrency: 'KES',
  });

  const [selectedAttraction, setSelectedAttraction] = useState<Attraction | null>(null);
  const [routeTarget, setRouteTarget] = useState<Attraction | null>(ATTRACTIONS[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Listen for Google Maps Demo Key Quota Exhaustion events
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ITINERARY_KEY, JSON.stringify(itineraryIds));
    } catch {
      // Ignore storage errors
    }
  }, [itineraryIds]);

  const filteredAttractions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ATTRACTIONS.filter((item) => {
      const matchesCat =
        activeCategory === 'All' ||
        item.category === activeCategory ||
        item.tags.includes(activeCategory);

      if (!matchesCat) return false;
      if (!q) return true;

      return (
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shortSummary.toLowerCase().includes(q) ||
        item.recommendedRestaurants.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  const topRecommendations = useMemo(
    () => getSmartRecommendations(ATTRACTIONS, preferences, anchor.coordinates).map((r) => r.attraction),
    [preferences, anchor.coordinates]
  );

  const handleCategoryChange = useCallback((cat: CategoryFilter) => {
    setActiveCategory(cat);
    faroRum.trackEvent('category_filter', `Selected category: ${cat}`);
  }, []);

  const handleAnchorChange = useCallback((anchorId: string) => {
    const found = ANCHOR_POINTS.find((a) => a.id === anchorId);
    if (found) {
      setAnchor(found);
      setGeoStatus(null);
      faroRum.trackEvent('anchor_change', `Updated starting point to ${found.label}`);
    }
  }, []);

  const handleRequestGeoLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is unavailable in this browser.');
      return;
    }
    setGeoStatus('Requesting GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gpsAnchor: AnchorPoint = {
          id: 'gps',
          label: 'Your Live Location',
          coordinates: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
        };
        setAnchor(gpsAnchor);
        setGeoStatus('Distances updated from your current GPS position.');
        faroRum.trackEvent('gps_locate', 'Updated anchor using browser geolocation');
      },
      () => {
        setGeoStatus('Location permission declined. Using selected Mombasa anchor.');
      },
      { timeout: 8000 }
    );
  }, []);

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      faroRum.trackEvent(exists ? 'unsave_attraction' : 'save_attraction', `Attraction ID: ${id}`);
      return next;
    });
  }, []);

  const handleToggleItinerary = useCallback((id: string) => {
    setItineraryIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      faroRum.trackEvent(exists ? 'itinerary_remove' : 'itinerary_add', `Stop ID: ${id}`);
      return next;
    });
  }, []);

  const handleLoadItinerary = useCallback((plan: ItineraryPlan) => {
    setItineraryIds(plan.attractionIds);
    setDrawerOpen(true);
    faroRum.trackEvent('itinerary_preset_load', `Loaded preset: ${plan.title}`);
  }, []);

  const handleSelectAttraction = useCallback((attraction: Attraction) => {
    setSelectedAttraction(attraction);
    faroRum.trackEvent('attraction_modal_open', `Viewed ${attraction.name}`);
  }, []);

  const handleGetDirectionsToAttraction = useCallback((attraction: Attraction) => {
    setRouteTarget(attraction);
    faroRum.trackEvent('route_directions', `Requested route to ${attraction.name}`);
    const mapEl = document.getElementById('map');
    mapEl?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleGetDirectionsToFood = useCallback((spot: FoodSpot) => {
    const pseudoAttraction: Attraction = {
      ...ATTRACTIONS[0],
      id: spot.id,
      name: spot.name,
      category: 'Food & Nightlife',
      tags: ['Food & Nightlife'],
      location: spot.location,
      coordinates: spot.coordinates,
      costLabel: spot.priceRangeKes,
      shortSummary: spot.vibeNote,
    };
    setRouteTarget(pseudoAttraction);
    faroRum.trackEvent('food_directions', `Requested route to ${spot.name}`);
    const mapEl = document.getElementById('map');
    mapEl?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleRouteComputed = useCallback(
    (targetName: string, distanceKm: string, durationMin: number) => {
      faroRum.trackEvent(
        'google_routes_computed',
        `Route to ${targetName}: ${distanceKm} km (~${durationMin} min)`
      );
    },
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        savedCount={savedIds.length}
        itineraryCount={itineraryIds.length}
        onOpenSavedDrawer={() => {
          setDrawerOpen(true);
          faroRum.trackEvent('trip_drawer_open', 'Opened My Mombasa Trip drawer');
        }}
      />

      <main className="flex-1">
        <HeroSection
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim().length > 2) {
              faroRum.trackEvent('search_query', `Searched "${q.trim()}"`);
            }
          }}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          selectedAnchor={anchor}
          onAnchorChange={handleAnchorChange}
          onRequestGeoLocation={handleRequestGeoLocation}
          geoStatus={geoStatus}
        />

        <SmartTravelPlanner
          attractions={ATTRACTIONS}
          preferences={preferences}
          onUpdatePreferences={setPreferences}
          anchorCoordinates={anchor.coordinates}
          itineraryIds={itineraryIds}
          onToggleItinerary={handleToggleItinerary}
          onSelectAttraction={handleSelectAttraction}
          onTrackPlannerAction={(summary) => faroRum.trackEvent('smart_planner', summary)}
        />

        <AttractionsGrid
          attractions={filteredAttractions}
          anchorCoordinates={anchor.coordinates}
          anchorLabel={anchor.label}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onSelectAttraction={handleSelectAttraction}
          onResetFilters={() => {
            setSearchQuery('');
            setActiveCategory('All');
          }}
        />

        <SuggestedItineraries
          itineraries={SUGGESTED_ITINERARIES}
          activeItineraryIds={itineraryIds}
          onLoadItinerary={handleLoadItinerary}
        />

        <InteractiveMapSection
          attractions={filteredAttractions.length > 0 ? filteredAttractions : ATTRACTIONS}
          anchor={anchor}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          routeTarget={routeTarget}
          onSelectRouteTarget={(spot) => {
            setRouteTarget(spot);
            faroRum.trackEvent('map_pin_select', `Selected ${spot.name} on map`);
          }}
          onOpenDetails={handleSelectAttraction}
          onRouteComputed={handleRouteComputed}
        />

        <FoodAndNightlife
          spots={FOOD_AND_NIGHTLIFE}
          anchorCoordinates={anchor.coordinates}
          onGetDirections={handleGetDirectionsToFood}
        />

        <TravelInsightsDashboard
          attractions={ATTRACTIONS}
          topRecommendations={topRecommendations}
          onSelectAttraction={handleSelectAttraction}
        />

        <GrafanaFaroDemo />
      </main>

      <Footer />

      <AttractionDetailModal
        attraction={selectedAttraction}
        allAttractions={ATTRACTIONS}
        anchorCoordinates={anchor.coordinates}
        inItinerary={selectedAttraction ? itineraryIds.includes(selectedAttraction.id) : false}
        onClose={() => setSelectedAttraction(null)}
        onSelectAttraction={handleSelectAttraction}
        onToggleItinerary={handleToggleItinerary}
        onGetDirections={handleGetDirectionsToAttraction}
      />

      <SavedTripDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        attractions={ATTRACTIONS}
        savedIds={savedIds}
        itineraryIds={itineraryIds}
        profile={profile}
        onUpdateProfile={setProfile}
        onRemoveSaved={handleToggleSave}
        onRemoveItinerary={handleToggleItinerary}
        onSelectAttraction={handleSelectAttraction}
      />
    </div>
  );
}
