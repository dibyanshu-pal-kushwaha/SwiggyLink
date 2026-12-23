import { DEMO_COUPONS } from '@/lib/mock-data/coupons';
import { DEMO_MENU_ITEMS } from '@/lib/mock-data/menus';
import { DEMO_RESTAURANTS } from '@/lib/mock-data/restaurants';
import { CartItem, Coupon, McpActivityLog, MenuItem, Restaurant } from '@/lib/types';
import {
  FoodProvider,
  MenuSearchParams,
  ProviderResponse,
  RestaurantSearchParams,
} from './food-provider';

function buildSimulatedLog(
  toolName: string,
  requestSummary: string,
  responseSummary: string
): McpActivityLog {
  return {
    id: `mcp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    toolName,
    mode: 'SIMULATED',
    requestSummary,
    status: 'success',
    responseSummary,
  };
}

export class MockFoodProvider implements FoodProvider {
  readonly mode = 'DEMO' as const;
  private cartStore: CartItem[] = [];

  async searchRestaurants(
    params: RestaurantSearchParams = {}
  ): Promise<ProviderResponse<Restaurant[]>> {
    let results = [...DEMO_RESTAURANTS];

    if (params.destinationId) {
      results = results.filter((r) => r.servedDestinations.includes(params.destinationId!));
    }
    if (params.onlyOpen) {
      results = results.filter((r) => r.availabilityStatus === 'OPEN');
    }
    if (params.cuisine && params.cuisine !== 'any') {
      const c = params.cuisine.toLowerCase();
      results = results.filter((r) => r.cuisines.some((rc) => rc.toLowerCase().includes(c)));
    }
    if (params.maxPrice) {
      results = results.filter((r) => r.minItemPrice <= params.maxPrice!);
    }
    if (params.vegOnly) {
      const vegRestIds = new Set(
        DEMO_MENU_ITEMS.filter((m) => m.isVeg && m.isAvailable).map((m) => m.restaurantId)
      );
      results = results.filter((r) => vegRestIds.has(r.id));
    }
    if (params.query) {
      const q = params.query.toLowerCase();
      const matchingMenuRestIds = new Set(
        DEMO_MENU_ITEMS.filter(
          (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
        ).map((m) => m.restaurantId)
      );
      results = results.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.tags.some((t) => t.toLowerCase().includes(q)) ||
          matchingMenuRestIds.has(r.id)
      );
    }

    return {
      data: results,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'search_restaurants',
        JSON.stringify(params),
        `Returned ${results.length} demo restaurants`
      ),
    };
  }

  async getRestaurantMenu(restaurantId: string): Promise<ProviderResponse<MenuItem[]>> {
    const items = DEMO_MENU_ITEMS.filter((m) => m.restaurantId === restaurantId);
    return {
      data: items,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'get_restaurant_menu',
        `restaurantId=${restaurantId}`,
        `Loaded ${items.length} demo menu items`
      ),
    };
  }

  async searchMenu(params: MenuSearchParams = {}): Promise<ProviderResponse<MenuItem[]>> {
    let items = [...DEMO_MENU_ITEMS];
    if (params.vegOnly) {
      items = items.filter((m) => m.isVeg);
    }
    if (params.maxPrice) {
      items = items.filter((m) => m.price <= params.maxPrice!);
    }
    if (params.cuisine && params.cuisine !== 'any') {
      const c = params.cuisine.toLowerCase();
      items = items.filter((m) => m.cuisine.toLowerCase().includes(c));
    }
    if (params.mealPeriod && params.mealPeriod !== 'any') {
      items = items.filter((m) => m.mealPeriods.includes(params.mealPeriod as MenuItem['mealPeriods'][number]));
    }
    if (params.query) {
      const q = params.query.toLowerCase();
      items = items.filter(
        (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
      );
    }

    return {
      data: items,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'search_menu',
        JSON.stringify(params),
        `Matched ${items.length} demo menu items`
      ),
    };
  }

  async getCoupons(): Promise<ProviderResponse<Coupon[]>> {
    return {
      data: DEMO_COUPONS,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'get_coupons',
        '{}',
        `Loaded ${DEMO_COUPONS.length} demo coupons`
      ),
    };
  }

  async updateCart(items: CartItem[]): Promise<ProviderResponse<CartItem[]>> {
    this.cartStore = items;
    return {
      data: items,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'update_cart',
        `items=${items.length}`,
        `Updated local demo cart (${items.reduce((acc, i) => acc + i.quantity, 0)} qty)`
      ),
    };
  }

  async getCart(): Promise<ProviderResponse<CartItem[]>> {
    return {
      data: this.cartStore,
      mode: 'DEMO',
      activityLog: buildSimulatedLog(
        'get_cart',
        '{}',
        `Retrieved ${this.cartStore.length} cart line items`
      ),
    };
  }
}
