'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Compass,
  Home,
  MapPin,
  Menu,
  PackageCheck,
  PlayCircle,
  ShoppingBag,
  Sparkles,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { CAMPUS_DESTINATIONS } from '@/lib/mock-data/analytics';
import { useCampusLink } from '@/lib/store/campuslink-store';

const NAV_ITEMS = [
  { href: '/', label: 'Student Home', icon: Home },
  { href: '/discover', label: 'Discover Food', icon: Store },
  { href: '/assistant', label: 'AI Meal Assistant', icon: Bot },
  { href: '/cart', label: 'My Cart', icon: ShoppingBag, badgeKey: 'cart' as const },
  { href: '/fulfilment', label: 'Campus Fulfilment', icon: MapPin },
  { href: '/orders', label: 'My Orders', icon: PackageCheck, badgeKey: 'orders' as const },
  { href: '/operations', label: 'Campus Operations', icon: BarChart3 },
  { href: '/calculator', label: 'Business Impact', icon: Calculator },
  { href: '/walkthrough', label: 'Demo Walkthrough', icon: Compass },
];

export const GUIDED_STEPS = [
  {
    title: '1. Select Campus & Destination',
    description: 'Student selects Hostel Zone A & sets ₹150 veg meal budget.',
    route: '/onboarding',
  },
  {
    title: '2. Ask AI Meal Assistant',
    description: 'Request "Find vegetarian dinner under Rs. 150" via deterministic intent parser.',
    route: '/assistant',
  },
  {
    title: '3. Discover OPEN Demo Partners',
    description: 'Only OPEN restaurants serving the campus destination are recommended.',
    route: '/discover',
  },
  {
    title: '4. Inspect Menu & Add Meal',
    description: 'View Tripura Thali House menu, select thali & add to demo cart.',
    route: '/restaurants/rest-tripura-thali',
  },
  {
    title: '5. Apply Demo Coupon & Review Bill',
    description: 'Apply CAMPUS15 (₹15 off) and inspect transparent illustrative bill.',
    route: '/cart',
  },
  {
    title: '6. Choose Proposed Collection Slot',
    description: 'Select proposed Hostel Zone A Pickup & 7:30 PM–7:45 PM window.',
    route: '/fulfilment',
  },
  {
    title: '7. Track & View Ops Impact',
    description: 'Simulated order appears in My Orders and Operations Dashboard.',
    route: '/operations',
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    profile,
    updateProfile,
    cart,
    orders,
    mcpMode,
    guidedDemoActive,
    guidedStepIndex,
    setGuidedStepIndex,
    stopGuidedDemo,
    toasts,
    dismissToast,
  } = useCampusLink();

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'COLLECTED').length;

  const handleGuidedNext = () => {
    const nextIdx = guidedStepIndex + 1;
    if (nextIdx >= GUIDED_STEPS.length) {
      stopGuidedDemo();
      return;
    }
    setGuidedStepIndex(nextIdx);
    router.push(GUIDED_STEPS[nextIdx].route);
  };

  const handleGuidedPrev = () => {
    const prevIdx = Math.max(0, guidedStepIndex - 1);
    setGuidedStepIndex(prevIdx);
    router.push(GUIDED_STEPS[prevIdx].route);
  };

  return (
    <div className="min-h-screen flex bg-[#FFFDFB] text-[#202124]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-zinc-200/80 z-30">
        <div className="px-5 py-5 border-b border-zinc-100">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#FC8019] flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <div className="font-bold text-[15px] tracking-tight text-[#202124] leading-tight">
                SWIGGY <span className="text-[#FC8019]">CAMPUSLINK</span>
              </div>
              <div className="text-[11px] text-zinc-500">Jirania Campus Prototype</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            const badge =
              item.badgeKey === 'cart'
                ? cartCount
                : item.badgeKey === 'orders'
                ? activeOrdersCount
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FC8019]/10 text-[#FC8019]'
                    : 'text-zinc-600 hover:bg-[#F5F5F5] hover:text-[#202124]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#FC8019]' : 'text-zinc-500'}`} />
                  {item.label}
                </span>
                {badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#FC8019] text-white">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-100 space-y-3">
          <Link
            href="/onboarding"
            className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F5F5F5] hover:bg-zinc-200/70 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#202124] text-white flex items-center justify-center text-xs font-bold shrink-0">
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#202124] truncate">{profile.name}</div>
              <div className="text-[11px] text-zinc-500 truncate">
                Budget ₹{profile.mealBudget} • {profile.dietPreference}
              </div>
            </div>
            <UserCheck className="w-4 h-4 text-zinc-400 shrink-0" />
          </Link>

          <div className="text-[11px] text-zinc-400 text-center leading-tight">
            CampusLink — Student concept prototype | Demo environment
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="px-4 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="font-bold text-sm">
                SWIGGY <span className="text-[#FC8019]">CAMPUSLINK</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-[#FC8019]/10 text-[#FC8019]'
                        : 'text-zinc-700 hover:bg-[#F5F5F5]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/onboarding"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:bg-[#F5F5F5]"
              >
                <UserCheck className="w-4 h-4" />
                Edit Student Profile
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-zinc-200/80 px-4 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-zinc-200 hover:bg-zinc-50"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Campus Destination Selector */}
              <div className="flex items-center gap-2 bg-[#F5F5F5] px-3 py-1.5 rounded-xl border border-zinc-200/70">
                <MapPin className="w-4 h-4 text-[#FC8019] shrink-0" />
                <select
                  aria-label="Campus destination"
                  value={profile.destinationId}
                  onChange={(e) => updateProfile({ destinationId: e.target.value })}
                  className="bg-transparent text-xs sm:text-sm font-semibold text-[#202124] focus:outline-none cursor-pointer pr-1"
                >
                  {CAMPUS_DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (Demo)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mode Indicator */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  mcpMode === 'live'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
                title="Simulated demo environment using local mock data"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    mcpMode === 'live' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                {mcpMode === 'live' ? 'LIVE MCP (UNCONFIGURED)' : 'DEMO • SIMULATED'}
              </span>

              <Link
                href="/walkthrough"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#202124] text-white hover:bg-zinc-800 transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#FC8019]" />
                Walkthrough
              </Link>

              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FC8019] text-white hover:bg-[#e5700f] transition-colors shadow-xs"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Cart ({cartCount})</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Guided Demo Floating Banner */}
        {guidedDemoActive && (
          <div className="bg-[#202124] text-white px-4 lg:px-8 py-3 border-b border-zinc-800">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#FC8019] shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <span className="text-xs font-bold text-[#FC8019] uppercase tracking-wider mr-2">
                    Guided Demo ({guidedStepIndex + 1}/{GUIDED_STEPS.length})
                  </span>
                  <span className="text-xs sm:text-sm font-medium">
                    {GUIDED_STEPS[guidedStepIndex]?.title}:{' '}
                    <span className="text-zinc-300">
                      {GUIDED_STEPS[guidedStepIndex]?.description}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleGuidedPrev}
                  disabled={guidedStepIndex === 0}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  onClick={handleGuidedNext}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[#FC8019] hover:bg-[#e5700f] text-white"
                >
                  {guidedStepIndex === GUIDED_STEPS.length - 1 ? 'Finish Demo' : 'Next Step'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={stopGuidedDemo}
                  className="px-2 py-1 rounded-lg text-xs text-zinc-400 hover:text-white"
                >
                  Exit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl w-full mx-auto">{children}</main>

        {/* Footer */}
        <footer className="border-t border-zinc-200/80 bg-white px-4 lg:px-8 py-4 mt-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <div>CampusLink — Student concept prototype | Demo environment</div>
            <div>
              Not an officially endorsed Swiggy product • All restaurants, prices &amp; slots are
              simulated demo data
            </div>
          </div>
        </footer>
      </div>

      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-xl bg-[#202124] text-white shadow-lg border border-zinc-700"
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                t.variant === 'error'
                  ? 'text-red-400'
                  : t.variant === 'warning'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold">{t.title}</div>
              {t.description && <div className="text-[11px] text-zinc-300 mt-0.5">{t.description}</div>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-zinc-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
