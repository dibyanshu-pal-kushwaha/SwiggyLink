export type AvailabilityStatus = 'OPEN' | 'CLOSED' | 'UNAVAILABLE';

export type DietPreference = 'veg' | 'non-veg' | 'both';

export type MealPeriod = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export type FulfilmentType = 'collection' | 'delivery';

export type OrderStatus =
  | 'CONFIRMED (DEMO)'
  | 'PREPARING'
  | 'READY FOR COLLECTION'
  | 'COLLECTED';

export interface CampusDestination {
  id: string;
  name: string;
  zone: string;
  description: string;
  distanceFromCityKm: number;
  isDemo: true;
}

export interface CollectionPoint {
  id: string;
  name: string;
  destinationId: string;
  landmark: string;
  instructions: string;
  isProposed: true;
}

export interface CollectionWindow {
  id: string;
  label: string;
  mealPeriod: MealPeriod;
  capacityLabel: string;
  isSimulated: true;
}

export interface StudentProfile {
  name: string;
  campusId: string;
  destinationId: string;
  hostelZone: string;
  mealBudget: number;
  dietPreference: DietPreference;
  cuisinePreferences: string[];
  onboardingCompleted: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  isDemoPartner: true;
  image: string;
  bannerImage: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  distanceKm: number;
  availabilityStatus: AvailabilityStatus;
  etaMinutes: number;
  priceForTwo: number;
  minItemPrice: number;
  offers: string[];
  description: string;
  tags: string[];
  servedDestinations: string[];
  isRegionalSpecialty?: boolean;
}

export interface MenuVariant {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: string;
  mealPeriods: MealPeriod[];
  cuisine: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  isPopular?: boolean;
  image: string;
  variants?: MenuVariant[];
  addons?: MenuAddon[];
  calories?: number;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  isDemo: true;
  applicableCuisines?: string[];
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
  selectedVariant?: MenuVariant;
  selectedAddons: MenuAddon[];
  unitPrice: number;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  studentName: string;
  destinationId: string;
  destinationName: string;
  restaurantId: string;
  restaurantName: string;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    isVeg: boolean;
  }[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  discount: number;
  couponCode?: string;
  total: number;
  fulfilmentType: FulfilmentType;
  collectionPointId?: string;
  collectionPointName?: string;
  collectionWindowId?: string;
  collectionWindowLabel?: string;
  mealPeriod: MealPeriod;
  cuisine: string;
  status: OrderStatus;
  isSimulated: true;
}

export interface ExtractedIntent {
  meal: MealPeriod | 'any';
  diet: 'vegetarian' | 'non-vegetarian' | 'any';
  budget: number | null;
  cuisine: string;
  sort: 'best_value' | 'fastest' | 'lowest_cost' | 'highest_rating';
  rawQuery: string;
}

export interface RecommendationWeights {
  value: number;
  preference: number;
  eta: number;
  distance: number;
}

export interface ScoredRecommendation {
  item: MenuItem;
  restaurant: Restaurant;
  totalScore: number;
  breakdown: {
    valueScore: number;
    preferenceScore: number;
    etaScore: number;
    distanceScore: number;
  };
  reasons: string[];
}

export interface McpActivityLog {
  id: string;
  timestamp: string;
  toolName: string;
  mode: 'SIMULATED' | 'LIVE';
  requestSummary: string;
  status: 'success' | 'error';
  responseSummary: string;
}

export interface BusinessAssumptions {
  publishedHostelCapacity: number;
  assumedOccupancyPct: number;
  assumedAdoptionPct: number;
  ordersPerActiveStudentPerMonth: number;
  averageOrderValue: number;
  incrementalOrderSharePct: number;
  contributionPerIncrementalOrder: number;
  additionalVariableCostPerOrder: number;
  fixedMonthlyOpsCost: number;
}

export interface ResearchNotes {
  studentsSurveyed: string;
  affordabilityConcernPct: string;
  deliveryAvailabilityConcernPct: string;
  deliveryTimeConcernPct: string;
  restaurantInterviews: string;
  topReportedProblem: string;
}
