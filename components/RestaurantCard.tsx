'use client';

import Link from 'next/link';
import { Clock, MapPin, Star, Tag } from 'lucide-react';
import { Restaurant } from '@/lib/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  reason?: string;
}

export function RestaurantCard({ restaurant, reason }: RestaurantCardProps) {
  const isOpen = restaurant.availabilityStatus === 'OPEN';

  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      className={`group flex flex-col rounded-2xl bg-white border border-zinc-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all ${
        !isOpen ? 'opacity-75 grayscale-[30%]' : ''
      }`}
    >
      <div className="relative h-40 bg-[#F5F5F5] overflow-hidden">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-md bg-[#202124]/85 text-white text-[10px] font-bold tracking-wide">
            DEMO PARTNER
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5">
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
              restaurant.availabilityStatus === 'OPEN'
                ? 'bg-emerald-600 text-white'
                : restaurant.availabilityStatus === 'CLOSED'
                ? 'bg-red-600 text-white'
                : 'bg-zinc-700 text-white'
            }`}
          >
            {restaurant.availabilityStatus}
          </span>
        </div>
        {restaurant.offers[0] && (
          <div className="absolute bottom-2 left-2.5 right-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/95 text-[#FC8019] text-[11px] font-semibold shadow-xs">
              <Tag className="w-3 h-3 shrink-0" />
              <span className="truncate">{restaurant.offers[0]}</span>
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-[15px] text-[#202124] group-hover:text-[#FC8019] transition-colors truncate">
              {restaurant.name}
            </h3>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
              <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>

          <p className="text-xs text-zinc-500 mt-0.5 truncate">
            {restaurant.cuisines.join(' • ')}
          </p>
        </div>

        {reason && (
          <div className="px-2.5 py-1.5 rounded-lg bg-[#FC8019]/8 border border-[#FC8019]/20 text-[11px] text-[#202124] font-medium">
            {reason}
          </div>
        )}

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            {restaurant.etaMinutes} min (demo)
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-zinc-400" />
            {restaurant.distanceKm} km
          </span>
          <span className="font-semibold text-[#202124]">From ₹{restaurant.minItemPrice}</span>
        </div>
      </div>
    </Link>
  );
}
