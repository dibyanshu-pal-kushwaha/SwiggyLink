'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  CAMPUS_DESTINATIONS,
  COLLECTION_POINTS,
  COLLECTION_WINDOWS,
} from '@/lib/mock-data/analytics';
import { useCampusLink } from '@/lib/store/campuslink-store';
import { OrderStatus } from '@/lib/types';

const TIMELINE_STEPS: OrderStatus[] = [
  'CONFIRMED (DEMO)',
  'PREPARING',
  'READY FOR COLLECTION',
  'COLLECTED',
];

export default function FulfilmentPage() {
  const {
    profile,
    selectedCollectionPointId,
    setSelectedCollectionPointId,
    selectedCollectionWindowId,
    setSelectedCollectionWindowId,
    orders,
    advanceOrderStatus,
    pushToast,
  } = useCampusLink();

  const destination = CAMPUS_DESTINATIONS.find((d) => d.id === profile.destinationId);
  const activePoint = COLLECTION_POINTS.find((p) => p.id === selectedCollectionPointId);
  const activeWindow = COLLECTION_WINDOWS.find((w) => w.id === selectedCollectionWindowId);
  const latestOrder = orders[0];

  const handleSaveSlot = () => {
    pushToast({
      title: 'Collection Slot Updated (Simulated)',
      description: `${activePoint?.name} • ${activeWindow?.label}`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
          Proposed Feature • Campus Fulfilment
        </span>
        <h1 className="text-2xl font-bold text-[#202124] mt-1">
          Campus Collection Points &amp; Scheduled Windows
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Designed for weather-resilient, batched hostel &amp; academic-zone handovers in Jirania.
        </p>
      </div>

      {/* Persistent Pilot Warning */}
      <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 leading-relaxed">
          <span className="font-bold">Proposed CampusLink pilot feature.</span> Collection
          locations, schedules and handovers are simulated and require campus and Swiggy approval.
          No actual Swiggy delivery partner is assigned in this prototype.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Collection Point & Window Selection */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FC8019]" />
                Select Proposed Collection Point
              </h2>
              <span className="text-xs text-zinc-500">
                Active Campus Zone: <strong>{destination?.name}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COLLECTION_POINTS.map((cp) => {
                const selected = cp.id === selectedCollectionPointId;
                return (
                  <button
                    key={cp.id}
                    type="button"
                    onClick={() => setSelectedCollectionPointId(cp.id)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-[#FC8019] bg-[#FC8019]/8 shadow-xs'
                        : 'border-zinc-200 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#202124]">{cp.name}</span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#FC8019] shrink-0" />}
                    </div>
                    <div className="text-xs text-zinc-600 mt-1">{cp.landmark}</div>
                    <div className="text-[11px] text-zinc-500 mt-2">{cp.instructions}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FC8019]" />
                Select Proposed Collection Window
              </h2>
              <button
                onClick={handleSaveSlot}
                className="px-3 py-1.5 rounded-lg bg-[#FC8019] text-white text-xs font-bold hover:bg-[#e5700f]"
              >
                Confirm Demo Slot
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COLLECTION_WINDOWS.map((win) => {
                const selected = win.id === selectedCollectionWindowId;
                return (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => setSelectedCollectionWindowId(win.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-[#202124] bg-[#202124] text-white'
                        : 'border-zinc-200 hover:border-zinc-300 bg-white text-[#202124]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{win.label}</span>
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          selected ? 'bg-[#FC8019] text-white' : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {win.mealPeriod}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] mt-1 ${
                        selected ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {win.capacityLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order-Ready Notification & Simulated Timeline */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Bell className="w-4 h-4" />
              Simulated Order-Ready Status
            </div>

            {latestOrder ? (
              <>
                <div className="p-3.5 rounded-xl bg-[#F5F5F5] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#202124]">
                      {latestOrder.id}
                    </span>
                    <span className="text-[11px] font-bold text-[#FC8019]">
                      {latestOrder.status}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-600">
                    {latestOrder.restaurantName} • ₹{latestOrder.total}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {latestOrder.collectionPointName ?? activePoint?.name} •{' '}
                    {latestOrder.collectionWindowLabel ?? activeWindow?.label}
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-3 pt-1">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const currentIdx = TIMELINE_STEPS.indexOf(latestOrder.status);
                    const done = idx <= currentIdx;
                    return (
                      <div key={step} className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-100 text-zinc-400 border border-zinc-200'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div className="text-xs font-semibold text-[#202124]">{step}</div>
                      </div>
                    );
                  })}
                </div>

                {latestOrder.status !== 'COLLECTED' && (
                  <button
                    onClick={() => advanceOrderStatus(latestOrder.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#202124] hover:bg-zinc-800 text-white text-xs font-bold"
                  >
                    Simulate Next Fulfilment Stage
                  </button>
                )}
              </>
            ) : (
              <p className="text-xs text-zinc-500">No simulated orders yet.</p>
            )}

            <div className="pt-2 border-t border-zinc-100 text-[11px] text-zinc-500 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>
                Pickup instructions: {activePoint?.instructions ?? 'Present Demo Order ID.'}
              </span>
            </div>

            <Link
              href="/orders"
              className="block text-center py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <PackageCheck className="w-3.5 h-3.5 inline mr-1.5" />
              View All Demo Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
