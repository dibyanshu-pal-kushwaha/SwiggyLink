'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  CAMPUS_DESTINATIONS,
  COLLECTION_POINTS,
  COLLECTION_WINDOWS,
} from '@/lib/mock-data/analytics';
import { useCampusLink } from '@/lib/store/campuslink-store';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    profile,
    updateCartQuantity,
    removeFromCart,
    appliedCouponCode,
    applyCoupon,
    availableCoupons,
    fulfilmentType,
    setFulfilmentType,
    selectedCollectionPointId,
    setSelectedCollectionPointId,
    selectedCollectionWindowId,
    setSelectedCollectionWindowId,
    placeDemoOrder,
    pushToast,
  } = useCampusLink();

  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? '');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const deliveryFee = cart.length > 0 ? 20 : 0;
  const platformFee = cart.length > 0 ? 5 : 0;
  const tax = cart.length > 0 ? Math.round(subtotal * 0.06) : 0;

  const activeCoupon = useMemo(
    () => availableCoupons.find((c) => c.code === appliedCouponCode),
    [availableCoupons, appliedCouponCode]
  );

  const discount = useMemo(() => {
    if (!activeCoupon || subtotal < activeCoupon.minOrderValue) return 0;
    if (activeCoupon.applicableCuisines && activeCoupon.applicableCuisines.length > 0) {
      const eligible = cart.some((i) =>
        activeCoupon.applicableCuisines!.includes(i.menuItem.cuisine)
      );
      if (!eligible) return 0;
    }
    if (activeCoupon.discountType === 'flat') return activeCoupon.discountValue;
    return Math.min(
      Math.round((subtotal * activeCoupon.discountValue) / 100),
      activeCoupon.maxDiscount ?? 999
    );
  }, [activeCoupon, subtotal, cart]);

  const total = Math.max(0, subtotal + deliveryFee + platformFee + tax - discount);

  const destination = CAMPUS_DESTINATIONS.find((d) => d.id === profile.destinationId);

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    setCouponFeedback(res.message);
    if (res.ok) setCouponInput(code);
  };

  const handleCheckout = () => {
    const res = placeDemoOrder();
    if (!res.ok) {
      pushToast({
        title: 'Simulated Checkout Blocked',
        description: res.error ?? 'Check your cart and campus selection.',
        variant: 'error',
      });
      return;
    }
    router.push('/orders');
  };

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-zinc-200 p-12 text-center space-y-4 max-w-xl mx-auto">
        <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto" />
        <h1 className="text-xl font-bold text-[#202124]">Your Demo Cart is Empty</h1>
        <p className="text-sm text-zinc-500">
          Explore OPEN demo restaurants or ask the AI Meal Assistant to find a budget meal.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/discover"
            className="px-5 py-2.5 rounded-xl bg-[#FC8019] text-white text-xs font-bold"
          >
            Discover Food
          </Link>
          <Link
            href="/assistant"
            className="px-5 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700"
          >
            Ask AI Assistant
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
          Cart &amp; Simulated Checkout
        </span>
        <h1 className="text-2xl font-bold text-[#202124] mt-1">
          Review Demo Order from {cart[0].restaurantName}
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          All amounts, fees, and coupons are illustrative demo figures — no real payment or live
          Swiggy order is initiated.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Items & Fulfilment */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items Card */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-[#202124]">Selected Items ({cart.length})</h2>
            <div className="divide-y divide-zinc-100">
              {cart.map((item) => (
                <div key={item.cartItemId} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-xs border ${
                          item.menuItem.isVeg
                            ? 'border-emerald-600 bg-emerald-500'
                            : 'border-red-600 bg-red-500'
                        }`}
                      />
                      <span className="font-bold text-sm text-[#202124] truncate">
                        {item.menuItem.name}
                      </span>
                    </div>
                    {(item.selectedVariant || item.selectedAddons.length > 0) && (
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        {item.selectedVariant?.name}
                        {item.selectedAddons.length > 0 &&
                          ` • + ${item.selectedAddons.map((a) => a.name).join(', ')}`}
                      </div>
                    )}
                    <div className="text-xs font-semibold text-zinc-600 mt-1">
                      ₹{item.unitPrice} each
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center border border-zinc-200 rounded-xl bg-[#F5F5F5]">
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, -1)}
                        className="p-1.5 hover:text-[#FC8019]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, 1)}
                        className="p-1.5 hover:text-[#FC8019]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-14 text-right font-bold text-sm text-[#202124]">
                      ₹{item.unitPrice * item.quantity}
                    </div>

                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="p-1.5 text-zinc-400 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fulfilment Choice */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#FC8019]" />
                Destination: {destination?.name ?? 'Select Destination'}
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">
                PROPOSED FEATURE (SIMULATED)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfilmentType('collection')}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  fulfilmentType === 'collection'
                    ? 'border-[#FC8019] bg-[#FC8019]/5'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="text-xs font-bold text-[#202124]">
                  Campus Collection Point (Proposed)
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Scheduled batch handover at approved campus zones.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfilmentType('delivery')}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  fulfilmentType === 'delivery'
                    ? 'border-[#FC8019] bg-[#FC8019]/5'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="text-xs font-bold text-[#202124]">
                  Standard Gate Delivery (Demo)
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Simulated drop-off at {destination?.name}.
                </div>
              </button>
            </div>

            {fulfilmentType === 'collection' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 mb-1">
                    Proposed Collection Point
                  </label>
                  <select
                    value={selectedCollectionPointId}
                    onChange={(e) => setSelectedCollectionPointId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs bg-white"
                  >
                    {COLLECTION_POINTS.map((cp) => (
                      <option key={cp.id} value={cp.id}>
                        {cp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 mb-1">
                    Proposed Collection Window
                  </label>
                  <select
                    value={selectedCollectionWindowId}
                    onChange={(e) => setSelectedCollectionWindowId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs bg-white"
                  >
                    {COLLECTION_WINDOWS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.label} ({w.mealPeriod})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Coupons & Bill Summary */}
        <div className="space-y-5">
          {/* Coupons */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-3 shadow-xs">
            <h2 className="text-sm font-bold text-[#202124] flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[#FC8019]" />
              Apply Demo Coupon
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="e.g., CAMPUS15"
                className="flex-1 px-3 py-2 rounded-xl border border-zinc-200 text-xs font-mono uppercase focus:outline-none focus:border-[#FC8019]"
              />
              <button
                type="button"
                onClick={() => handleApplyCoupon(couponInput)}
                className="px-4 py-2 rounded-xl bg-[#202124] text-white text-xs font-bold hover:bg-zinc-800"
              >
                Apply
              </button>
            </div>
            {couponFeedback && (
              <p className="text-[11px] font-medium text-[#FC8019]">{couponFeedback}</p>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {availableCoupons.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleApplyCoupon(c.code)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border ${
                    appliedCouponCode === c.code
                      ? 'bg-[#FC8019]/10 border-[#FC8019] text-[#FC8019]'
                      : 'bg-[#F5F5F5] border-zinc-200 text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-[#202124]">
              Illustrative Demo Bill Summary
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Item Subtotal</span>
                <span className="font-semibold text-[#202124]">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Delivery Fee (Illustrative)</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Platform / Other Fee (Illustrative)</span>
                <span>₹{platformFee}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Illustrative Tax</span>
                <span>₹{tax}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Demo Coupon ({appliedCouponCode})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="pt-2 border-t border-zinc-200 flex justify-between text-base font-extrabold text-[#202124]">
                <span>Total (Simulated)</span>
                <span>₹{total}</span>
              </div>
              {discount > 0 && (
                <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold">
                  You save ₹{discount} with {appliedCouponCode} in this demo!
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Illustrative demo amounts only — not live Swiggy charges. Clicking below places a
                simulated local order.
              </span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 px-4 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              Place Simulated Demo Order • ₹{total}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
