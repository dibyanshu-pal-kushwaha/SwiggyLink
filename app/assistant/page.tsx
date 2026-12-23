'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bot,
  Send,
  Sliders,
  Sparkles,
  Star,
  Store,
  ShoppingBag,
} from 'lucide-react';
import {
  DEFAULT_WEIGHTS,
  extractMealIntent,
  recommendMeals,
} from '@/lib/logic/recommendation';
import { DEMO_MENU_ITEMS } from '@/lib/mock-data/menus';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { useCampusLink } from '@/lib/store/campuslink-store';
import {
  ExtractedIntent,
  RecommendationWeights,
  ScoredRecommendation,
} from '@/lib/types';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  intent?: ExtractedIntent;
  recommendations?: ScoredRecommendation[];
}

const EXAMPLE_PROMPTS = [
  'Find vegetarian dinner under Rs. 150',
  'Recommend the cheapest available meal',
  'Find food under Rs. 100',
  'Suggest regional cuisine',
  'Show available dinner options',
  'Find the fastest delivery option',
  'Which meals fit my current budget?',
];

function AssistantContent() {
  const searchParams = useSearchParams();
  const { profile, addToCart, logMcpActivity } = useCampusLink();

  const [input, setInput] = useState('');
  const [weights, setWeights] = useState<RecommendationWeights>(DEFAULT_WEIGHTS);
  const [showWeights, setShowWeights] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const runAssistantQuery = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    const intent = extractMealIntent(trimmed, profile.mealBudget);
    const recs = recommendMeals(
      intent,
      DEMO_RESTAURANTS,
      DEMO_MENU_ITEMS,
      profile,
      weights,
      profile.destinationId
    );

    logMcpActivity({
      id: `ai-${Date.now()}`,
      timestamp: new Date().toISOString(),
      toolName: 'deterministic_meal_ranker',
      mode: 'SIMULATED',
      requestSummary: JSON.stringify(intent),
      status: 'success',
      responseSummary: `Ranked ${recs.length} top OPEN meal(s) using R=${weights.value}V+${weights.preference}P+${weights.eta}E+${weights.distance}D`,
    });

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const assistantTurn: ChatTurn = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text:
        recs.length > 0
          ? `Found ${recs.length} top OPEN recommendation(s) matching your criteria:`
          : 'No OPEN demo meals matched those exact constraints. Try relaxing your budget or meal period.',
      intent,
      recommendations: recs,
    };

    setTurns((prev) => [...prev, userTurn, assistantTurn]);
  };

  useEffect(() => {
    const initialQ = searchParams.get('q');
    if (initialQ && turns.length === 0) {
      runAssistantQuery(initialQ);
    } else if (turns.length === 0) {
      runAssistantQuery('Find vegetarian dinner under Rs. 150');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runAssistantQuery(input);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            <Bot className="w-3.5 h-3.5" />
            AI Campus Meal Assistant (Rule-Based Demo)
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            Conversational Budget &amp; Meal Discovery
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Uses deterministic intent extraction + weighted scoring formula (no external LLM key
            required).
          </p>
        </div>

        <button
          onClick={() => setShowWeights((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 self-start"
        >
          <Sliders className="w-3.5 h-3.5 text-[#FC8019]" />
          {showWeights ? 'Hide Formula Weights' : 'Configure Scoring Weights'}
        </button>
      </div>

      {/* Configurable Weights Panel */}
      {showWeights && (
        <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-[#202124]">
              Recommendation Formula: R = {weights.value.toFixed(2)}V +{' '}
              {weights.preference.toFixed(2)}P + {weights.eta.toFixed(2)}E +{' '}
              {weights.distance.toFixed(2)}D
            </div>
            <button
              onClick={() => setWeights(DEFAULT_WEIGHTS)}
              className="text-xs font-semibold text-[#FC8019] hover:underline"
            >
              Reset Defaults
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {(
              [
                { key: 'value', label: 'Value (V)' },
                { key: 'preference', label: 'Preference (P)' },
                { key: 'eta', label: 'ETA (E)' },
                { key: 'distance', label: 'Distance (D)' },
              ] as const
            ).map((w) => (
              <div key={w.key}>
                <div className="flex justify-between font-semibold mb-1">
                  <span>{w.label}</span>
                  <span>{weights[w.key].toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={weights[w.key]}
                  onChange={(e) =>
                    setWeights((prev) => ({ ...prev, [w.key]: Number(e.target.value) }))
                  }
                  className="w-full accent-[#FC8019]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Example Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => runAssistantQuery(p)}
            className="px-3 py-1.5 rounded-full bg-white border border-zinc-200 hover:border-[#FC8019] text-xs font-medium text-zinc-700 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="space-y-4">
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={`rounded-2xl p-4 sm:p-5 ${
              turn.role === 'user'
                ? 'bg-[#202124] text-white ml-auto max-w-2xl'
                : 'bg-white border border-zinc-200/80 shadow-xs'
            }`}
          >
            {turn.role === 'user' ? (
              <div className="text-sm font-medium">{turn.text}</div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FC8019]" />
                    <span className="text-sm font-bold text-[#202124]">{turn.text}</span>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 font-semibold">
                    Deterministic Rules
                  </span>
                </div>

                {turn.intent && (
                  <div className="rounded-xl bg-[#F5F5F5] p-3 text-xs font-mono text-zinc-700 overflow-x-auto">
                    <span className="font-bold text-[#202124] mr-2">Extracted Intent:</span>
                    {JSON.stringify({
                      meal: turn.intent.meal,
                      diet: turn.intent.diet,
                      budget: turn.intent.budget,
                      cuisine: turn.intent.cuisine,
                      sort: turn.intent.sort,
                    })}
                  </div>
                )}

                {turn.recommendations && turn.recommendations.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {turn.recommendations.map((rec, idx) => (
                      <div
                        key={rec.item.id}
                        className="rounded-xl border border-zinc-200 p-3.5 flex flex-col justify-between gap-3 bg-[#FFFDFB]"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded bg-[#FC8019] text-white text-[10px] font-bold">
                              #{idx + 1} • Score {(rec.totalScore * 100).toFixed(0)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                              {rec.restaurant.rating.toFixed(1)}
                            </span>
                          </div>

                          <div className="flex gap-3 items-center">
                            <img
                              src={rec.item.image}
                              alt={rec.item.name}
                              className="w-14 h-14 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#202124] truncate">
                                {rec.item.name}
                              </div>
                              <div className="text-[11px] text-zinc-500 truncate">
                                {rec.restaurant.name}
                              </div>
                              <div className="text-sm font-extrabold text-[#FC8019] mt-0.5">
                                ₹{rec.item.price}
                              </div>
                            </div>
                          </div>

                          <ul className="space-y-1 text-[11px] text-zinc-600 pt-1">
                            {rec.reasons.map((reason, rIdx) => (
                              <li key={rIdx} className="flex items-start gap-1.5">
                                <span className="text-[#FC8019] font-bold">•</span>
                                <span>{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
                          <Link
                            href={`/restaurants/${rec.restaurant.id}`}
                            className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border border-zinc-200 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            <Store className="w-3 h-3" />
                            Menu
                          </Link>
                          <button
                            onClick={() => addToCart(rec.item, rec.restaurant.name)}
                            className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#FC8019] hover:bg-[#e5700f] text-white text-[11px] font-bold"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-4 rounded-2xl bg-white border border-zinc-300 p-2 flex items-center gap-2 shadow-lg"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask CampusLink AI (e.g., Find vegetarian dinner under Rs. 150)..."
          className="flex-1 px-3 py-2 text-sm focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e5700f] text-white text-xs font-bold"
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </button>
      </form>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-zinc-100 animate-pulse" />}>
      <AssistantContent />
    </Suspense>
  );
}
