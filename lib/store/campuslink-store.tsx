'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  CAMPUS_DESTINATIONS,
  COLLECTION_POINTS,
  COLLECTION_WINDOWS,
} from '@/lib/mock-data/analytics';
import { DEMO_COUPONS } from '@/lib/mock-data/coupons';
import { SEED_DEMO_ORDERS } from '@/lib/mock-data/orders';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { DEFAULT_BUSINESS_ASSUMPTIONS } from '@/lib/logic/business-calculator';
import { FoodProvider } from '@/lib/providers/food-provider';
import { MockFoodProvider } from '@/lib/providers/mock-food-provider';
import { LiveSwiggyFoodProvider } from '@/lib/providers/swiggy-food-provider';
import {
  BusinessAssumptions,
  CartItem,
  Coupon,
  DemoOrder,
  FulfilmentType,
  McpActivityLog,
  MenuAddon,
  MenuItem,
  MenuVariant,
  OrderStatus,
  ResearchNotes,
  StudentProfile,
} from '@/lib/types';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface CampusLinkContextValue {
  hydrated: boolean;
  provider: FoodProvider;
  mcpMode: 'mock' | 'live';
  setMcpMode: (mode: 'mock' | 'live') => void;
  mcpLogs: McpActivityLog[];
  logMcpActivity: (log: McpActivityLog) => void;

  profile: StudentProfile;
  updateProfile: (patch: Partial<StudentProfile>) => void;

  cart: CartItem[];
  addToCart: (
    item: MenuItem,
    restaurantName: string,
    variant?: MenuVariant,
    addons?: MenuAddon[]
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  appliedCouponCode: string | null;
  applyCoupon: (code: string | null) => { ok: boolean; message: string };
  availableCoupons: Coupon[];

  fulfilmentType: FulfilmentType;
  setFulfilmentType: (t: FulfilmentType) => void;
  selectedCollectionPointId: string;
  setSelectedCollectionPointId: (id: string) => void;
  selectedCollectionWindowId: string;
  setSelectedCollectionWindowId: (id: string) => void;

  orders: DemoOrder[];
  placeDemoOrder: () => { ok: boolean; order?: DemoOrder; error?: string };
  advanceOrderStatus: (orderId: string) => void;

  recentlyViewedIds: string[];
  markRestaurantViewed: (restaurantId: string) => void;

  assumptions: BusinessAssumptions;
  updateAssumptions: (patch: Partial<BusinessAssumptions>) => void;
  resetAssumptions: () => void;

  researchNotes: ResearchNotes;
  updateResearchNotes: (patch: Partial<ResearchNotes>) => void;

  guidedDemoActive: boolean;
  guidedStepIndex: number;
  startGuidedDemo: () => void;
  setGuidedStepIndex: (idx: number) => void;
  stopGuidedDemo: () => void;

  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Aarav Das',
  campusId: 'campus-jirania-demo',
  destinationId: 'dest-hostel-a',
  hostelZone: 'Hostel Zone A',
  mealBudget: 150,
  dietPreference: 'veg',
  cuisinePreferences: ['Regional Tripura', 'Northeast Indian', 'Homestyle Tiffin'],
  onboardingCompleted: false,
};

const DEFAULT_RESEARCH_NOTES: ResearchNotes = {
  studentsSurveyed: '',
  affordabilityConcernPct: '',
  deliveryAvailabilityConcernPct: '',
  deliveryTimeConcernPct: '',
  restaurantInterviews: '',
  topReportedProblem: '',
};

const STORAGE_KEY = 'swiggy_campuslink_demo_state_v1';

const CampusLinkContext = createContext<CampusLinkContextValue | null>(null);

export function CampusLinkProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [mcpMode, setMcpMode] = useState<'mock' | 'live'>('mock');
  const [mcpLogs, setMcpLogs] = useState<McpActivityLog[]>([]);
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>('CAMPUS15');
  const [fulfilmentType, setFulfilmentType] = useState<FulfilmentType>('collection');
  const [selectedCollectionPointId, setSelectedCollectionPointId] = useState<string>('cp-hostel-a');
  const [selectedCollectionWindowId, setSelectedCollectionWindowId] =
    useState<string>('win-dinner-1');
  const [orders, setOrders] = useState<DemoOrder[]>(SEED_DEMO_ORDERS);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([
    'rest-tripura-thali',
    'rest-hillside',
    'rest-northeast-flavours',
  ]);
  const [assumptions, setAssumptions] = useState<BusinessAssumptions>(
    DEFAULT_BUSINESS_ASSUMPTIONS
  );
  const [researchNotes, setResearchNotes] = useState<ResearchNotes>(DEFAULT_RESEARCH_NOTES);
  const [guidedDemoActive, setGuidedDemoActive] = useState(false);
  const [guidedStepIndex, setGuidedStepIndex] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const mockProvider = useMemo(() => new MockFoodProvider(), []);
  const liveProvider = useMemo(() => new LiveSwiggyFoodProvider(), []);
  const provider = mcpMode === 'live' ? liveProvider : mockProvider;

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logMcpActivity = useCallback((log: McpActivityLog) => {
    setMcpLogs((prev) => [log, ...prev].slice(0, 40));
  }, []);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) setProfile(parsed.profile);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (parsed.appliedCouponCode !== undefined)
          setAppliedCouponCode(parsed.appliedCouponCode);
        if (parsed.fulfilmentType) setFulfilmentType(parsed.fulfilmentType);
        if (parsed.selectedCollectionPointId)
          setSelectedCollectionPointId(parsed.selectedCollectionPointId);
        if (parsed.selectedCollectionWindowId)
          setSelectedCollectionWindowId(parsed.selectedCollectionWindowId);
        if (Array.isArray(parsed.orders) && parsed.orders.length > 0) setOrders(parsed.orders);
        if (Array.isArray(parsed.recentlyViewedIds))
          setRecentlyViewedIds(parsed.recentlyViewedIds);
        if (parsed.assumptions) setAssumptions(parsed.assumptions);
        if (parsed.researchNotes) setResearchNotes(parsed.researchNotes);
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          cart,
          appliedCouponCode,
          fulfilmentType,
          selectedCollectionPointId,
          selectedCollectionWindowId,
          orders,
          recentlyViewedIds,
          assumptions,
          researchNotes,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    profile,
    cart,
    appliedCouponCode,
    fulfilmentType,
    selectedCollectionPointId,
    selectedCollectionWindowId,
    orders,
    recentlyViewedIds,
    assumptions,
    researchNotes,
  ]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.destinationId) {
        const matchedCp = COLLECTION_POINTS.find((cp) => cp.destinationId === patch.destinationId);
        if (matchedCp) {
          setSelectedCollectionPointId(matchedCp.id);
        }
      }
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      restaurantName: string,
      variant?: MenuVariant,
      addons: MenuAddon[] = []
    ) => {
      if (!item.isAvailable) {
        pushToast({
          title: 'Item currently unavailable',
          description: `${item.name} is marked out of stock in demo data.`,
          variant: 'warning',
        });
        return;
      }
      const rest = DEMO_RESTAURANTS.find((r) => r.id === item.restaurantId);
      if (rest && rest.availabilityStatus !== 'OPEN') {
        pushToast({
          title: `Restaurant is ${rest.availabilityStatus}`,
          description: 'Only OPEN demo partners can accept simulated orders.',
          variant: 'error',
        });
        return;
      }

      const addonSum = addons.reduce((s, a) => s + a.price, 0);
      const unitPrice = item.price + (variant?.priceDelta ?? 0) + addonSum;
      const addonKey = addons.map((a) => a.id).sort().join(',');
      const cartItemId = `${item.id}__${variant?.id ?? 'base'}__${addonKey}`;

      setCart((prev) => {
        // If cart has items from another restaurant, replace cleanly or notify
        const hasDifferentRest =
          prev.length > 0 && prev.some((c) => c.restaurantId !== item.restaurantId);
        const baseList = hasDifferentRest ? [] : prev;
        if (hasDifferentRest) {
          pushToast({
            title: 'Switched restaurant cart',
            description: `Started a fresh demo cart for ${restaurantName}.`,
            variant: 'info',
          });
        }

        const existing = baseList.find((c) => c.cartItemId === cartItemId);
        if (existing) {
          return baseList.map((c) =>
            c.cartItemId === cartItemId ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [
          ...baseList,
          {
            cartItemId,
            menuItem: item,
            restaurantId: item.restaurantId,
            restaurantName,
            quantity: 1,
            selectedVariant: variant,
            selectedAddons: addons,
            unitPrice,
          },
        ];
      });

      pushToast({
        title: 'Added to Demo Cart',
        description: `${item.name} (₹${unitPrice}) added.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.cartItemId === cartItemId ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const applyCoupon = useCallback(
    (code: string | null) => {
      if (!code) {
        setAppliedCouponCode(null);
        return { ok: true, message: 'Coupon removed.' };
      }
      const normalized = code.trim().toUpperCase();
      const coupon = DEMO_COUPONS.find((c) => c.code === normalized);
      if (!coupon) {
        return { ok: false, message: `Demo coupon "${normalized}" not found.` };
      }
      const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      if (subtotal < coupon.minOrderValue) {
        return {
          ok: false,
          message: `${coupon.code} requires a minimum order of ₹${coupon.minOrderValue}.`,
        };
      }
      if (coupon.applicableCuisines && coupon.applicableCuisines.length > 0) {
        const matches = cart.some((i) =>
          coupon.applicableCuisines!.includes(i.menuItem.cuisine)
        );
        if (!matches) {
          return {
            ok: false,
            message: `${coupon.code} applies only to ${coupon.applicableCuisines.join(' / ')} items.`,
          };
        }
      }
      setAppliedCouponCode(coupon.code);
      return { ok: true, message: `Applied ${coupon.code}: ${coupon.title}` };
    },
    [cart]
  );

  const placeDemoOrder = useCallback(() => {
    if (cart.length === 0) {
      return { ok: false, error: 'Your demo cart is empty.' };
    }
    if (!profile.destinationId) {
      return { ok: false, error: 'Please select a campus destination first.' };
    }
    if (fulfilmentType === 'collection' && (!selectedCollectionPointId || !selectedCollectionWindowId)) {
      return { ok: false, error: 'Please select a proposed collection point and time window.' };
    }

    const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const deliveryFee = 20;
    const platformFee = 5;
    const tax = Math.round(subtotal * 0.06);

    let discount = 0;
    const coupon = DEMO_COUPONS.find((c) => c.code === appliedCouponCode);
    if (coupon && subtotal >= coupon.minOrderValue) {
      if (coupon.discountType === 'flat') {
        discount = coupon.discountValue;
      } else {
        discount = Math.min(
          Math.round((subtotal * coupon.discountValue) / 100),
          coupon.maxDiscount ?? 999
        );
      }
    }

    const total = Math.max(0, subtotal + deliveryFee + platformFee + tax - discount);
    const dest = CAMPUS_DESTINATIONS.find((d) => d.id === profile.destinationId);
    const cp = COLLECTION_POINTS.find((c) => c.id === selectedCollectionPointId);
    const win = COLLECTION_WINDOWS.find((w) => w.id === selectedCollectionWindowId);

    const newOrder: DemoOrder = {
      id: `CL-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      studentName: profile.name || 'Demo Student',
      destinationId: profile.destinationId,
      destinationName: dest?.name ?? 'Main Campus Gate',
      restaurantId: cart[0].restaurantId,
      restaurantName: cart[0].restaurantName,
      items: cart.map((c) => ({
        name: c.menuItem.name,
        quantity: c.quantity,
        unitPrice: c.unitPrice,
        isVeg: c.menuItem.isVeg,
      })),
      subtotal,
      deliveryFee,
      platformFee,
      tax,
      discount,
      couponCode: discount > 0 ? coupon?.code : undefined,
      total,
      fulfilmentType,
      collectionPointId: fulfilmentType === 'collection' ? cp?.id : undefined,
      collectionPointName: fulfilmentType === 'collection' ? cp?.name : undefined,
      collectionWindowId: fulfilmentType === 'collection' ? win?.id : undefined,
      collectionWindowLabel: fulfilmentType === 'collection' ? win?.label : undefined,
      mealPeriod: cart[0].menuItem.mealPeriods[0] ?? 'dinner',
      cuisine: cart[0].menuItem.cuisine,
      status: 'CONFIRMED (DEMO)',
      isSimulated: true,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    pushToast({
      title: 'Simulated Order Confirmed',
      description: `Demo Order ${newOrder.id} placed for ${newOrder.destinationName}.`,
      variant: 'success',
    });
    return { ok: true, order: newOrder };
  }, [
    cart,
    profile,
    fulfilmentType,
    selectedCollectionPointId,
    selectedCollectionWindowId,
    appliedCouponCode,
    pushToast,
  ]);

  const advanceOrderStatus = useCallback((orderId: string) => {
    const sequence: OrderStatus[] = [
      'CONFIRMED (DEMO)',
      'PREPARING',
      'READY FOR COLLECTION',
      'COLLECTED',
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = sequence.indexOf(o.status);
        const nextStatus = sequence[Math.min(sequence.length - 1, idx + 1)];
        return { ...o, status: nextStatus };
      })
    );
  }, []);

  const markRestaurantViewed = useCallback((restaurantId: string) => {
    setRecentlyViewedIds((prev) => [restaurantId, ...prev.filter((id) => id !== restaurantId)].slice(0, 6));
  }, []);

  const updateAssumptions = useCallback((patch: Partial<BusinessAssumptions>) => {
    setAssumptions((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAssumptions = useCallback(() => {
    setAssumptions(DEFAULT_BUSINESS_ASSUMPTIONS);
  }, []);

  const updateResearchNotes = useCallback((patch: Partial<ResearchNotes>) => {
    setResearchNotes((prev) => ({ ...prev, ...patch }));
  }, []);

  const startGuidedDemo = useCallback(() => {
    setGuidedDemoActive(true);
    setGuidedStepIndex(0);
  }, []);

  const stopGuidedDemo = useCallback(() => {
    setGuidedDemoActive(false);
  }, []);

  const value: CampusLinkContextValue = {
    hydrated,
    provider,
    mcpMode,
    setMcpMode,
    mcpLogs,
    logMcpActivity,
    profile,
    updateProfile,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    appliedCouponCode,
    applyCoupon,
    availableCoupons: DEMO_COUPONS,
    fulfilmentType,
    setFulfilmentType,
    selectedCollectionPointId,
    setSelectedCollectionPointId,
    selectedCollectionWindowId,
    setSelectedCollectionWindowId,
    orders,
    placeDemoOrder,
    advanceOrderStatus,
    recentlyViewedIds,
    markRestaurantViewed,
    assumptions,
    updateAssumptions,
    resetAssumptions,
    researchNotes,
    updateResearchNotes,
    guidedDemoActive,
    guidedStepIndex,
    startGuidedDemo,
    setGuidedStepIndex,
    stopGuidedDemo,
    toasts,
    pushToast,
    dismissToast,
  };

  return <CampusLinkContext.Provider value={value}>{children}</CampusLinkContext.Provider>;
}

export function useCampusLink() {
  const ctx = useContext(CampusLinkContext);
  if (!ctx) {
    throw new Error('useCampusLink must be used inside CampusLinkProvider');
  }
  return ctx;
}
