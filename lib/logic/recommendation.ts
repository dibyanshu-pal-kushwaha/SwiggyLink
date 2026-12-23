import {
  ExtractedIntent,
  MenuItem,
  RecommendationWeights,
  Restaurant,
  ScoredRecommendation,
  StudentProfile,
} from '@/lib/types';

export const DEFAULT_WEIGHTS: RecommendationWeights = {
  value: 0.35,
  preference: 0.3,
  eta: 0.2,
  distance: 0.15,
};

export function extractMealIntent(query: string, studentBudget?: number): ExtractedIntent {
  const q = query.toLowerCase().trim();

  // 1. Meal period
  let meal: ExtractedIntent['meal'] = 'any';
  if (/\b(breakfast|morning|poha|paratha|idli|dosa)\b/.test(q)) {
    meal = 'breakfast';
  } else if (/\b(lunch|afternoon|midday)\b/.test(q)) {
    meal = 'lunch';
  } else if (/\b(snack|snacks|evening|tea|chai|samosa|momo|momos|roll)\b/.test(q)) {
    meal = 'snacks';
  } else if (/\b(dinner|night|supper)\b/.test(q)) {
    meal = 'dinner';
  }

  // 2. Diet preference
  let diet: ExtractedIntent['diet'] = 'any';
  if (/\b(non[- ]?veg|non[- ]?vegetarian|chicken|fish|egg|mutton)\b/.test(q)) {
    diet = 'non-vegetarian';
  } else if (/\b(veg|vegetarian|pure veg|paneer)\b/.test(q)) {
    diet = 'vegetarian';
  }

  // 3. Budget extraction
  let budget: number | null = null;
  const budgetMatch = q.match(/(?:under|below|less than|within|max|<=|rs\.?|₹)\s*(\d{2,4})/);
  if (budgetMatch) {
    budget = parseInt(budgetMatch[1], 10);
  } else if (/\b(my budget|current budget|within budget|budget)\b/.test(q) && studentBudget) {
    budget = studentBudget;
  }

  // 4. Cuisine extraction
  let cuisine = 'any';
  if (/\b(regional|tripura|bengali|local|thali)\b/.test(q)) {
    cuisine = 'Regional Tripura';
  } else if (/\b(northeast|north[- ]?east|momo|momos|thukpa|bamboo)\b/.test(q)) {
    cuisine = 'Northeast Indian';
  } else if (/\b(north indian|paneer|dal|naan|roti)\b/.test(q)) {
    cuisine = 'North Indian';
  } else if (/\b(tiffin|homestyle|rajma|khichdi)\b/.test(q)) {
    cuisine = 'Homestyle Tiffin';
  } else if (/\b(south indian|dosa|idli)\b/.test(q)) {
    cuisine = 'South Indian';
  } else if (/\b(healthy|bowl|protein|salad)\b/.test(q)) {
    cuisine = 'Healthy & Bowls';
  } else if (/\b(roll|noodles|fast food|maggi|burger)\b/.test(q)) {
    cuisine = 'Fast Food & Rolls';
  } else if (/\b(cafe|chai|sandwich|coffee|samosa)\b/.test(q)) {
    cuisine = 'Cafe & Snacks';
  }

  // 5. Sort intent
  let sort: ExtractedIntent['sort'] = 'best_value';
  if (/\b(cheapest|lowest|budget-friendly|affordable)\b/.test(q)) {
    sort = 'lowest_cost';
  } else if (/\b(fastest|quick|quickest|soonest|fast)\b/.test(q)) {
    sort = 'fastest';
  } else if (/\b(best rated|highest rated|top rated)\b/.test(q)) {
    sort = 'highest_rating';
  }

  return {
    meal,
    diet,
    budget,
    cuisine,
    sort,
    rawQuery: query,
  };
}

