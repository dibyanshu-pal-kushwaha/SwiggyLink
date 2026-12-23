'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bot,
  Clock,
  Coffee,
  MapPin,
  Moon,
  PackageCheck,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  Utensils,
} from 'lucide-react';
import { RestaurantCard } from '@/components/RestaurantCard';
import { CAMPUS_DESTINATIONS, REGIONAL_CATEGORIES } from '@/lib/mock-data/analytics';
import { DEMO_COUPONS } from '@/lib/mock-data/coupons';
import { DEMO_MENU_ITEMS } from '@/lib/mock-data/menus';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { useCampusLink } from '@/lib/store/campuslink-store';
import { MealPeriod } from '@/lib/types';

const MEAL_TABS: { id: MealPeriod; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'breakfast', label: 'Breakfast', icon: Coffee },
  { id: 'lunch', label: 'Lunch', icon: Sun },
  { id: 'snacks', label: 'Snacks', icon: Utensils },
  { id: 'dinner', label: 'Dinner', icon: Moon },
];

export default function StudentHomePage() {
  const router = useRouter();
  const {
    profile,
    cart,
    orders,
    recentlyViewedIds,
    addToCart,
    startGuidedDemo,
  } = useCampusLink();

  const [searchQuery, setSearchQuery] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedMealTab, setSelectedMealTab] = useState<MealPeriod>('dinner');

  const destination = CAMPUS_DESTINATIONS.find((d) => d.id === profile.destinationId);

  const openNearbyRestaurants = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return DEMO_RESTAURANTS.filter((r) => {
      if (!r.servedDestinations.includes(profile.destinationId)) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [profile.destinationId, searchQuery]);

  const recommendedMeals = useMemo(() => {
    const openIds = new Set(
      DEMO_RESTAURANTS.filter(
        (r) => r.availabilityStatus === 'OPEN' && r.servedDestinations.includes(profile.destinationId)
      ).map((r) => r.id)
    );
    return DEMO_MENU_ITEMS.filter((m) => {
      if (!m.isAvailable || !openIds.has(m.restaurantId)) return false;
      if (!m.mealPeriods.includes(selectedMealTab)) return false;
      if (profile.dietPreference === 'veg' && !m.isVeg) return false;
      if (profile.dietPreference === 'non-veg' && m.isVeg) return false;
      if (m.price > profile.mealBudget) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return m.name.toLowerCase().includes(q) || m.cuisine.toLowerCase().includes(q);
      }
      return true;
    }).slice(0, 6);
  }, [profile, selectedMealTab, searchQuery]);

  const recentlyViewedRestaurants = useMemo(() => {
    return recentlyViewedIds
      .map((id) => DEMO_RESTAURANTS.find((r) => r.id === id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
  }, [recentlyViewedIds]);

  const handleAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q =
      aiPrompt.trim() ||
      `Find ${profile.dietPreference === 'veg' ? 'vegetarian ' : ''}dinner under Rs. ${profile.mealBudget}`;
    router.push(`/assistant?q=${encodeURIComponent(q)}`);
  };

  const handleStartGuided = () => {
    startGuidedDemo();
    router.push('/onboarding');
  };

  return (
    <div className="space-y-8">
      {!profile.onboardingCompleted && (
        <div className="rounded-2xl bg-[#FC8019]/10 border border-[#FC8019]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#FC8019] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#202124]">
                Welcome to CampusLink Demo! Complete your 30-second student profile.
              </div>
              <div className="text-xs text-zinc-600">
                Customize your Jirania campus destination, budget (₹{profile.mealBudget}) and diet
                preferences.
              </div>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-semibold hover:bg-[#e5700f] shrink-0"
          >
            Set Preferences
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Hero Section & Prominent Budget Card */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-[#202124] text-white p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FC8019]">
                <MapPin className="w-3.5 h-3.5" />
                {destination?.name ?? 'Main Campus Gate'} • Jirania Campus Demo
              </span>
              <Link
                href="/onboarding"
                className="text-xs text-zinc-300 hover:text-white underline underline-offset-2"
              >
                Edit Profile
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Hi {profile.name.split(' ')[0]}, find something delicious within your budget.
            </h1>
            <p className="text-sm text-zinc-300 max-w-xl">
              Discover OPEN demo restaurant partners serving your campus zone, compare meals under{' '}
              <span className="font-semibold text-white">₹{profile.mealBudget}</span>, and test
              proposed campus collection windows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search restaurants or dishes..."
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white text-[#202124] text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FC8019]"
              />
            </div>

            <form onSubmit={handleAiSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Bot className="w-4 h-4 text-[#FC8019] absolute left-3 top-3" />
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={`Ask AI: veg dinner under ₹${profile.mealBudget}`}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white text-sm placeholder:text-zinc-400 focus:outline-none focus:border-[#FC8019]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white text-xs font-bold shrink-0"
              >
                Ask AI
              </button>
            </form>
          </div>
        </div>

        {/* Budget & Quick Access Card */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Active Meal Budget
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                {profile.dietPreference.toUpperCase()}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#202124]">₹{profile.mealBudget}</span>
              <span className="text-xs text-zinc-500">per meal target</span>
            </div>
            <p className="text-xs text-zinc-600">
              {recommendedMeals.length} OPEN {selectedMealTab} meals currently match your budget.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/cart"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F5F5F5] hover:bg-zinc-200/70 text-xs font-semibold text-[#202124]"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#FC8019]" />
              Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </Link>
            <Link
              href="/orders"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F5F5F5] hover:bg-zinc-200/70 text-xs font-semibold text-[#202124]"
            >
              <PackageCheck className="w-3.5 h-3.5 text-[#FC8019]" />
              Orders ({orders.length})
            </Link>
          </div>

          <button
            onClick={handleStartGuided}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FC8019]/10 hover:bg-[#FC8019]/20 text-[#FC8019] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Start Guided Demo (Walkthrough)
          </button>
        </div>
      </section>

      {/* Meal Period Tabs & Recommended Meals Within Budget */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">
              Recommended Meals Under ₹{profile.mealBudget}
            </h2>
            <p className="text-xs text-zinc-500">
              Filtered for OPEN demo partners serving {destination?.name}.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#F5F5F5] p-1 rounded-xl self-start">
            {MEAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = selectedMealTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedMealTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active ? 'bg-white text-[#FC8019] shadow-xs' : 'text-zinc-600 hover:text-[#202124]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {recommendedMeals.length === 0 ? (
          <div className="rounded-2xl bg-white border border-zinc-200 p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-[#202124]">
              No {selectedMealTab} items found under ₹{profile.mealBudget}.
            </p>
            <p className="text-xs text-zinc-500">
              Try increasing your budget in Onboarding or switching meal period.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedMeals.map((item) => {
              const rest = DEMO_RESTAURANTS.find((r) => r.id === item.restaurantId)!;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-zinc-200/80 p-4 flex gap-3.5 items-center shadow-xs hover:shadow-md transition-shadow"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover bg-[#F5F5F5] shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2.5 h-2.5 rounded-xs border ${
                          item.isVeg
                            ? 'border-emerald-600 bg-emerald-500'
                            : 'border-red-600 bg-red-500'
                        }`}
                        title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                      />
                      <span className="text-[11px] font-medium text-zinc-500 truncate">
                        {rest.name}
                      </span>
                    </div>
                    <Link
                      href={`/restaurants/${rest.id}`}
                      className="block font-bold text-sm text-[#202124] hover:text-[#FC8019] truncate"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-sm text-[#202124]">₹{item.price}</span>
                      <button
                        onClick={() => addToCart(item, rest.name)}
                        className="px-3 py-1 rounded-lg bg-[#FC8019]/10 hover:bg-[#FC8019] text-[#FC8019] hover:text-white text-xs font-bold transition-colors"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Regional Food Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">
              Featured Regional &amp; Campus Categories
            </h2>
            <p className="text-xs text-zinc-500">
              Tripura &amp; Northeast-inspired options alongside everyday hostel tiffins.
            </p>
          </div>
          <Link
            href="/discover"
            className="text-xs font-semibold text-[#FC8019] hover:underline flex items-center gap-1"
          >
            Explore all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REGIONAL_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/discover?cuisine=${encodeURIComponent(cat.cuisineFilter)}`}
              className="group rounded-2xl bg-white border border-zinc-200/80 p-4 flex items-center gap-3.5 hover:border-[#FC8019]/50 hover:shadow-sm transition-all"
            >
              <img
                src={cat.image}
                alt={cat.title}
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="font-bold text-sm text-[#202124] group-hover:text-[#FC8019] truncate">
                  {cat.title}
                </div>
                <div className="text-xs text-zinc-500 line-clamp-2 mt-0.5">{cat.subtitle}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Available Campus Offers */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#202124]">Available Campus Offers (Demo Coupons)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEMO_COUPONS.slice(0, 3).map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-white border border-dashed border-[#FC8019]/50 p-3.5 flex items-start gap-3"
            >
              <div className="p-2 rounded-lg bg-[#FC8019]/10 text-[#FC8019] shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#202124]">{c.code}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 font-semibold">
                    DEMO
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#FC8019] mt-0.5">{c.title}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">{c.description}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Nearby Demo Restaurants */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">
              Nearby Demo Restaurants ({openNearbyRestaurants.length})
            </h2>
            <p className="text-xs text-zinc-500">
              All partners are fictional demo entities labelled DEMO PARTNER.
            </p>
          </div>
          <Link
            href="/discover"
            className="text-xs font-semibold text-[#FC8019] hover:underline flex items-center gap-1"
          >
            Full Discovery &amp; Filters <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {openNearbyRestaurants.slice(0, 6).map((rest) => (
            <RestaurantCard key={rest.id} restaurant={rest} />
          ))}
        </div>
      </section>

      {/* Recently Viewed Restaurants */}
      {recentlyViewedRestaurants.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-400" />
            Recently Viewed Demo Partners
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {recentlyViewedRestaurants.map((r) => (
              <Link
                key={r.id}
                href={`/restaurants/${r.id}`}
                className="shrink-0 w-56 rounded-xl bg-white border border-zinc-200 p-3 flex items-center gap-3 hover:border-[#FC8019]"
              >
                <img
                  src={r.image}
                  alt={r.name}
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#202124] truncate">{r.name}</div>
                  <div className="text-[11px] text-zinc-500 truncate">
                    {r.etaMinutes} min • ₹{r.minItemPrice}+
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
