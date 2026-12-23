'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, PackageCheck, RefreshCw } from 'lucide-react';
import { useCampusLink } from '@/lib/store/campuslink-store';

export default function OrdersPage() {
  const { orders, advanceOrderStatus } = useCampusLink();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Simulated Order Tracking
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            My Demo Orders ({orders.length})
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            All orders are locally simulated prototype records. Advance any active order to test the
            fulfilment lifecycle.
          </p>
        </div>
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FC8019] text-white text-xs font-bold self-start"
        >
          Order More (Demo)
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono text-xs font-bold text-[#202124] bg-[#F5F5F5] px-2.5 py-1 rounded-lg">
                  {order.id}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    order.status === 'COLLECTED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : order.status === 'READY FOR COLLECTION'
                      ? 'bg-[#FC8019]/15 text-[#FC8019]'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {order.status}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {new Date(order.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="text-base font-bold text-[#202124]">{order.restaurantName}</div>

              <div className="text-xs text-zinc-600">
                {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
              </div>

              <div className="flex flex-wrap gap-4 text-[11px] text-zinc-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FC8019]" />
                  {order.collectionPointName ?? order.destinationName}
                </span>
                {order.collectionWindowLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
                    {order.collectionWindowLabel}
                  </span>
                )}
                {order.couponCode && (
                  <span className="text-emerald-700 font-semibold">
                    Saved ₹{order.discount} ({order.couponCode})
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100">
              <div className="text-right">
                <div className="text-[11px] text-zinc-500">Simulated Total</div>
                <div className="text-lg font-extrabold text-[#202124]">₹{order.total}</div>
              </div>

              {order.status !== 'COLLECTED' ? (
                <button
                  onClick={() => advanceOrderStatus(order.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#202124] hover:bg-zinc-800 text-white text-xs font-bold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Advance Stage
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <PackageCheck className="w-4 h-4" />
                  Done
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