export function recommendMeals(
  intent: ExtractedIntent,
  restaurants: Restaurant[],
  menuItems: MenuItem[],
  profile?: StudentProfile,
  weights: RecommendationWeights = DEFAULT_WEIGHTS,
  destinationId?: string
): ScoredRecommendation[] {
  const openRestaurantsMap = new Map<string, Restaurant>();
  for (const r of restaurants) {
    if (r.availabilityStatus !== 'OPEN') continue;
    if (destinationId && !r.servedDestinations.includes(destinationId)) continue;
    openRestaurantsMap.set(r.id, r);
  }

  // Filter eligible menu items
  let eligible = menuItems.filter((item) => {
    if (!item.isAvailable) return false;
    if (!openRestaurantsMap.has(item.restaurantId)) return false;

    if (intent.diet === 'vegetarian' && !item.isVeg) return false;
    if (intent.diet === 'non-vegetarian' && item.isVeg) return false;

    if (intent.budget !== null && item.price > intent.budget) return false;

    if (intent.meal !== 'any' && !item.mealPeriods.includes(intent.meal)) return false;

    return true;
  });

  // If strict cuisine filter was requested, filter or boost; let's filter if matches exist, else keep for partial scoring
  if (intent.cuisine !== 'any') {
    const cuisineMatches = eligible.filter(
      (item) => item.cuisine.toLowerCase() === intent.cuisine.toLowerCase()
    );
    if (cuisineMatches.length > 0) {
      eligible = cuisineMatches;
    }
  }

  if (eligible.length === 0) {
    return [];
  }

  const prices = eligible.map((i) => i.price);
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);

  const scored: ScoredRecommendation[] = eligible.map((item) => {
    const restaurant = openRestaurantsMap.get(item.restaurantId)!;

    // 1. Value score (handle division by zero when maxPrice === minPrice)
    const valueScore =
      maxPrice === minPrice ? 1 : (maxPrice - item.price) / (maxPrice - minPrice);

    // 2. Preference score (Exact = 1, Partial = 0.5, No match = 0)
    let preferenceScore = 0;
    const matchesCuisineIntent =
      intent.cuisine === 'any' ||
      item.cuisine.toLowerCase() === intent.cuisine.toLowerCase();
    const matchesProfileCuisine =
      profile &&
      profile.cuisinePreferences.some((c) =>
        item.cuisine.toLowerCase().includes(c.toLowerCase())
      );

    if (intent.cuisine !== 'any' && matchesCuisineIntent) {
      preferenceScore = 1;
    } else if (matchesProfileCuisine) {
      preferenceScore = intent.cuisine === 'any' ? 1 : 0.5;
    } else if (intent.cuisine === 'any' && (intent.diet !== 'any' || intent.meal !== 'any')) {
      preferenceScore = 0.5;
    }

    // 3. ETA score = 1 - min(ETA / 60, 1)
    const etaScore = 1 - Math.min(restaurant.etaMinutes / 60, 1);

    // 4. Distance score = 1 - min(distance / 10, 1)
    const distanceScore = 1 - Math.min(restaurant.distanceKm / 10, 1);

    const totalScore =
      weights.value * valueScore +
      weights.preference * preferenceScore +
      weights.eta * etaScore +
      weights.distance * distanceScore;

    const reasons: string[] = [];
    if (intent.budget !== null) {
      const savings = intent.budget - item.price;
      reasons.push(
        savings > 0
          ? `₹${savings} under your ₹${intent.budget} budget`
          : `Fits your ₹${intent.budget} budget`
      );
    } else {
      reasons.push(`Priced at ₹${item.price}`);
    }
    if (item.isVeg && intent.diet === 'vegetarian') {
      reasons.push('100% Vegetarian match');
    }
    if (intent.meal !== 'any' && item.mealPeriods.includes(intent.meal)) {
      reasons.push(`Available for ${intent.meal}`);
    }
    reasons.push(`OPEN demo partner • ${restaurant.etaMinutes} min ETA (${restaurant.distanceKm} km)`);
    if (preferenceScore === 1) {
      reasons.push(`Matches ${item.cuisine} preference`);
    }

    return {
      item,
      restaurant,
      totalScore,
      breakdown: {
        valueScore,
        preferenceScore,
        etaScore,
        distanceScore,
      },
      reasons,
    };
  });

  // Sort according to extracted sort intent or composite score
  scored.sort((a, b) => {
    if (intent.sort === 'lowest_cost') {
      return a.item.price - b.item.price || b.totalScore - a.totalScore;
    }
    if (intent.sort === 'fastest') {
      return a.restaurant.etaMinutes - b.restaurant.etaMinutes || b.totalScore - a.totalScore;
    }
    if (intent.sort === 'highest_rating') {
      return b.restaurant.rating - a.restaurant.rating || b.totalScore - a.totalScore;
    }
    return b.totalScore - a.totalScore;
  });

  return scored.slice(0, 3);
}
