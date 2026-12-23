'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  MapPin,
  Plus,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react';
import { DEMO_COUPONS } from '@/lib/mock-data/coupons';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { useCampusLink } from '@/lib/store/campuslink-store';
import { MenuAddon, MenuItem, MenuVariant } from '@/lib/types';

export default function RestaurantDetailPage() {
  const params = useParams<{ id: string }>();
  const restaurantId = params.id;

  const { provider, addToCart, markRestaurantViewed, logMcpActivity, cart } = useCampusLink();

  const restaurant = DEMO_RESTAURANTS.find((r) => r.id === restaurantId);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg'>('all');

  // Variant/addon modal state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [chosenVariant, setChosenVariant] = useState<MenuVariant | undefined>(undefined);
  const [chosenAddons, setChosenAddons] = useState<MenuAddon[]>([]);

  useEffect(() => {
    if (!restaurantId) return;
    markRestaurantViewed(restaurantId);
  }, [restaurantId, markRestaurantViewed]);

  useEffect(() => {
    let cancelled = false;
    async function loadMenu() {
      setLoading(true);
      const res = await provider.getRestaurantMenu(restaurantId);
      if (cancelled) return;
      logMcpActivity(res.activityLog);
      setMenuItems(res.data);
      setLoading(false);
    }
    loadMenu();
    return () => {
      cancelled = true;
    };
  }, [provider, restaurantId, logMcpActivity]);

  const categories = useMemo(() => {
    const set = new Set(menuItems.map((m) => m.category));
    return ['ALL', ...Array.from(set)];
  }, [menuItems]);

  const visibleItems = useMemo(() => {
    return menuItems.filter((m) => {
      if (selectedCategory !== 'ALL' && m.category !== selectedCategory) return false;
      if (vegFilter === 'veg' && !m.isVeg) return false;
      return true;
    });
  }, [menuItems, selectedCategory, vegFilter]);

  if (!restaurant) {
    return (
      <div className="rounded-2xl bg-white border border-zinc-200 p-10 text-center space-y-3">
        <h1 className="text-xl font-bold text-[#202124]">Demo Restaurant Not Found</h1>
        <p className="text-xs text-zinc-500">
          The requested demo partner does not exist in the local dataset.
        </p>
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Discover Food
        </Link>
      </div>
    );
  }

  const isOpen = restaurant.availabilityStatus === 'OPEN';

  const openCustomizeOrAdd = (item: MenuItem) => {
    if ((item.variants && item.variants.length > 0) || (item.addons && item.addons.length > 0)) {
      setCustomizingItem(item);
      setChosenVariant(item.variants?.[0]);
      setChosenAddons([]);
    } else {
      addToCart(item, restaurant.name);
    }
  };

  const confirmCustomAdd = () => {
    if (!customizingItem) return;
    addToCart(customizingItem, restaurant.name, chosenVariant, chosenAddons);
    setCustomizingItem(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-[#202124]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Discover Food
        </Link>
        {cart.length > 0 && (
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FC8019] text-white text-xs font-bold"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            View Demo Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </Link>
        )}
      </div>

      {/* Restaurant Banner */}
      <div className="rounded-2xl bg-white border border-zinc-200/80 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="h-48 md:h-auto bg-[#F5F5F5] relative">
            <img
              src={restaurant.bannerImage}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#202124]/85 text-white text-[10px] font-bold">
              DEMO PARTNER
            </span>
          </div>

          <div className="md:col-span-2 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-[#202124]">{restaurant.name}</h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                      isOpen
                        ? 'bg-emerald-100 text-emerald-800'
                        : restaurant.availabilityStatus === 'CLOSED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {restaurant.availabilityStatus}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1">{restaurant.cuisines.join(' • ')}</p>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                <span className="text-sm font-bold text-emerald-800">
                  {restaurant.rating.toFixed(1)}
                </span>
                <span className="text-xs text-emerald-700">({restaurant.ratingCount} demo)</span>
              </div>
            </div>

            <p className="text-sm text-zinc-600">{restaurant.description}</p>

            <div className="flex flex-wrap gap-4 text-xs text-zinc-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#FC8019]" />
                {restaurant.etaMinutes} mins (demo ETA)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#FC8019]" />
                {restaurant.distanceKm} km from campus
              </span>
              <span className="font-semibold text-[#202124]">
                ~₹{restaurant.priceForTwo} for two (illustrative)
              </span>
            </div>

            {/* Coupon strip */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-100">
              {DEMO_COUPONS.slice(0, 3).map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FC8019]/10 text-[#FC8019] text-xs font-semibold"
                >
                  <Tag className="w-3 h-3" />
                  {c.code}: {c.title}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isOpen && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <div className="text-xs text-red-900">
            <span className="font-bold">
              This demo restaurant is marked {restaurant.availabilityStatus}.
            </span>{' '}
            Per CampusLink rules, CLOSED or UNAVAILABLE partners cannot be added to cart.
          </div>
        </div>
      )}

      {/* Menu Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#202124] text-white'
                  : 'bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400'
              }`}
            >
              {cat === 'ALL' ? 'All Items' : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setVegFilter(vegFilter === 'veg' ? 'all' : 'veg')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              vegFilter === 'veg'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-zinc-700 border-zinc-200'
            }`}
          >
            Pure Veg Only
          </button>
        </div>
      </div>

      {/* Menu Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-zinc-200 p-8 text-center text-sm text-zinc-500">
          No menu items match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleItems.map((item) => {
            const canOrder = isOpen && item.isAvailable;
            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-white border border-zinc-200/80 p-4 flex gap-4 justify-between shadow-xs ${
                  !canOrder ? 'opacity-65' : ''
                }`}
              >
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-xs border flex items-center justify-center ${
                        item.isVeg ? 'border-emerald-600' : 'border-red-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                        }`}
                      />
                    </span>
                    {item.isPopular && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FC8019]/10 text-[#FC8019]">
                        POPULAR
                      </span>
                    )}
                    {!item.isAvailable && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                        OUT OF STOCK
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-[#202124]">{item.name}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-2">{item.description}</p>

                  <div className="pt-1 flex items-center gap-3">
                    <span className="font-bold text-sm text-[#202124]">₹{item.price}</span>
                    {item.calories && (
                      <span className="text-[11px] text-zinc-400">{item.calories} kcal</span>
                    )}
                    {(item.variants || item.addons) && (
                      <span className="text-[11px] text-[#FC8019] font-medium">Customisable</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between gap-2 shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-20 rounded-xl object-cover bg-[#F5F5F5]"
                  />
                  <button
                    disabled={!canOrder}
                    onClick={() => openCustomizeOrAdd(item)}
                    className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#FC8019] hover:bg-[#e5700f] disabled:bg-zinc-300 text-white text-xs font-bold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {canOrder ? 'Add' : 'Unavailable'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Variant & Addon Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div>
              <span className="text-[11px] font-bold text-[#FC8019] uppercase">
                Customise Demo Item
              </span>
              <h3 className="text-lg font-bold text-[#202124] mt-0.5">{customizingItem.name}</h3>
            </div>

            {customizingItem.variants && customizingItem.variants.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-zinc-700">Choose Portion / Variant</div>
                <div className="space-y-1.5">
                  {customizingItem.variants.map((v) => (
                    <label
                      key={v.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 cursor-pointer hover:bg-zinc-50"
                    >
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="radio"
                          name="variant"
                          checked={chosenVariant?.id === v.id}
                          onChange={() => setChosenVariant(v)}
                          className="accent-[#FC8019]"
                        />
                        {v.name}
                      </span>
                      <span className="text-xs font-semibold text-zinc-700">
                        {v.priceDelta > 0 ? `+₹${v.priceDelta}` : 'Included'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.addons && customizingItem.addons.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-zinc-700">Optional Add-ons (Demo)</div>
                <div className="space-y-1.5">
                  {customizingItem.addons.map((a) => {
                    const checked = chosenAddons.some((ca) => ca.id === a.id);
                    return (
                      <label
                        key={a.id}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 cursor-pointer hover:bg-zinc-50"
                      >
                        <span className="flex items-center gap-2 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setChosenAddons((prev) =>
                                checked ? prev.filter((x) => x.id !== a.id) : [...prev, a]
                              )
                            }
                            className="accent-[#FC8019]"
                          />
                          {a.name}
                        </span>
                        <span className="text-xs font-semibold text-zinc-700">+₹{a.price}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
              <button
                onClick={() => setCustomizingItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmCustomAdd}
                className="px-5 py-2 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white text-xs font-bold"
              >
                Add to Cart • ₹
                {customizingItem.price +
                  (chosenVariant?.priceDelta ?? 0) +
                  chosenAddons.reduce((s, a) => s + a.price, 0)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
