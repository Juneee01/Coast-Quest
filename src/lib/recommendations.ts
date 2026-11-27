import type { Attraction, LatLng, PlannerPreferences } from '../types/tourism';

export function haversineDistanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c * 10) / 10;
}

export interface ScoredRecommendation {
  attraction: Attraction;
  matchScore: number;
  distanceKm: number;
  reasons: string[];
}

export function getSmartRecommendations(
  attractions: Attraction[],
  prefs: PlannerPreferences,
  anchor: LatLng
): ScoredRecommendation[] {
  return attractions
    .map((attraction) => {
      let score = attraction.popularityScore * 0.35;
      const reasons: string[] = [];
      const distanceKm = haversineDistanceKm(anchor, attraction.coordinates);

      // Interest match
      const matchedInterests = prefs.interests.filter(
        (interest) => attraction.category === interest || attraction.tags.includes(interest)
      );
      if (matchedInterests.length > 0) {
        score += matchedInterests.length * 20;
        reasons.push(`Matches ${matchedInterests.join(', ')}`);
      }

      // Budget alignment
      if (prefs.budget === 'budget') {
        if (attraction.estimatedCostKes <= 1200) {
          score += 22;
          reasons.push(attraction.estimatedCostKes === 0 ? 'Free entry' : 'Budget friendly');
        } else if (attraction.estimatedCostKes > 4000) {
          score -= 25;
        }
      } else if (prefs.budget === 'mid-range') {
        if (attraction.estimatedCostKes <= 3000) {
          score += 15;
          reasons.push('Great mid-range value');
        }
      } else {
        if (attraction.estimatedCostKes >= 1500) {
          score += 18;
          reasons.push('Premium coastal experience');
        }
      }

      // Group type alignment
      if (prefs.groupType === 'family' && attraction.tags.includes('Family Friendly')) {
        score += 18;
        reasons.push('Kid & family friendly');
      } else if (prefs.groupType === 'couple' && (attraction.id === 'tamarind-dhow' || attraction.id === 'nyali-beach' || attraction.id === 'mtwapa-creek')) {
        score += 20;
        reasons.push('Ideal for couples');
      } else if (prefs.groupType === 'students' && (attraction.estimatedCostKes === 0 || attraction.studentDiscount)) {
        score += 16;
        reasons.push('Student discount / free');
      } else if (prefs.groupType === 'solo' && (attraction.tags.includes('Historical Sites') || attraction.tags.includes('Hidden Gems'))) {
        score += 14;
        reasons.push('Great solo exploration');
      }

      // Duration fit
      if (prefs.duration === 'half-day' && attraction.durationHours <= 2.5) {
        score += 12;
        reasons.push(`Fits ${attraction.visitDuration}`);
      } else if (prefs.duration !== 'half-day') {
        score += 6;
      }

      // Distance proximity bonus
      if (distanceKm <= 6) {
        score += 10;
        reasons.push(`${distanceKm} km nearby`);
      }

      const clampedScore = Math.min(99, Math.max(58, Math.round(score)));
      if (reasons.length === 0) {
        reasons.push(`${attraction.rating}★ top coastal pick`);
      }

      return {
        attraction,
        matchScore: clampedScore,
        distanceKm,
        reasons: reasons.slice(0, 2),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

export function estimateTransportNote(transport: PlannerPreferences['transport']): {
  label: string;
  dailyBudgetKes: number;
  tip: string;
} {
  switch (transport) {
    case 'tuktuk':
      return {
        label: 'Tuk-tuk',
        dailyBudgetKes: 800,
        tip: 'Ideal for Mombasa Island, Old Town, and short Nyali hops (KES 150–300 per ride).',
      };
    case 'matatu':
      return {
        label: 'Matatu',
        dailyBudgetKes: 350,
        tip: 'Most affordable way along Mombasa Island–Nyali–Bamburi–Mtwapa (KES 50–100 per leg).',
      };
    case 'rideshare':
      return {
        label: 'Uber / Bolt',
        dailyBudgetKes: 1800,
        tip: 'Air-conditioned comfort for crossing Nyali Bridge or travelling with family.',
      };
    case 'private':
      return {
        label: 'Private Car / Boat',
        dailyBudgetKes: 4500,
        tip: 'Maximum flexibility for multi-stop North Coast and Mtwapa Creek days.',
      };
  }
}
