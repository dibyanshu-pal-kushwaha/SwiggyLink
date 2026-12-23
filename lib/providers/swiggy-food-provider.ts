import { CartItem, Coupon, McpActivityLog, MenuItem, Restaurant } from '@/lib/types';
import {
  FoodProvider,
  MenuSearchParams,
  ProviderResponse,
  RestaurantSearchParams,
} from './food-provider';

/**
 * Optional Live Swiggy MCP Provider (Streamable HTTP + OAuth 2.1 PKCE).
 * Reference: https://mcp.swiggy.com/builders/docs/
 * Food MCP endpoint: https://mcp.swiggy.com/food
 *
 * Security & Honesty Rules:
 * - Never expose OAuth tokens in browser code.
 * - Never fake a live response when unauthenticated or when a call fails.
 * - Live MCP calls must be proxied through a server-side route that performs
 *   tools/list schema discovery and OAuth 2.1 PKCE token exchange.
 */
export class LiveSwiggyFoodProvider implements FoodProvider {
  readonly mode = 'LIVE' as const;
  private readonly endpoint = 'https://mcp.swiggy.com/food';

  private buildErrorResponse<T>(
    toolName: string,
    requestSummary: string,
    fallback: T
  ): ProviderResponse<T> {
    const errorMsg =
      'Live Swiggy MCP OAuth 2.1 PKCE session is not configured. Set SWIGGY_MCP_MODE=live and complete server-side OAuth authentication to call ' +
      this.endpoint +
      '.';
    const log: McpActivityLog = {
      id: `mcp-live-${Date.now()}`,
      timestamp: new Date().toISOString(),
      toolName,
      mode: 'LIVE',
      requestSummary,
      status: 'error',
      responseSummary: errorMsg,
    };
    return {
      data: fallback,
      mode: 'LIVE',
      error: errorMsg,
      activityLog: log,
    };
  }

  async searchRestaurants(
    params: RestaurantSearchParams = {}
  ): Promise<ProviderResponse<Restaurant[]>> {
    return this.buildErrorResponse('tools/call:search_restaurants', JSON.stringify(params), []);
  }

  async getRestaurantMenu(restaurantId: string): Promise<ProviderResponse<MenuItem[]>> {
    return this.buildErrorResponse('tools/call:get_restaurant_menu', `restaurantId=${restaurantId}`, []);
  }

  async searchMenu(params: MenuSearchParams = {}): Promise<ProviderResponse<MenuItem[]>> {
    return this.buildErrorResponse('tools/call:search_menu', JSON.stringify(params), []);
  }

  async getCoupons(): Promise<ProviderResponse<Coupon[]>> {
    return this.buildErrorResponse('tools/call:get_coupons', '{}', []);
  }

  async updateCart(items: CartItem[]): Promise<ProviderResponse<CartItem[]>> {
    return this.buildErrorResponse('tools/call:update_cart', `items=${items.length}`, []);
  }

  async getCart(): Promise<ProviderResponse<CartItem[]>> {
    return this.buildErrorResponse('tools/call:get_cart', '{}', []);
  }
}
