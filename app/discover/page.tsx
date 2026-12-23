'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { RestaurantCard } from '@/components/RestaurantCard';
import { CUISINE_OPTIONS } from '@/lib/mock-data/analytics';
import { DEMO_MENU_ITEMS } from '@/lib/mock-data/menus';
import { useCampusLink } from '@/lib/store/campuslink-store';
import { Restaurant } from '@/lib/types';

function DiscoverContent() {
  const searchParams = useSearchParams();
  const { profile, provider, logMcpActivity, mcpMode } = useCampusLink();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [providerError, setProviderError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [vegOnly, setVegOnly] = useState(profile.dietPreference === 'veg');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('any');
  const [selectedMeal, setSelectedMeal] = useState<string>('any');
  const [maxBudget, setMaxBudget] = useState<number>(300);
  const [maxEta, setMaxEta] = useState<number>(60);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'best_match' | 'lowest_cost' | 'fastest' | 'rating'>(
    'best_match'
  );

  useEffect(() => {
    const cuisineParam = searchParams.get('cuisine');
    if (cuisineParam) {
      setSelectedCuisine(cuisineParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setProviderError(null);
      const res = await provider.searchRestaurants({
        destinationId: profile.destinationId,
      });
      if (cancelled) return;
      logMcpActivity(res.activityLog);
      if (res.error) {
        setProviderError(res.error);
        setRestaurants([]);
      } else {
        setRestaurants(res.data);
      }
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [provider, profile.destinationId, mcpMode, logMcpActivity]);

  const filteredRestaurants = useMemo(() => {
    const q = query.toLowerCase().trim();

    const list = restaurants.filter((r) => {
      if (onlyOpen && r.availabilityStatus !== 'OPEN') return false;
      if (r.etaMinutes > maxEta) return false;
      if (r.rating < minRating) return false;
      if (r.minItemPrice > maxBudget) return false;
      if (
        selectedCuisine !== 'any' &&
        !r.cuisines.some((c) => c.toLowerCase() === selectedCuisine.toLowerCase())
      ) {
        return false;
      }

      const items = DEMO_MENU_ITEMS.filter((m) => m.restaurantId === r.id);
      if (vegOnly && !items.some((m) => m.isVeg && m.isAvailable)) return false;
      if (
        selectedMeal !== 'any' &&
        !items.some((m) => m.mealPeriods.includes(selectedMeal as any) && m.isAvailable)
      ) {
        return false;
      }

      if (q) {
        const matchesRest =
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.description.toLowerCase().includes(q);
        const matchesMenu = items.some((m) => m.name.toLowerCase().includes(q));
        if (!matchesRest && !matchesMenu) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      // Always keep OPEN restaurants above CLOSED/UNAVAILABLE in best_match
      if (sortBy === 'best_match') {
        const aOpen = a.availabilityStatus === 'OPEN' ? 1 : 0;
        const bOpen = b.availabilityStatus === 'OPEN' ? 1 : 0;
        if (aOpen !== bOpen) return bOpen - aOpen;
        return b.rating - a.rating;
      }
      if (sortBy === 'lowest_cost') return a.minItemPrice - b.minItemPrice;
      if (sortBy === 'fastest') return a.etaMinutes - b.etaMinutes;
      return b.rating - a.rating;
    });

    return list;
  }, [
    restaurants,
    query,
    onlyOpen,
    vegOnly,
    selectedCuisine,
    selectedMeal,
    maxBudget,
    maxEta,
    minRating,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setOnlyOpen(false);
    setVegOnly(false);
    setSelectedCuisine('any');
    setSelectedMeal('any');
    setMaxBudget(300);
    setMaxEta(60);
    setMinRating(0);
    setSortBy('best_match');
  };

  const getRecommendationReason = (r: Restaurant): string => {
    if (r.availabilityStatus !== 'OPEN') {
      return `Status: ${r.availabilityStatus} — Not orderable in demo`;
    }
    const parts: string[] = [];
    if (r.minItemPrice <= profile.mealBudget) parts.push(`Meals from ₹${r.minItemPrice}`);
    if (r.etaMinutes <= 25) parts.push(`Fast ${r.etaMinutes}m ETA`);
    if (r.isRegionalSpecialty) parts.push('Regional campus favourite');
    if (parts.length === 0) parts.push(`Rated ${r.rating.toFixed(1)}★ • ${r.distanceKm} km away`);
    return `Why recommended: ${parts.join(' • ')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Smart Food Discovery
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            Campus-Serving Demo Restaurants
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Fictional partners marked DEMO PARTNER. CLOSED &amp; UNAVAILABLE restaurants cannot be
            ordered.
          </p>
        </div>

        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurant, dish, or cuisine..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#FC8019]"
            />
          </div>

          <select
            aria-label="Filter by cuisine"
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:border-[#FC8019]"
          >
            <option value="any">All Cuisines</option>
            {CUISINE_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort restaurants"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:border-[#FC8019]"
          >
            <option value="best_match">Sort: Best Match</option>
            <option value="lowest_cost">Sort: Lowest Cost</option>
            <option value="fastest">Sort: Fastest Delivery</option>
            <option value="rating">Sort: Highest Rating</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-zinc-100 items-center">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(e) => setOnlyOpen(e.target.checked)}
              className="rounded accent-[#FC8019]"
            />
            OPEN Restaurants Only
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="rounded accent-[#FC8019]"
            />
            Has Vegetarian Options
          </label>

          <select
            aria-label="Meal type"
            value={selectedMeal}
            onChange={(e) => setSelectedMeal(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 text-xs bg-white"
          >
            <option value="any">All Meal Periods</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snacks">Snacks</option>
            <option value="dinner">Dinner</option>
          </select>

          <div className="text-xs">
            <div className="flex justify-between font-semibold text-zinc-600 mb-1">
              <span>Max Item Start Price</span>
              <span className="text-[#FC8019]">₹{maxBudget}</span>
            </div>
            <input
              type="range"
              min={70}
              max={300}
              step={10}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-[#FC8019]"
            />
          </div>

          <div className="text-xs">
            <div className="flex justify-between font-semibold text-zinc-600 mb-1">
              <span>Max ETA / Min Rating</span>
              <span className="text-[#FC8019]">
                {maxEta}m / {minRating}★+
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="range"
                min={20}
                max={60}
                step={5}
                value={maxEta}
                onChange={(e) => setMaxEta(Number(e.target.value))}
                className="w-full accent-[#FC8019]"
              />
              <select
                aria-label="Minimum rating"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="px-1.5 py-0.5 rounded border border-zinc-200 text-[11px]"
              >
                <option value={0}>Any★</option>
                <option value={4}>4.0★+</option>
                <option value={4.3}>4.3★+</option>
                <option value={4.5}>4.5★+</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      ) : providerError ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 space-y-2">
          <div className="text-sm font-bold text-amber-900">Live MCP Not Configured</div>
          <p className="text-xs text-amber-800">{providerError}</p>
        </div>
      ) : filteredRestaurants.length === 0 ? (
        <div className="rounded-2xl bg-white border border-zinc-200 p-10 text-center space-y-3">
          <Filter className="w-8 h-8 text-zinc-300 mx-auto" />
          <h3 className="text-base font-bold text-[#202124]">No demo restaurants match your filters</h3>
          <p className="text-xs text-zinc-500">
            Try increasing your budget or clearing the cuisine/open-only filters.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Showing {filteredRestaurants.length} demo partner(s)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRestaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} reason={getRecommendationReason(r)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-zinc-100 animate-pulse" />}>
      <DiscoverContent />
    </Suspense>
  );
}
