import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { Compass, MapPin, Navigation, Route as RouteIcon } from 'lucide-react';
import { haversineDistanceKm } from '../lib/recommendations';
import type { AnchorPoint, Attraction, CategoryFilter, LatLng } from '../types/tourism';
import { FILTER_CATEGORIES } from '../data/mombasaData';

interface InteractiveMapSectionProps {
  attractions: Attraction[];
  anchor: AnchorPoint;
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  routeTarget: Attraction | null;
  onSelectRouteTarget: (attraction: Attraction) => void;
  onOpenDetails: (attraction: Attraction) => void;
  onRouteComputed?: (targetName: string, distanceKm: string, durationMin: number) => void;
}

interface RouteSummary {
  destinationName: string;
  distanceKm: string;
  durationMin: number;
  source: 'google-routes' | 'haversine-estimate';
}

function getMapsApiKey(): string {
  const viteKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (viteKey && typeof viteKey === 'string' && viteKey.trim().length > 0) {
    return viteKey.trim();
  }
  if (typeof __GMP_FALLBACK_KEY__ === 'string' && __GMP_FALLBACK_KEY__.trim().length > 0) {
    return __GMP_FALLBACK_KEY__.trim();
  }
  return '';
}

interface ClusteredAttractionsLayerProps {
  attractions: Attraction[];
  anchor: AnchorPoint;
  routeTarget: Attraction | null;
  travelMode: 'DRIVING' | 'WALKING' | 'TWO_WHEELER';
  onSelectAttraction: (attraction: Attraction) => void;
  onOpenDetails: (attraction: Attraction) => void;
  onRouteUpdate: (summary: RouteSummary | null, errorMsg: string | null) => void;
}

