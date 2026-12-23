import { BusinessAssumptions } from '@/lib/types';

export const DEFAULT_BUSINESS_ASSUMPTIONS: BusinessAssumptions = {
  publishedHostelCapacity: 3500,
  assumedOccupancyPct: 80,
  assumedAdoptionPct: 50,
  ordersPerActiveStudentPerMonth: 4,
  averageOrderValue: 180,
  incrementalOrderSharePct: 25,
  contributionPerIncrementalOrder: 20,
  additionalVariableCostPerOrder: 3,
  fixedMonthlyOpsCost: 5000,
};

export interface BusinessImpactResult {
  occupiedResidents: number;
  monthlyActiveUsers: number;
  totalMonthlyOrders: number;
  monthlyGmv: number;
  incrementalOrders: number;
  incrementalGmv: number;
  incrementalContribution: number;
  addedVariableCost: number;
  netMonthlyContribution: number;
  breakEvenIncrementalSharePct: number;
}

export function calculateBusinessImpact(a: BusinessAssumptions): BusinessImpactResult {
  const occupiedResidents = Math.round(a.publishedHostelCapacity * (a.assumedOccupancyPct / 100));
  const monthlyActiveUsers = Math.round(occupiedResidents * (a.assumedAdoptionPct / 100));
  const totalMonthlyOrders = Math.round(monthlyActiveUsers * a.ordersPerActiveStudentPerMonth);
  const monthlyGmv = totalMonthlyOrders * a.averageOrderValue;
  const incrementalOrders = Math.round(totalMonthlyOrders * (a.incrementalOrderSharePct / 100));
  const incrementalGmv = incrementalOrders * a.averageOrderValue;
  const incrementalContribution = incrementalOrders * a.contributionPerIncrementalOrder;
  const addedVariableCost = totalMonthlyOrders * a.additionalVariableCostPerOrder;
  const netMonthlyContribution =
    incrementalContribution - addedVariableCost - a.fixedMonthlyOpsCost;

  const denominator = totalMonthlyOrders * a.contributionPerIncrementalOrder;
  const breakEvenIncrementalSharePct =
    denominator > 0
      ? ((totalMonthlyOrders * a.additionalVariableCostPerOrder + a.fixedMonthlyOpsCost) /
          denominator) *
        100
      : 0;

  return {
    occupiedResidents,
    monthlyActiveUsers,
    totalMonthlyOrders,
    monthlyGmv,
    incrementalOrders,
    incrementalGmv,
    incrementalContribution,
    addedVariableCost,
    netMonthlyContribution,
    breakEvenIncrementalSharePct: Number(breakEvenIncrementalSharePct.toFixed(2)),
  };
}

export interface ScenarioComparison {
  name: 'Conservative' | 'Base Case' | 'Upside';
  assumptions: BusinessAssumptions;
  result: BusinessImpactResult;
}

export function buildScenarioComparisons(base: BusinessAssumptions): ScenarioComparison[] {
  const conservative: BusinessAssumptions = {
    ...base,
    assumedAdoptionPct: Math.max(15, Math.round(base.assumedAdoptionPct * 0.65)),
    ordersPerActiveStudentPerMonth: Math.max(2, base.ordersPerActiveStudentPerMonth - 1),
    incrementalOrderSharePct: Math.max(10, base.incrementalOrderSharePct - 5),
  };

  const upside: BusinessAssumptions = {
    ...base,
    assumedAdoptionPct: Math.min(85, Math.round(base.assumedAdoptionPct * 1.3)),
    ordersPerActiveStudentPerMonth: base.ordersPerActiveStudentPerMonth + 2,
    incrementalOrderSharePct: Math.min(45, base.incrementalOrderSharePct + 7),
  };

  return [
    { name: 'Conservative', assumptions: conservative, result: calculateBusinessImpact(conservative) },
    { name: 'Base Case', assumptions: base, result: calculateBusinessImpact(base) },
    { name: 'Upside', assumptions: upside, result: calculateBusinessImpact(upside) },
  ];
}

export interface PilotBudgetItem {
  id: string;
  label: string;
  formulaNote: string;
  amount: number;
}

export const ILLUSTRATIVE_PILOT_BUDGET: PilotBudgetItem[] = [
  {
    id: 'pb-tech',
    label: 'Technical setup & QA',
    formulaNote: 'Campus destination & slot config testing',
    amount: 5000,
  },
  {
    id: 'pb-merchant',
    label: 'Merchant onboarding',
    formulaNote: '8 demo partners × ₹500',
    amount: 4000,
  },
  {
    id: 'pb-collection',
    label: 'Collection point setup',
    formulaNote: '3 collection zones × ₹2,000',
    amount: 6000,
  },
  {
    id: 'pb-incentives',
    label: 'Order incentives',
    formulaNote: '200 trial orders × ₹15',
    amount: 3000,
  },
  {
    id: 'pb-support',
    label: 'Campus support',
    formulaNote: '40 support hours × ₹150',
    amount: 6000,
  },
];

export const TOTAL_PILOT_BUDGET = ILLUSTRATIVE_PILOT_BUDGET.reduce((sum, i) => sum + i.amount, 0);
