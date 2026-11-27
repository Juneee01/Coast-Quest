export type CategoryFilter =
  | 'All'
  | 'Beaches'
  | 'Historical Sites'
  | 'Food & Nightlife'
  | 'Nature & Wildlife'
  | 'Water Activities'
  | 'Family Friendly'
  | 'Hidden Gems'
  | 'Free Activities';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Review {
  id: string;
  author: string;
  origin: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Attraction {
  id: string;
  name: string;
  category: Exclude<CategoryFilter, 'All'>;
  tags: Exclude<CategoryFilter, 'All'>[];
  location: string;
  zone: 'Mombasa Island' | 'North Coast' | 'Bamburi' | 'Mtwapa';
  coordinates: LatLng;
  estimatedCostKes: number;
  costLabel: string;
  entryFeeDetails: {
    citizen: string;
    resident: string;
    nonResident: string;
  };
  studentDiscount: string;
  rating: number;
  reviewCount: number;
  visitDuration: string;
  durationHours: number;
  bestVisitingTime: string;
  openingHours: string;
  image: string;
  gallery: string[];
  shortSummary: string;
  description: string;
  travelTips: string[];
  nearbyAttractionIds: string[];
  recommendedRestaurants: string[];
  safetyInfo: string;
  weatherPreview: {
    tempC: number;
    condition: string;
    humidity: string;
    breeze: string;
  };
  popularityScore: number;
  trendingRank?: number;
  reviews: Review[];
}

export interface ItineraryPlan {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  targetAudience: string;
  activities: string[];
  attractionIds: string[];
  transportCostKes: number;
  foodBudgetKes: number;
  entryFeesKes: number;
  totalEstimatedKes: number;
  transportTip: string;
}

export interface FoodSpot {
  id: string;
  name: string;
  type: 'Swahili Restaurant' | 'Seafood Spot' | 'Rooftop Lounge' | 'Beach Club' | 'Street Food';
  cuisine: string;
  location: string;
  coordinates: LatLng;
  priceRangeKes: string;
  avgMealKes: number;
  popularDishes: string[];
  rating: number;
  openHours: string;
  image: string;
  vibeNote: string;
}

export type StayDuration = 'half-day' | '1-day' | '2-3-days' | '4-plus-days';
export type BudgetTier = 'budget' | 'mid-range' | 'luxury';
export type GroupType = 'solo' | 'couple' | 'family' | 'students';
export type TransportMode = 'tuktuk' | 'matatu' | 'rideshare' | 'private';

export interface PlannerPreferences {
  duration: StayDuration;
  budget: BudgetTier;
  groupType: GroupType;
  interests: Exclude<CategoryFilter, 'All'>[];
  transport: TransportMode;
}

export interface AnchorPoint {
  id: string;
  label: string;
  coordinates: LatLng;
}

export interface TravelerProfile {
  name: string;
  visitorType: 'Local Weekend Explorer' | 'International Visitor' | 'Student / Budget' | 'Family Trip';
  preferredCurrency: 'KES' | 'USD';
}
