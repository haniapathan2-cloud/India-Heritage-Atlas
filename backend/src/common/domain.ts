export type ThemeMode = 'light' | 'dark';
export type LangCode = 'en' | 'hi' | 'mr' | 'ta' | 'fr';

export type RegionName = 'North' | 'West' | 'South' | 'East' | 'Central' | 'North-East';
export type RegionFilter = 'All' | RegionName;

export type CategoryName =
  | 'Forts & Palaces'
  | 'Temples & Spiritual'
  | 'Nature & Hills'
  | 'Cultural & UNESCO';
export type CategoryFilter = 'All' | CategoryName;

export type CrowdLevel = 'Low' | 'Moderate' | 'High';
export type CrowdFilter = 'All' | CrowdLevel;

export type PopularityType = 'popular' | 'hidden-gem';
export type PopularityFilter = 'All' | PopularityType;

export type SortOption = 'curated' | 'crowd-asc' | 'hours-asc' | 'alpha';

export type StayTier = 'Budget' | 'Mid-Range' | 'Heritage';
export type StayTierFilter = 'All' | StayTier;

export type SlotName = 'Morning' | 'Afternoon' | 'Evening';
export type DayNumber = 1 | 2 | 3;

export interface DestinationHighlight {
  name: string;
  detail: string;
}

export interface DestinationDish {
  name: string;
  detail: string;
}

export interface Destination {
  id: string;
  name: string;
  city: string;
  state: string;
  region: RegionName;
  category: CategoryName;
  popularity: PopularityType;
  tag: string;
  season: string;
  crowd: CrowdLevel;
  hours: number;
  img: string;
  summary: string;
  historyDetail: string;
  timeline: string[];
  highlights: DestinationHighlight[];
  airport: string;
  rail: string;
  howToReach: string;
  nearby: string[];
  coords: string;
  lat: number;
  lng: number;
  fees: string;
  timings: string;
  closedOn: string;
  bestTimeOfDay: string;
  bookingTip: string;
  dressCode: string;
  photography: string;
  etiquette: string;
  entryTips: string[];
  accessibility: string;
  stayAreaTip?: string;
  cuisine: string;
  dishes: DestinationDish[];
  foodSpots: string;
  audioText: string;
  funFact: string;
}

export interface Stay {
  id: string;
  name: string;
  location: string;
  area: string;
  region: RegionName;
  tier: StayTier;
  price: number;
  distance: string;
  rating: string;
  nearSite: string;
  siteIds: string[];
  bestFor: string;
  amenities: string[];
}

export interface RegionMeta {
  code: RegionFilter;
  title: string;
  window: string;
  gateways: string;
  spotlight: string;
  desc: string;
  siteCount: number;
}

export interface MapPin {
  siteId: string;
  label: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  name: string;
  city: string;
  state: string;
  region: RegionName;
  popularity: PopularityType;
  coords: string;
  lat: number;
  lng: number;
}

export interface PackingItem {
  id: string;
  label: string;
  shortLabel: string;
  cat: 'Attire' | 'Health' | 'Payments' | 'Tech' | 'Documents';
}

export type ItineraryDay = Record<SlotName, string | null>;
export type Itinerary = Record<DayNumber, ItineraryDay>;

export interface UserPublic {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export const REGION_VALUES: readonly RegionName[] = [
  'North',
  'West',
  'South',
  'East',
  'Central',
  'North-East',
];

export const REGION_FILTER_VALUES: readonly RegionFilter[] = ['All', ...REGION_VALUES];

export const CATEGORY_VALUES: readonly CategoryName[] = [
  'Forts & Palaces',
  'Temples & Spiritual',
  'Nature & Hills',
  'Cultural & UNESCO',
];

export const CROWD_VALUES: readonly CrowdLevel[] = ['Low', 'Moderate', 'High'];
export const POPULARITY_VALUES: readonly PopularityType[] = ['popular', 'hidden-gem'];
export const STAY_TIER_VALUES: readonly StayTier[] = ['Budget', 'Mid-Range', 'Heritage'];
export const DAY_VALUES: readonly DayNumber[] = [1, 2, 3];
export const SLOT_VALUES: readonly SlotName[] = ['Morning', 'Afternoon', 'Evening'];
export const LANG_VALUES: readonly LangCode[] = ['en', 'hi', 'mr', 'ta', 'fr'];
export const THEME_VALUES: readonly ThemeMode[] = ['light', 'dark'];

export const TIER_RATES: Record<StayTier, number> = {
  Budget: 1200,
  'Mid-Range': 3800,
  Heritage: 9500,
};

export const DAILY_PER_PERSON: Record<StayTier, number> = {
  Budget: 750,
  'Mid-Range': 1500,
  Heritage: 2800,
};
