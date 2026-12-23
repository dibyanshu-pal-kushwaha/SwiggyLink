'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, IndianRupee, ShoppingBag, Store, Users } from 'lucide-react';
import { CAMPUS_DESTINATIONS } from '@/lib/mock-data/analytics';
import { DEMO_MENU_ITEMS } from '@/lib/mock-data/menus';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { useCampusLink } from '@/lib/store/campuslink-store';

const CHART_COLORS = ['#FC8019', '#202124', '#16A34A', '#2563EB', '#D97706', '#7C3AED'];

export default function OperationsDashboardPage() {
  const { orders } = useCampusLink();
  const [destinationFilter, setDestinationFilter] = useState<string>('ALL');
  const [timeRange, setTimeRange] = useState<'all' | 'recent'>('all');

  const filteredOrders = useMemo(() => {
    let list = [...orders];
    if (destinationFilter !== 'ALL') {
      list = list.filter((o) => o.destinationId === destinationFilter);
    }
    if (timeRange === 'recent') {
      list = list.slice(0, 12);
    }
    return list;
  }, [orders, destinationFilter, timeRange]);

  const kpis = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const uniqueUsers = new Set(filteredOrders.map((o) => o.studentName)).size;
    const openRestaurants = DEMO_RESTAURANTS.filter((r) => r.availabilityStatus === 'OPEN').length;
    const totalRevenue = filteredOrders.reduce((s, o) => s + o.total, 0);
    const aov = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    return { totalOrders, uniqueUsers, openRestaurants, aov };
  }, [filteredOrders]);

  const dailyTrendData = useMemo(() => {
    const map = new Map<string, { date: string; orders: number; gmv: number }>();
    for (const o of [...filteredOrders].reverse()) {
      const dateKey = o.createdAt.slice(5, 10);
      const cur = map.get(dateKey) ?? { date: dateKey, orders: 0, gmv: 0 };
      cur.orders += 1;
      cur.gmv += o.total;
      map.set(dateKey, cur);
    }
    return Array.from(map.values());
  }, [filteredOrders]);

  const mealPeriodData = useMemo(() => {
    const counts: Record<string, number> = {
      breakfast: 0,
      lunch: 0,
      snacks: 0,
      dinner: 0,
    };
    for (const o of filteredOrders) {
      counts[o.mealPeriod] = (counts[o.mealPeriod] ?? 0) + 1;
    }
    return Object.entries(counts).map(([meal, count]) => ({
      meal: meal.charAt(0).toUpperCase() + meal.slice(1),
      orders: count,
    }));
  }, [filteredOrders]);

  const cuisineData = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of filteredOrders) {
      map.set(o.cuisine, (map.get(o.cuisine) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  const budgetData = useMemo(() => {
    const buckets = [
      { label: '≤ ₹120', count: 0 },
      { label: '₹121–₹160', count: 0 },
      { label: '> ₹160', count: 0 },
    ];
    for (const o of filteredOrders) {
      if (o.total <= 120) buckets[0].count += 1;
      else if (o.total <= 160) buckets[1].count += 1;
      else buckets[2].count += 1;
    }
    return buckets;
  }, [filteredOrders]);

  const restaurantOverview = useMemo(() => {
    return DEMO_RESTAURANTS.map((r) => {
      const restOrders = filteredOrders.filter((o) => o.restaurantId === r.id);
      const listedItems = DEMO_MENU_ITEMS.filter((m) => m.restaurantId === r.id).length;
      const revenue = restOrders.reduce((s, o) => s + o.total, 0);
      return {
        id: r.id,
        name: r.name,
        listedItems,
        ordersReceived: restOrders.length,
        availability: r.availabilityStatus,
        revenue,
      };
    });
  }, [filteredOrders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Simulated Analytics • Campus Operations
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            Campus Operations Dashboard (Demo Data)
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            All metrics are computed dynamically from seeded + live-session demo orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by campus destination"
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
          >
            <option value="ALL">All Campus Destinations</option>
            {CAMPUS_DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Time range"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as 'all' | 'recent')}
            className="px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold"
          >
            <option value="all">All Demo History</option>
            <option value="recent">Latest 12 Demo Orders</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Demo Orders',
            value: kpis.totalOrders,
            sub: 'Seeded + session orders',
            icon: ShoppingBag,
          },
          {
            label: 'Active Demo Users',
            value: kpis.uniqueUsers,
            sub: 'Distinct student profiles',
            icon: Users,
          },
          {
            label: 'Open Demo Partners',
            value: `${kpis.openRestaurants}/${DEMO_RESTAURANTS.length}`,
            sub: 'Currently accepting demo orders',
            icon: Store,
          },
          {
            label: 'Avg Demo Order Value',
            value: `₹${kpis.aov}`,
            sub: 'Illustrative demo average',
            icon: IndianRupee,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                <span>{card.label}</span>
                <Icon className="w-4 h-4 text-[#FC8019]" />
              </div>
              <div className="text-2xl font-extrabold text-[#202124]">{card.value}</div>
              <div className="text-[11px] text-zinc-400">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart: Daily Order Trend */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#FC8019]" />
            Daily Demo Order Trend
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#FC8019"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FC8019' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Demand by Meal Period */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] mb-4">Demand by Meal Period (Demo)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mealPeriodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="meal" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#202124" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Cuisine Distribution */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] mb-4">Cuisine Distribution (Demo)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cuisineData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {cuisineData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Budget Categories */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] mb-4">
            Order Budget Distribution (Demo)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#FC8019" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Simulated Restaurant Partner Overview Table */}
      <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs overflow-x-auto">
        <h2 className="text-sm font-bold text-[#202124] mb-3">
          Simulated Restaurant-Partner Overview
        </h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-500">
              <th className="py-2.5 pr-4 font-semibold">Demo Partner</th>
              <th className="py-2.5 px-4 font-semibold">Listed Items</th>
              <th className="py-2.5 px-4 font-semibold">Demo Orders</th>
              <th className="py-2.5 px-4 font-semibold">Availability</th>
              <th className="py-2.5 pl-4 font-semibold text-right">Sample Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {restaurantOverview.map((r) => (
              <tr key={r.id} className="hover:bg-zinc-50">
                <td className="py-2.5 pr-4 font-semibold text-[#202124]">{r.name}</td>
                <td className="py-2.5 px-4 text-zinc-600">{r.listedItems}</td>
                <td className="py-2.5 px-4 text-zinc-600">{r.ordersReceived}</td>
                <td className="py-2.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.availability === 'OPEN'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.availability === 'CLOSED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {r.availability}
                  </span>
                </td>
                <td className="py-2.5 pl-4 text-right font-bold text-[#202124]">
                  ₹{r.revenue.toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
