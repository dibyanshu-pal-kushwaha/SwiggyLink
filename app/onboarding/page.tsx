'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, MapPin, ShieldCheck, Sparkles, User, Wallet } from 'lucide-react';
import {
  CAMPUS_DESTINATIONS,
  CAMPUS_GEOGRAPHY,
  CUISINE_OPTIONS,
} from '@/lib/mock-data/analytics';
import { useCampusLink } from '@/lib/store/campuslink-store';
import { DietPreference } from '@/lib/types';

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, updateProfile, pushToast } = useCampusLink();

  const [name, setName] = useState(profile.name);
  const [destinationId, setDestinationId] = useState(profile.destinationId);
  const [hostelZone, setHostelZone] = useState(profile.hostelZone);
  const [mealBudget, setMealBudget] = useState(profile.mealBudget);
  const [dietPreference, setDietPreference] = useState<DietPreference>(profile.dietPreference);
  const [cuisinePreferences, setCuisinePreferences] = useState<string[]>(
    profile.cuisinePreferences
  );

  const toggleCuisine = (cuisine: string) => {
    setCuisinePreferences((prev) =>
      prev.includes(cuisine) ? prev.filter((c) => c !== cuisine) : [...prev, cuisine]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      pushToast({
        title: 'Enter a demo student name',
        description: 'Name cannot be empty.',
        variant: 'warning',
      });
      return;
    }

    updateProfile({
      name: name.trim(),
      destinationId,
      hostelZone,
      mealBudget,
      dietPreference,
      cuisinePreferences,
      onboardingCompleted: true,
    });

    pushToast({
      title: 'Campus Profile Saved (Demo)',
      description: `Preferences updated for ${name.trim()} at ${
        CAMPUS_DESTINATIONS.find((d) => d.id === destinationId)?.name ?? 'Campus'
      }.`,
      variant: 'success',
    });
    router.push('/');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-white border border-zinc-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FC8019]/10 text-[#FC8019] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              STUDENT ONBOARDING (DEMO)
            </span>
            <h1 className="text-2xl font-bold text-[#202124] mt-3">
              Personalize Your CampusLink Experience
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Set your configurable demo destination in {CAMPUS_GEOGRAPHY.locationLabel}, meal
              budget, and dietary preferences.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {/* Student Name & Campus Profile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Student Name (Demo)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aarav Das"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-[#FC8019]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Campus Profile (Configurable)
              </label>
              <input
                type="text"
                readOnly
                value="Residential Technical Campus — Jirania, West Tripura"
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 bg-[#F5F5F5] text-sm text-zinc-600"
              />
            </div>
          </div>

          {/* Campus Destination & Hostel Zone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Campus Destination (Demo Location)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#FC8019] absolute left-3 top-3" />
                <select
                  value={destinationId}
                  onChange={(e) => setDestinationId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:border-[#FC8019]"
                >
                  {CAMPUS_DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">
                Fictional configurable destination ID (no real campus coordinates).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Hostel / Zone Preference
              </label>
              <select
                value={hostelZone}
                onChange={(e) => setHostelZone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:border-[#FC8019]"
              >
                <option value="Hostel Zone A">Hostel Zone A (Boys Residential Block)</option>
                <option value="Hostel Zone B">Hostel Zone B (Girls &amp; South Block)</option>
                <option value="Academic Quad">Academic Block Day Zone</option>
                <option value="Main Gate">Main Campus Gate</option>
              </select>
            </div>
          </div>

          {/* Meal Budget */}
          <div className="p-4 rounded-xl bg-[#F5F5F5] border border-zinc-200/70 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#FC8019]" />
                Typical Meal Budget
              </label>
              <span className="text-base font-bold text-[#FC8019]">₹{mealBudget}</span>
            </div>
            <input
              type="range"
              min={70}
              max={300}
              step={10}
              value={mealBudget}
              onChange={(e) => setMealBudget(Number(e.target.value))}
              className="w-full accent-[#FC8019]"
            />
            <div className="flex flex-wrap gap-2">
              {[100, 120, 150, 180, 220].map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => setMealBudget(amt)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    mealBudget === amt
                      ? 'bg-[#FC8019] text-white'
                      : 'bg-white text-zinc-700 border border-zinc-200 hover:border-[#FC8019]'
                  }`}
                >
                  Under ₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Dietary Preference */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              Vegetarian / Non-Vegetarian Preference
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'veg', label: 'Pure Veg' },
                  { id: 'non-veg', label: 'Non-Veg' },
                  { id: 'both', label: 'Veg & Non-Veg' },
                ] as const
              ).map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setDietPreference(opt.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                    dietPreference === opt.id
                      ? 'bg-[#FC8019]/10 border-[#FC8019] text-[#FC8019]'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cuisine Preferences */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-2">
              Cuisine Preferences (Select any)
            </label>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((cuisine) => {
                const selected = cuisinePreferences.includes(cuisine);
                return (
                  <button
                    type="button"
                    key={cuisine}
                    onClick={() => toggleCuisine(cuisine)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-[#202124] text-white border-[#202124]'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 text-[#FC8019]" />}
                    {cuisine}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-100">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Saved locally in your browser (Demo persistence).
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white font-semibold text-sm transition-colors shadow-xs"
            >
              Save Preferences &amp; Go to Home
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
