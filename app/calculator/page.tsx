'use client';

import React, { useMemo } from 'react';
import {
  AlertCircle,
  Calculator,
  CloudRain,
  MapPin,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  buildScenarioComparisons,
  calculateBusinessImpact,
  ILLUSTRATIVE_PILOT_BUDGET,
  TOTAL_PILOT_BUDGET,
} from '@/lib/logic/business-calculator';
import { CAMPUS_GEOGRAPHY } from '@/lib/mock-data/analytics';
import { useCampusLink } from '@/lib/store/campuslink-store';

export default function BusinessCalculatorPage() {
  const {
    assumptions,
    updateAssumptions,
    resetAssumptions,
    researchNotes,
    updateResearchNotes,
  } = useCampusLink();

  const result = useMemo(() => calculateBusinessImpact(assumptions), [assumptions]);
  const scenarios = useMemo(() => buildScenarioComparisons(assumptions), [assumptions]);

  const researchComplete =
    researchNotes.studentsSurveyed.trim() !== '' ||
    researchNotes.topReportedProblem.trim() !== '';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Unit Economics &amp; Campus Business Case
          </span>
          <h1 className="text-2xl font-bold text-[#202124] mt-1">
            Business Impact Calculator (Illustrative Model)
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Every assumption below is illustrative, not verified operational data. GMV represents
            total order value, not Swiggy revenue.
          </p>
        </div>

        <button
          onClick={resetAssumptions}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default Assumptions
        </button>
      </div>

      {/* Output KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <div className="text-xs font-semibold text-zinc-500">Monthly GMV (Illustrative)</div>
          <div className="text-2xl font-extrabold text-[#202124] mt-1">
            ₹{result.monthlyGmv.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {result.totalMonthlyOrders.toLocaleString('en-IN')} orders •{' '}
            {result.monthlyActiveUsers.toLocaleString('en-IN')} MAU
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <div className="text-xs font-semibold text-zinc-500">Incremental Orders / Month</div>
          <div className="text-2xl font-extrabold text-[#FC8019] mt-1">
            {result.incrementalOrders.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Incremental GMV: ₹{result.incrementalGmv.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <div className="text-xs font-semibold text-zinc-500">Net Monthly Contribution</div>
          <div
            className={`text-2xl font-extrabold mt-1 ${
              result.netMonthlyContribution >= 0 ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            ₹{result.netMonthlyContribution.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            ₹{result.incrementalContribution.toLocaleString('en-IN')} contrib − ₹
            {result.addedVariableCost.toLocaleString('en-IN')} var − ₹
            {assumptions.fixedMonthlyOpsCost.toLocaleString('en-IN')} fixed
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs">
          <div className="text-xs font-semibold text-zinc-500">Break-Even Incremental Share</div>
          <div className="text-2xl font-extrabold text-[#202124] mt-1">
            {result.breakEvenIncrementalSharePct.toFixed(2)}%
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Formula: q = (N·v + F) / (N·c)
          </div>
        </div>
      </div>

      {/* Assumptions & Scenarios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#FC8019]" />
            Editable Illustrative Assumptions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                key: 'publishedHostelCapacity',
                label: 'Published Hostel Capacity (Beds)',
                step: 100,
              },
              { key: 'assumedOccupancyPct', label: 'Assumed Occupancy (%)', step: 5 },
              { key: 'assumedAdoptionPct', label: 'Assumed Adoption (%)', step: 5 },
              {
                key: 'ordersPerActiveStudentPerMonth',
                label: 'Orders / Student / Month',
                step: 1,
              },
              { key: 'averageOrderValue', label: 'Average Order Value (₹)', step: 10 },
              { key: 'incrementalOrderSharePct', label: 'Incremental Share (%)', step: 1 },
              {
                key: 'contributionPerIncrementalOrder',
                label: 'Contrib / Incremental Order (₹)',
                step: 2,
              },
              {
                key: 'additionalVariableCostPerOrder',
                label: 'Extra Variable Cost / Order (₹)',
                step: 1,
              },
              { key: 'fixedMonthlyOpsCost', label: 'Fixed Monthly Ops Cost (₹)', step: 500 },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                  {field.label}
                </label>
                <input
                  type="number"
                  step={field.step}
                  min={0}
                  value={assumptions[field.key as keyof typeof assumptions]}
                  onChange={(e) =>
                    updateAssumptions({ [field.key]: Math.max(0, Number(e.target.value)) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm font-semibold focus:outline-none focus:border-[#FC8019]"
                />
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Note:</strong> Published hostel capacity (3,500 beds: 3,000 boys + 500 girls)
              is capacity, NOT actual occupancy. GMV represents total order value, not Swiggy
              revenue.
            </span>
          </div>
        </div>

        {/* Pilot Budget Card */}
        <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 space-y-4 shadow-xs">
          <div>
            <h2 className="text-sm font-bold text-[#202124]">
              Illustrative Pilot Budget
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Illustrative assumptions, not Swiggy-approved budgets.
            </p>
          </div>
          <div className="divide-y divide-zinc-100 text-xs">
            {ILLUSTRATIVE_PILOT_BUDGET.map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#202124]">{item.label}</div>
                  <div className="text-[11px] text-zinc-500">{item.formulaNote}</div>
                </div>
                <div className="font-bold text-[#202124]">
                  ₹{item.amount.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-zinc-200 flex justify-between items-center">
            <span className="text-xs font-bold text-zinc-600">Total Illustrative Pilot</span>
            <span className="text-lg font-extrabold text-[#FC8019]">
              ₹{TOTAL_PILOT_BUDGET.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Scenario Comparison */}
      <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-xs overflow-x-auto">
        <h2 className="text-sm font-bold text-[#202124] mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#FC8019]" />
          Conservative / Base / Upside Comparison (Illustrative)
        </h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-500">
              <th className="py-2.5 pr-4 font-semibold">Scenario</th>
              <th className="py-2.5 px-4 font-semibold">Adoption</th>
              <th className="py-2.5 px-4 font-semibold">Monthly Orders</th>
              <th className="py-2.5 px-4 font-semibold">Monthly GMV</th>
              <th className="py-2.5 px-4 font-semibold">Net Contribution</th>
              <th className="py-2.5 pl-4 font-semibold text-right">Break-Even Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {scenarios.map((sc) => (
              <tr key={sc.name} className={sc.name === 'Base Case' ? 'bg-[#FC8019]/5' : ''}>
                <td className="py-2.5 pr-4 font-bold text-[#202124]">{sc.name}</td>
                <td className="py-2.5 px-4">{sc.assumptions.assumedAdoptionPct}%</td>
                <td className="py-2.5 px-4">
                  {sc.result.totalMonthlyOrders.toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 px-4">
                  ₹{sc.result.monthlyGmv.toLocaleString('en-IN')}
                </td>
                <td
                  className={`py-2.5 px-4 font-bold ${
                    sc.result.netMonthlyContribution >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  ₹{sc.result.netMonthlyContribution.toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 pl-4 text-right font-semibold">
                  {sc.result.breakEvenIncrementalSharePct.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Why CampusLink? Story & Research Placeholders */}
      <section className="rounded-2xl bg-white border border-zinc-200/80 p-6 space-y-6 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Why CampusLink? • Campus Research &amp; Story
          </span>
          <h2 className="text-xl font-bold text-[#202124] mt-1">
            Geographic Context &amp; Research Validation
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F5F5F5] space-y-1.5">
            <div className="font-bold text-[#202124] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#FC8019]" />
              Jirania Campus Geography
            </div>
            <p className="text-zinc-600">
              ~{CAMPUS_GEOGRAPHY.distanceFromAgartalaKm} km from central Agartala, ~
              {CAMPUS_GEOGRAPHY.distanceFromHighwayKm} km from the National Highway, nearest rail:
              Jirania Railway Station.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5F5F5] space-y-1.5">
            <div className="font-bold text-[#202124]">Hostel Capacity Context</div>
            <p className="text-zinc-600">
              3,500 published hostel beds (3,000 boys + 500 girls). Published capacity only — not
              verified actual occupancy.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5F5F5] space-y-1.5">
            <div className="font-bold text-[#202124] flex items-center gap-1.5">
              <CloudRain className="w-4 h-4 text-[#FC8019]" />
              Monsoon &amp; Fulfilment Need
            </div>
            <p className="text-zinc-600">{CAMPUS_GEOGRAPHY.monsoonNote}</p>
          </div>
        </div>

        {/* Visual Journey */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {[
            'Campus Geography',
            'Student Research',
            'Restaurant Availability Audit',
            'Validated Need',
            'CampusLink Solution',
          ].map((step, i, arr) => (
            <React.Fragment key={step}>
              <span className="px-3 py-1.5 rounded-lg bg-[#202124] text-white">{step}</span>
              {i < arr.length - 1 && <span className="text-[#FC8019] font-bold">→</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Editable Primary Research Placeholders */}
        <div className="border-t border-zinc-100 pt-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm font-bold text-[#202124]">
              Primary Research Inputs (Editable Placeholders)
            </h3>
            {!researchComplete && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                Research data pending
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500">
            No fabricated survey numbers are prefilled. Enter verified field survey counts below as
            your team collects them.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { key: 'studentsSurveyed', label: 'Students Surveyed (Count)' },
              { key: 'affordabilityConcernPct', label: 'Affordability Concern (%)' },
              { key: 'deliveryAvailabilityConcernPct', label: 'Delivery Availability Concern (%)' },
              { key: 'deliveryTimeConcernPct', label: 'Delivery-Time Concern (%)' },
              { key: 'restaurantInterviews', label: 'Restaurant Interviews (Count)' },
              { key: 'topReportedProblem', label: 'Most Reported Student Problem' },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                  {f.label}
                </label>
                <input
                  type="text"
                  placeholder="Research data pending"
                  value={researchNotes[f.key as keyof typeof researchNotes]}
                  onChange={(e) => updateResearchNotes({ [f.key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#FC8019]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
