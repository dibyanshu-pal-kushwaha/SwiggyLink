import { CartItem, Coupon, McpActivityLog, MenuItem, Restaurant } from '@/lib/types';

export interface RestaurantSearchParams {
  query?: string;
  destinationId?: string;
  cuisine?: string;
  onlyOpen?: boolean;
  maxPrice?: number;
  vegOnly?: boolean;
}

export interface MenuSearchParams {
  query?: string;
  maxPrice?: number;
  vegOnly?: boolean;
  cuisine?: string;
  mealPeriod?: string;
}

export interface ProviderResponse<T> {
  data: T;
  mode: 'DEMO' | 'LIVE';
  error?: string;
  activityLog: McpActivityLog;
}

export interface FoodProvider {
  readonly mode: 'DEMO' | 'LIVE';
  searchRestaurants(params?: RestaurantSearchParams): Promise<ProviderResponse<Restaurant[]>>;
  getRestaurantMenu(restaurantId: string): Promise<ProviderResponse<MenuItem[]>>;
  searchMenu(params?: MenuSearchParams): Promise<ProviderResponse<MenuItem[]>>;
  getCoupons(): Promise<ProviderResponse<Coupon[]>>;
  updateCart(items: CartItem[]): Promise<ProviderResponse<CartItem[]>>;
  getCart(): Promise<ProviderResponse<CartItem[]>>;
}