function ClusteredAttractionsLayer({
  attractions,
  anchor,
  routeTarget,
  travelMode,
  onSelectAttraction,
  onOpenDetails,
  onRouteUpdate,
}: ClusteredAttractionsLayerProps) {
  const map = useMap();
  const markerLib = useMapsLibrary('marker');
  const routesLib = useMapsLibrary('routes');

  const [selectedSpot, setSelectedSpot] = useState<Attraction | null>(null);
  const [selectedAnchorElement, setSelectedAnchorElement] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const markersByIdRef = useRef<Record<string, google.maps.marker.AdvancedMarkerElement>>({});
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const originMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  // Sync InfoWindow when external routeTarget changes
  useEffect(() => {
    if (routeTarget) {
      setSelectedSpot(routeTarget);
      const markerEl = markersByIdRef.current[routeTarget.id] ?? null;
      setSelectedAnchorElement(markerEl);
    }
  }, [routeTarget]);

  // Initialize MarkerClusterer once map is ready
  useEffect(() => {
    if (!map) return;
    const clusterer = new MarkerClusterer({ map });
    clustererRef.current = clusterer;
    return () => {
      clusterer.clearMarkers();
      clustererRef.current = null;
    };
  }, [map]);

  // Render AdvancedMarkerElement instances and register with MarkerClusterer
  useEffect(() => {
    if (!map || !markerLib || !clustererRef.current) return;

    const clusterer = clustererRef.current;
    clusterer.clearMarkers();
    Object.values(markersByIdRef.current).forEach((m) => {
      m.map = null;
    });
    markersByIdRef.current = {};

    const createdMarkers: google.maps.marker.AdvancedMarkerElement[] = [];

    attractions.forEach((spot) => {
      const pinEl = document.createElement('div');
      pinEl.className =
        'px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[11px] font-semibold shadow-md border border-white/80 hover:bg-[#0EA5E9] transition-colors cursor-pointer whitespace-nowrap';
      pinEl.textContent = spot.name;

      const advMarker = new markerLib.AdvancedMarkerElement({
        position: spot.coordinates,
        title: spot.name,
        content: pinEl,
      });

      advMarker.addListener('click', () => {
        setSelectedSpot(spot);
        setSelectedAnchorElement(advMarker);
        onSelectAttraction(spot);
      });

      markersByIdRef.current[spot.id] = advMarker;
      createdMarkers.push(advMarker);
    });

    clusterer.addMarkers(createdMarkers);

    return () => {
      clusterer.clearMarkers();
      createdMarkers.forEach((m) => {
        m.map = null;
      });
    };
  }, [map, markerLib, attractions, onSelectAttraction]);

  // Render Anchor Origin Marker
  useEffect(() => {
    if (!map || !markerLib) return;

    if (originMarkerRef.current) {
      originMarkerRef.current.map = null;
      originMarkerRef.current = null;
    }

    const originBadge = document.createElement('div');
    originBadge.className =
      'px-2.5 py-1 rounded-full bg-[#14B8A6] text-white text-[11px] font-bold shadow-md border-2 border-white whitespace-nowrap';
    originBadge.textContent = 'Start';

    const originMarker = new markerLib.AdvancedMarkerElement({
      map,
      position: anchor.coordinates,
      title: anchor.label,
      content: originBadge,
    });
    originMarkerRef.current = originMarker;

    return () => {
      originMarker.map = null;
    };
  }, [map, markerLib, anchor]);

  // Compute Route via modern Routes API (Route.computeRoutes)
  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!map || !routeTarget) {
      onRouteUpdate(null, null);
      return;
    }

    if (!routesLib || !(routesLib as { Route?: unknown }).Route) {
      const dist = haversineDistanceKm(anchor.coordinates, routeTarget.coordinates);
      onRouteUpdate(
        {
          destinationName: routeTarget.name,
          distanceKm: dist.toFixed(1),
          durationMin: Math.max(8, Math.round((dist / (travelMode === 'WALKING' ? 4.5 : 28)) * 60)),
          source: 'haversine-estimate',
        },
        null
      );
      return;
    }

    let cancelled = false;
    const request = {
      origin: anchor.coordinates,
      destination: routeTarget.coordinates,
      travelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    (routesLib.Route as { computeRoutes: (req: unknown) => Promise<{ routes: Array<{
      distanceMeters?: number;
      durationMillis?: number;
      viewport?: google.maps.LatLngBounds;
      createPolylines: () => google.maps.Polyline[];
    }> }> })
      .computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        if (!routes || routes.length === 0) {
          const dist = haversineDistanceKm(anchor.coordinates, routeTarget.coordinates);
          onRouteUpdate(
            {
              destinationName: routeTarget.name,
              distanceKm: dist.toFixed(1),
              durationMin: Math.max(8, Math.round((dist / 26) * 60)),
              source: 'haversine-estimate',
            },
            null
          );
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#0EA5E9',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 60);
        }

        const km = ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(1);
        const mins = Math.max(1, Math.round((primaryRoute.durationMillis ?? 0) / 60000));
        onRouteUpdate(
          {
            destinationName: routeTarget.name,
            distanceKm: km,
            durationMin: mins,
            source: 'google-routes',
          },
          null
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        const dist = haversineDistanceKm(anchor.coordinates, routeTarget.coordinates);
        onRouteUpdate(
          {
            destinationName: routeTarget.name,
            distanceKm: dist.toFixed(1),
            durationMin: Math.max(8, Math.round((dist / (travelMode === 'WALKING' ? 4.5 : 26)) * 60)),
            source: 'haversine-estimate',
          },
          null
        );
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routesLib, anchor, routeTarget, travelMode, onRouteUpdate]);

  return (
    <>
      {selectedSpot && selectedAnchorElement && (
        <InfoWindow
          anchor={selectedAnchorElement}
          onCloseClick={() => {
            setSelectedSpot(null);
            setSelectedAnchorElement(null);
          }}
        >
          <div className="p-1 max-w-[220px] space-y-1.5 text-[#0F172A]">
            <p className="text-[11px] font-semibold text-[#0EA5E9]">{selectedSpot.category}</p>
            <h4 className="font-display font-bold text-sm leading-tight">{selectedSpot.name}</h4>
            <p className="text-xs text-slate-600 tabular-nums">
              {haversineDistanceKm(anchor.coordinates, selectedSpot.coordinates)} km · {selectedSpot.costLabel}
            </p>
            <button
              type="button"
              onClick={() => onOpenDetails(selectedSpot)}
              className="mt-1 inline-flex items-center justify-center w-full px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer"
            >
              View Details
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapsInnerCanvas({
  attractions,
  anchor,
  routeTarget,
  travelMode,
  onSelectRouteTarget,
  onOpenDetails,
  onRouteUpdate,
}: {
  attractions: Attraction[];
  anchor: AnchorPoint;
  routeTarget: Attraction | null;
  travelMode: 'DRIVING' | 'WALKING' | 'TWO_WHEELER';
  onSelectRouteTarget: (attraction: Attraction) => void;
  onOpenDetails: (attraction: Attraction) => void;
  onRouteUpdate: (summary: RouteSummary | null, errorMsg: string | null) => void;
}) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <CoastalFallbackMap
        attractions={attractions}
        anchor={anchor}
        routeTarget={routeTarget}
        onSelectRouteTarget={onSelectRouteTarget}
        onOpenDetails={onOpenDetails}
      />
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={{ lat: -4.036, lng: 39.705 }}
      defaultZoom={12}
      gestureHandling="greedy"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-[460px] lg:h-[540px]"
    >
      <ClusteredAttractionsLayer
        attractions={attractions}
        anchor={anchor}
        routeTarget={routeTarget}
        travelMode={travelMode}
        onSelectAttraction={onSelectRouteTarget}
        onOpenDetails={onOpenDetails}
        onRouteUpdate={onRouteUpdate}
      />
    </GoogleMap>
  );
}

function CoastalFallbackMap({
  attractions,
  anchor,
  routeTarget,
  onSelectRouteTarget,
  onOpenDetails,
}: {
  attractions: Attraction[];
  anchor: AnchorPoint;
  routeTarget: Attraction | null;
  onSelectRouteTarget: (attraction: Attraction) => void;
  onOpenDetails: (attraction: Attraction) => void;
}) {
  // Project Mombasa bounds cleanly: lat [-4.085, -3.945], lng [39.560, 39.755]
  const project = (coords: LatLng) => {
    const x = ((coords.lng - 39.56) / (39.755 - 39.56)) * 100;
    const y = ((coords.lat - -3.945) / (-4.085 - -3.945)) * 100;
    return {
      left: `${Math.min(92, Math.max(8, x))}%`,
      top: `${Math.min(90, Math.max(10, y))}%`,
    };
  };

  const anchorPos = project(anchor.coordinates);
  const targetPos = routeTarget ? project(routeTarget.coordinates) : null;

  return (
    <div className="relative w-full h-[460px] lg:h-[540px] bg-gradient-to-br from-[#0F172A] via-[#0B3B5B] to-[#0EA5E9]/40 overflow-hidden select-none">
      {/* Stylized Mombasa Coastline SVG Backdrop */}
      <svg
        viewBox="0 0 800 500"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,0 L560,0 C540,90 500,150 470,220 C440,290 420,340 450,410 C470,450 480,480 490,500 L0,500 Z"
          fill="#1E293B"
        />
        <path
          d="M520,250 C570,250 610,210 650,150 C690,90 740,50 800,30 L800,500 L520,500 Z"
          fill="#14B8A6"
          fillOpacity="0.2"
        />
      </svg>

      {targetPos && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <line
            x1={anchorPos.left}
            y1={anchorPos.top}
            x2={targetPos.left}
            y2={targetPos.top}
            stroke="#0EA5E9"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        </svg>
      )}

      {/* Anchor Marker */}
      <div
        style={{ left: anchorPos.left, top: anchorPos.top }}
        className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
      >
        <span className="px-2.5 py-1 rounded-full bg-[#14B8A6] text-white text-[11px] font-bold shadow border-2 border-white whitespace-nowrap">
          Start: {anchor.label.split(' ')[0]}
        </span>
      </div>

      {/* Attraction Pins */}
      {attractions.map((spot) => {
        const pos = project(spot.coordinates);
        const isSelected = routeTarget?.id === spot.id;
        return (
          <button
            key={spot.id}
            type="button"
            style={{ left: pos.left, top: pos.top }}
            onClick={() => onSelectRouteTarget(spot)}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-md border transition-transform cursor-pointer whitespace-nowrap ${
              isSelected
                ? 'bg-[#FB7185] text-white border-white scale-110 z-20'
                : 'bg-[#0F172A] text-white border-white/80 hover:bg-[#0EA5E9] z-10'
            }`}
          >
            {spot.name}
          </button>
        );
      })}

      {routeTarget && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md rounded-xl p-4 shadow-lg border border-slate-200 z-30">
          <p className="text-xs font-semibold text-[#0EA5E9]">{routeTarget.category}</p>
          <h4 className="font-display font-bold text-base text-[#0F172A]">{routeTarget.name}</h4>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">
            {haversineDistanceKm(anchor.coordinates, routeTarget.coordinates)} km from {anchor.label} ·{' '}
            {routeTarget.costLabel}
          </p>
          <button
            type="button"
            onClick={() => onOpenDetails(routeTarget)}
            className="mt-2.5 px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#0EA5E9] transition-colors cursor-pointer"
          >
            View Details
          </button>
        </div>
      )}
    </div>
  );
}

export function InteractiveMapSection({
  attractions,
  anchor,
  activeCategory,
  onCategoryChange,
  routeTarget,
  onSelectRouteTarget,
  onOpenDetails,
  onRouteComputed,
}: InteractiveMapSectionProps) {
  const apiKey = useMemo(() => getMapsApiKey(), []);
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'WALKING' | 'TWO_WHEELER'>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const handleRouteUpdate = useCallback(
    (summary: RouteSummary | null, errMsg: string | null) => {
      setRouteSummary(summary);
      setRouteError(errMsg);
      if (summary && onRouteComputed) {
        onRouteComputed(summary.destinationName, summary.distanceKm, summary.durationMin);
      }
    },
    [onRouteComputed]
  );

  // Cluster summary by Mombasa zone for quick overview
  const zoneClusters = useMemo(() => {
    const counts: Record<string, number> = {};
    attractions.forEach((a) => {
      counts[a.zone] = (counts[a.zone] || 0) + 1;
    });
    return Object.entries(counts);
  }, [attractions]);

  return (
    <section id="map" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold text-[#14B8A6]">Interactive Mombasa Map</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
            Clustered Attractions, Routes &amp; Live Distances
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['DRIVING', 'Car / Uber'],
              ['TWO_WHEELER', 'Tuk-tuk / Boda'],
              ['WALKING', 'Walking'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTravelMode(mode)}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                travelMode === mode
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0EA5E9]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Sidebar: Real-Time Filtering, Zone Clusters & Distance List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Filter Map Markers</p>
              <div className="flex flex-wrap gap-1.5">
                {FILTER_CATEGORIES.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[#0EA5E9] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Coastal Zone Clusters ({attractions.length} pins)
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                {zoneClusters.map(([zone, count]) => (
                  <div
                    key={zone}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200"
                  >
                    <span className="font-medium text-[#0F172A] truncate">{zone}</span>
                    <span className="font-mono-tabular font-semibold text-[#0EA5E9]">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Select Stop for Route Suggestion
              </p>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {attractions.map((spot) => {
                  const distKm = haversineDistanceKm(anchor.coordinates, spot.coordinates);
                  const active = routeTarget?.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onSelectRouteTarget(spot)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-medium truncate pr-2 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" aria-hidden="true" />
                        <span className="truncate">{spot.name}</span>
                      </span>
                      <span className="font-mono-tabular shrink-0 opacity-85">{distKm} km</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Route Suggestion Summary */}
          <div className="pt-3 border-t border-slate-200">
            {routeSummary ? (
              <div className="rounded-xl bg-[#0F172A] text-white p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-[#14B8A6] font-semibold">
                  <RouteIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Suggested Route to {routeSummary.destinationName}</span>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {routeSummary.distanceKm} km · ~{routeSummary.durationMin} mins ({travelMode.toLowerCase().replace('_', ' ')})
                </p>
                <p className="text-[11px] text-slate-300">
                  From {anchor.label}
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs text-slate-600 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
                <span>Select any Mombasa attraction to plot a route from {anchor.label}.</span>
              </div>
            )}
            {routeError && <p className="text-xs text-[#FB7185] mt-1.5">{routeError}</p>}
          </div>
        </div>

        {/* Right: Embedded Interactive Google Map */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
          {apiKey ? (
            <APIProvider apiKey={apiKey} language="en" region="KE">
              <MapsInnerCanvas
                attractions={attractions}
                anchor={anchor}
                routeTarget={routeTarget}
                travelMode={travelMode}
                onSelectRouteTarget={onSelectRouteTarget}
                onOpenDetails={onOpenDetails}
                onRouteUpdate={handleRouteUpdate}
              />
            </APIProvider>
          ) : (
            <div className="relative">
              <CoastalFallbackMap
                attractions={attractions}
                anchor={anchor}
                routeTarget={routeTarget}
                onSelectRouteTarget={onSelectRouteTarget}
                onOpenDetails={onOpenDetails}
              />
              <div className="absolute top-3 left-3 bg-[#0F172A]/85 text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
                <span>Interactive Mombasa Coastal Schematic</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
