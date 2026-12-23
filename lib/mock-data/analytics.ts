import { CampusDestination, CollectionPoint, CollectionWindow } from '@/lib/types';

export const CAMPUS_GEOGRAPHY = {
  locationLabel: 'Jirania, West Tripura, Northeast India',
  distanceFromAgartalaKm: 20,
  distanceFromHighwayKm: 4,
  nearestRailwayStation: 'Jirania Railway Station',
  publishedHostelCapacity: 3500,
  boysHostelCapacity: 3000,
  girlsHostelCapacity: 500,
  monsoonNote:
    'Agartala & West Tripura experience a substantial monsoon season (May–September), increasing demand for reliable, weather-resilient campus meal fulfilment.',
};

export const CAMPUS_DESTINATIONS: CampusDestination[] = [
  {
    id: 'dest-main-gate',
    name: 'Main Campus Gate',
    zone: 'Front Perimeter (Demo)',
    description: 'Primary entry gate near the approach road from Jirania.',
    distanceFromCityKm: 20.2,
    isDemo: true,
  },
  {
    id: 'dest-hostel-a',
    name: 'Hostel Zone A',
    zone: 'North Residential Block (Demo)',
    description: 'Cluster serving high-density undergraduate hostel blocks.',
    distanceFromCityKm: 20.8,
    isDemo: true,
  },
  {
    id: 'dest-hostel-b',
    name: 'Hostel Zone B',
    zone: 'South & Girls Residential Block (Demo)',
    description: 'Residential zone with dedicated evening collection bay.',
    distanceFromCityKm: 21.0,
    isDemo: true,
  },
  {
    id: 'dest-academic',
    name: 'Academic Block Collection Zone',
    zone: 'Central Academic Quad (Demo)',
    description: 'Midday lunch and evening snack hub near lecture halls.',
    distanceFromCityKm: 20.6,
    isDemo: true,
  },
];

export const COLLECTION_POINTS: CollectionPoint[] = [
  {
    id: 'cp-main-gate',
    name: 'Main Gate Collection Zone',
    destinationId: 'dest-main-gate',
    landmark: 'Proposed covered kiosk beside Security Cabin 1',
    instructions: 'Show Demo Order ID at the CampusLink handover counter.',
    isProposed: true,
  },
  {
    id: 'cp-hostel-a',
    name: 'Hostel Zone A Pickup',
    destinationId: 'dest-hostel-a',
    landmark: 'Proposed weather-sheltered bay near Hostel Mess Courtyard',
    instructions: 'Batched hostel drop-off; collect within your 15-min window.',
    isProposed: true,
  },
  {
    id: 'cp-hostel-b',
    name: 'Hostel Zone B Pickup',
    destinationId: 'dest-hostel-b',
    landmark: 'Proposed South Hostel Common Room Veranda',
    instructions: 'Verify last 4 digits of Demo Order ID at handover.',
    isProposed: true,
  },
  {
    id: 'cp-academic',
    name: 'Academic Block Pickup',
    destinationId: 'dest-academic',
    landmark: 'Proposed Central Quad Pavilion (Monsoon-covered)',
    instructions: 'Ideal for 12:30 PM & 1:00 PM lunch breaks between classes.',
    isProposed: true,
  },
];

export const COLLECTION_WINDOWS: CollectionWindow[] = [
  {
    id: 'win-lunch-1',
    label: '12:30 PM–12:45 PM',
    mealPeriod: 'lunch',
    capacityLabel: 'Batch A • 25 orders max (Simulated)',
    isSimulated: true,
  },
  {
    id: 'win-lunch-2',
    label: '1:00 PM–1:15 PM',
    mealPeriod: 'lunch',
    capacityLabel: 'Batch B • 30 orders max (Simulated)',
    isSimulated: true,
  },
  {
    id: 'win-snacks-1',
    label: '5:15 PM–5:30 PM',
    mealPeriod: 'snacks',
    capacityLabel: 'Evening Batch • 20 orders max (Simulated)',
    isSimulated: true,
  },
  {
    id: 'win-dinner-1',
    label: '7:30 PM–7:45 PM',
    mealPeriod: 'dinner',
    capacityLabel: 'Dinner Batch 1 • 35 orders max (Simulated)',
    isSimulated: true,
  },
  {
    id: 'win-dinner-2',
    label: '8:00 PM–8:15 PM',
    mealPeriod: 'dinner',
    capacityLabel: 'Dinner Batch 2 • 35 orders max (Simulated)',
    isSimulated: true,
  },
];

export const REGIONAL_CATEGORIES = [
  {
    id: 'cat-thali',
    title: 'Tripura & Bengali Thalis',
    subtitle: 'Hearty rice, dal, bhaja & seasonal curries',
    cuisineFilter: 'Regional Tripura',
    image: '/food/thali.svg',
  },
  {
    id: 'cat-northeast',
    title: 'Northeast Bowls & Momos',
    subtitle: 'Bamboo-shoot accents, steamed momos & thukpa',
    cuisineFilter: 'Northeast Indian',
    image: '/food/momos.svg',
  },
  {
    id: 'cat-tiffin',
    title: 'Student Budget Tiffins',
    subtitle: 'Filling hostel combos under ₹120',
    cuisineFilter: 'Homestyle Tiffin',
    image: '/food/tiffin.svg',
  },
  {
    id: 'cat-healthy',
    title: 'Light & Veg Bowls',
    subtitle: 'Fresh paneer, khichdi & protein bowls',
    cuisineFilter: 'Healthy & Bowls',
    image: '/food/bowl.svg',
  },
];

export const CUISINE_OPTIONS = [
  'Regional Tripura',
  'Northeast Indian',
  'North Indian',
  'Homestyle Tiffin',
  'Fast Food & Rolls',
  'Healthy & Bowls',
  'South Indian',
  'Cafe & Snacks',
];
