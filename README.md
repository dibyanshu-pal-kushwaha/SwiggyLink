# SWIGGY CAMPUSLINK

> **The smarter food network for residential campuses.**  
> *Competition concept prototype | Demo environment — Not an officially endorsed Swiggy product.*

Swiggy CampusLink is a campus-aware food discovery, affordability, AI meal recommendation, and proposed campus fulfilment prototype built for a residential technical campus in **Jirania, West Tripura, Northeast India**.

## Key Features

- **Student Onboarding (`/onboarding`)**: Configurable demo campus destinations, hostel zone, meal budget, dietary preference, and cuisine chips persisted in `localStorage`.
- **Student Home Dashboard (`/`)**: Personalized greeting, active meal budget card, meal period tabs (Breakfast, Lunch, Snacks, Dinner), regional food categories, campus offers, and quick AI search.
- **Smart Food Discovery (`/discover`)**: 11 fictional `DEMO PARTNER` restaurants (`OPEN`, `CLOSED`, `UNAVAILABLE`), multi-dimensional filters, sorting, and recommendation reasons.
- **AI Campus Meal Assistant (`/assistant`)**: Deterministic rule-based intent extraction and weighted ranking (`R = 0.35V + 0.30P + 0.20E + 0.15D`) with configurable weights and direct add-to-cart.
- **Restaurant & Menu Details (`/restaurants/[id]`)**: 50+ demo menu items with veg/non-veg indicators, variants, add-ons, and out-of-stock/closed protections.
- **Cart & Simulated Checkout (`/cart`)**: Dynamic bill calculation, demo coupon application (`CAMPUS15`, `HOSTEL25`, `NEFLAVOUR20`, `MONSOON10`, `FIRSTLINK30`), and simulated checkout.
- **Campus Fulfilment (`/fulfilment`) & My Orders (`/orders`)**: Proposed collection points, scheduled pickup windows, persistent pilot disclaimer, and interactive order lifecycle simulation.
- **Campus Operations Dashboard (`/operations`)**: Recharts visualizations (daily order trend, meal period demand, cuisine donut, budget buckets) and simulated partner overview.
- **Business Impact Calculator & Research (`/calculator`)**: Interactive unit-economics model, break-even calculation (`q = (N*v + F) / (N*c)`), scenario comparison, illustrative ₹24,000 pilot budget, and editable primary research placeholders.
- **Demo Walkthrough & MCP Panel (`/walkthrough`)**: 7-stage guided demo, product architecture, and Developer MCP Activity Panel (`MockFoodProvider` default + `LiveSwiggyFoodProvider` OAuth 2.1 PKCE stub).

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build Check

```bash
npx tsc --noEmit
npm run build
npm start
```

## Environment Variables

No API keys, OAuth credentials, or external databases are required to run in default **DEMO** mode.

- `SWIGGY_MCP_MODE` (optional, defaults to `mock`): Set to `live` only when a server-side OAuth 2.1 PKCE session for `https://mcp.swiggy.com/food` is configured.
